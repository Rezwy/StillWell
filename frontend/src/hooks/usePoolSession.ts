"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import { useAccount, useWalletClient } from "wagmi";
import type {
  Address,
  EIP1193Provider,
  EvmPoolSession,
  Hash,
  Hex,
  Note,
  NoteStatus,
  RelayerChainDetails,
  SealedEnvelope,
} from "@0xbow/privacy-pools-v2-sdk";
import {
  checkRuntimeReadiness,
  deriveProtocolKeysFromWallet,
  initializeStillWellSession,
} from "@/lib/pool-session";
import {
  BNB_TOKENS,
  type PoolAssetSymbol,
  type SupportedTokenSymbol,
} from "@/lib/tokens";
import { createPublicClient, http, parseUnits } from "viem";

/**
 * 3-stage ZK proof UX state surfaced by StillWell components:
 * 1. generating_proof -> Local Groth16 proof synthesis in browser
 * 2. checking_asp     -> ASP approved association-set verification
 * 3. confirming_chain -> Submitted on BNB Chain / relayer confirmation
 */
export type ProofStage =
  | "idle"
  | "generating_proof"
  | "checking_asp"
  | "confirming_chain"
  | "confirmed"
  | "error";

export interface ProofProgress {
  stage: ProofStage;
  operation: string;
  message: string;
  txHash?: string;
}

export interface NotesSummary {
  all: Note<Address>[];
  active: Note<Address>[];
  pending: Note<Address>[];
  spent: Note<Address>[];
  exited: Note<Address>[];
  rejected: Note<Address>[];
}

const LAST_DEPOSIT_TS_KEY = "stillwell:lastDepositTimestamp";

function summarizeNotes(notes: Note<Address>[]): NotesSummary {
  const bucket = (status: NoteStatus | string) =>
    notes.filter((n) => String(n.status) === status);
  return {
    all: notes,
    active: bucket("ACTIVE"),
    pending: bucket("PENDING"),
    spent: bucket("SPENT"),
    exited: bucket("EXITED"),
    rejected: bucket("REJECTED"),
  };
}

function getInjectedProvider(): EIP1193Provider | null {
  if (typeof window === "undefined") return null;
  const eth = (window as unknown as { ethereum?: EIP1193Provider }).ethereum;
  return eth ?? null;
}

function toHexWei(amount: string, decimals: number): Hex {
  const parsed = parseUnits(amount, decimals);
  return `0x${parsed.toString(16)}` as Hex;
}

/**
 * Sends a PreparedTransaction via the connected EIP-1193 wallet and waits
 * for its mined receipt on the configured RPC.
 */
async function sendPreparedTxAndWait(params: {
  provider: EIP1193Provider;
  from: Address;
  tx: { to: Address; data: Hex; value: Hex };
  rpcUrl: string;
}): Promise<Hash> {
  const txHash = (await params.provider.request({
    method: "eth_sendTransaction",
    params: [
      {
        from: params.from,
        to: params.tx.to,
        data: params.tx.data,
        value: params.tx.value,
      },
    ],
  })) as Hash;

  const client = createPublicClient({ transport: http(params.rpcUrl) });
  await client.waitForTransactionReceipt({ hash: txHash });
  return txHash;
}

export function usePoolSession() {
  const { address, isConnected } = useAccount();
  useWalletClient();

  const sessionRef = useRef<EvmPoolSession | null>(null);
  const [initialized, setInitialized] = useState(false);
  const [initializing, setInitializing] = useState(false);
  const [relayerDetails, setRelayerDetails] =
    useState<RelayerChainDetails<Address> | null>(null);
  const [hasYieldSupport, setHasYieldSupport] = useState(false);
  const [hasSwapSupport, setHasSwapSupport] = useState(false);
  const [notes, setNotes] = useState<Note<Address>[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [lastDepositAt, setLastDepositAt] = useState<number | null>(() => {
    if (typeof window === "undefined") return null;
    const saved = window.localStorage.getItem(LAST_DEPOSIT_TS_KEY);
    return saved ? Number(saved) : null;
  });
  const [proofProgress, setProofProgress] = useState<ProofProgress>({
    stage: "idle",
    operation: "",
    message: "",
  });

  const readiness = useMemo(() => checkRuntimeReadiness(), []);
  const notesSummary = useMemo(() => summarizeNotes(notes), [notes]);

  const setProgress = useCallback(
    (stage: ProofStage, operation: string, message: string, txHash?: string) => {
      setProofProgress({ stage, operation, message, txHash });
    },
    [],
  );

  const resetProgress = useCallback(() => {
    setProofProgress({ stage: "idle", operation: "", message: "" });
  }, []);

  const recordDepositTimestamp = useCallback(() => {
    const now = Date.now();
    setLastDepositAt(now);
    try {
      window.localStorage.setItem(LAST_DEPOSIT_TS_KEY, String(now));
    } catch {
      // Ignore storage error
    }
  }, []);

  const discoverNotes = useCallback(async () => {
    const session = sessionRef.current;
    if (!session) throw new Error("Privacy Pool session is not initialized.");
    setProgress(
      "checking_asp",
      "ASP Note Sync",
      "Scanning PoolVault events & checking ASP approved association set...",
    );
    try {
      const discovered = await session.discoverNotes();
      setNotes(discovered);
      setProgress(
        "confirmed",
        "ASP Note Sync",
        `Synced ${discovered.length} note(s).`,
      );
      return discovered;
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      setError(message);
      setProgress("error", "ASP Note Sync", message);
      throw err;
    }
  }, [setProgress]);

  /**
   * Initializes the real Privacy Pools v2 `EvmPoolSession` by deriving
   * ProtocolKeys from an off-chain EIP-712 wallet signature (0 gas).
   */
  const initSession = useCallback(async () => {
    if (!isConnected || !address) {
      throw new Error("Connect your wallet first.");
    }
    const provider = getInjectedProvider();
    if (!provider) {
      throw new Error("No EIP-1193 browser wallet detected.");
    }
    if (!readiness.ready) {
      throw new Error(
        `Missing environment config: ${readiness.missing.join(", ")}`,
      );
    }

    setInitializing(true);
    setError(null);
    setProgress(
      "generating_proof",
      "Initialize Shielded Well",
      "Requesting off-chain EIP-712 signature to derive your shielded keys...",
    );

    try {
      const protocolKeys = await deriveProtocolKeysFromWallet(
        provider,
        address as Address,
      );
      setProgress(
        "checking_asp",
        "Initialize Shielded Well",
        "Loading relayer details, ASP configuration, and circuit artifacts...",
      );

      const res = await initializeStillWellSession({
        ownerAddress: address as Address,
        provider,
        protocolKeys,
        config: readiness.config,
      });

      sessionRef.current = res.session;
      setRelayerDetails(res.relayerDetails);
      setHasYieldSupport(res.hasYieldSupport);
      setHasSwapSupport(res.hasSwapSupport);
      setInitialized(true);

      // Kick off initial note discovery
      const discovered = await res.session.discoverNotes();
      setNotes(discovered);
      setProgress(
        "confirmed",
        "Initialize Shielded Well",
        `Session ready with ${discovered.length} note(s).`,
      );
      return res.session;
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      setError(message);
      setProgress("error", "Initialize Shielded Well", message);
      throw err;
    } finally {
      setInitializing(false);
    }
  }, [address, isConnected, readiness, setProgress]);

  /** Flow 2: No-Loss Yield deposit (USDT -> ppUSDT Aave-backed share via PPRouter) */
  const depositYieldPpUsdt = useCallback(
    async (usdtAmount: string) => {
      const session = sessionRef.current;
      if (!session) throw new Error("Initialize your Shielded Well first.");
      if (!address) throw new Error("Connect your wallet first.");
      const provider = getInjectedProvider();
      if (!provider) throw new Error("No EIP-1193 browser wallet detected.");
      const yieldNs = session.yield;
      if (!yieldNs) {
        throw new Error(
          "ppUSDT yield deployment is not advertised by the configured relayer.",
        );
      }

      const amountNum = Number(usdtAmount);
      if (!Number.isFinite(amountNum) || amountNum < BNB_TOKENS.ppUSDT.minAmount) {
        throw new Error(
          `Minimum ppUSDT deposit on BNB Chain is ${BNB_TOKENS.ppUSDT.minAmount} USDT.`,
        );
      }

      const budget = parseUnits(usdtAmount, BNB_TOKENS.USDT.decimals);
      setError(null);
      setProgress(
        "generating_proof",
        `Stake ${usdtAmount} USDT → ppUSDT`,
        "Sizing exact ppUSDT shares and generating local Groth16 proof...",
      );

      try {
        const sized = await yieldNs.deposit.sizeSharesForBudget(budget);
        const prepared = await yieldNs.deposit.prepareYieldDeposit({
          value: sized.shares,
          maxUnderlyingIn: sized.maxUnderlyingIn,
        });

        for (let i = 0; i < prepared.approvalTxs.length; i++) {
          setProgress(
            "confirming_chain",
            `Stake ${usdtAmount} USDT → ppUSDT`,
            `Approve USDT spending (${i + 1}/${prepared.approvalTxs.length}) in your wallet...`,
          );
          await sendPreparedTxAndWait({
            provider,
            from: address as Address,
            tx: prepared.approvalTxs[i],
            rpcUrl: readiness.config.rpcUrl,
          });
        }

        setProgress(
          "confirming_chain",
          `Stake ${usdtAmount} USDT → ppUSDT`,
          "Confirm ppUSDT router deposit in your wallet...",
        );
        const txHash = await sendPreparedTxAndWait({
          provider,
          from: address as Address,
          tx: prepared.depositTx,
          rpcUrl: readiness.config.rpcUrl,
        });

        recordDepositTimestamp();
        setProgress(
          "checking_asp",
          `Stake ${usdtAmount} USDT → ppUSDT`,
          "Deposit confirmed. Syncing ppUSDT note & checking ASP queue...",
          txHash,
        );
        const discovered = await session.discoverNotes();
        setNotes(discovered);
        setProgress(
          "confirmed",
          `Stake ${usdtAmount} USDT → ppUSDT`,
          `Staked ${usdtAmount} USDT as shielded ppUSDT. Note awaits ASP approval if pending.`,
          txHash,
        );
        return { txHash, pendingNote: prepared.pendingNote };
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        setError(message);
        setProgress("error", `Stake ${usdtAmount} USDT → ppUSDT`, message);
        throw err;
      }
    },
    [address, readiness.config.rpcUrl, recordDepositTimestamp, setProgress],
  );

  /** Flow 1: Direct shielded deposit (BNB / FDUSD -> PoolVault; USDT -> ppUSDT via PPRouter) */
  const deposit = useCallback(
    async (tokenSymbol: SupportedTokenSymbol, amount: string) => {
      const session = sessionRef.current;
      if (!session) throw new Error("Initialize your Shielded Well first.");
      const token = BNB_TOKENS[tokenSymbol];

      // On BNB Chain (56), plain USDT is NOT enabled on Entrypoint; it enters as ppUSDT via PPRouter.
      if (token.entersViaYieldRouter) {
        return depositYieldPpUsdt(amount);
      }

      const amountNum = Number(amount);
      if (!Number.isFinite(amountNum) || amountNum < token.minAmount) {
        throw new Error(
          `Minimum ${tokenSymbol} deposit on BNB Chain is ${token.minAmount} ${tokenSymbol}.`,
        );
      }

      const valueHex = toHexWei(amount, token.decimals);

      setError(null);
      setProgress(
        "generating_proof",
        `Shield ${amount} ${tokenSymbol}`,
        "Generating local Groth16 deposit proof in your browser...",
      );

      try {
        const receipt = await session.deposit({
          tokenId: token.address as Address,
          value: valueHex,
        });
        recordDepositTimestamp();
        setProgress(
          "checking_asp",
          `Shield ${amount} ${tokenSymbol}`,
          "Deposit confirmed. Syncing note & checking ASP queue...",
          receipt.txHash,
        );
        const discovered = await session.discoverNotes();
        setNotes(discovered);
        setProgress(
          "confirmed",
          `Shield ${amount} ${tokenSymbol}`,
          `Shielded ${amount} ${tokenSymbol}. Note awaits ASP approval if pending.`,
          receipt.txHash,
        );
        return receipt;
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        setError(message);
        setProgress("error", `Shield ${amount} ${tokenSymbol}`, message);
        throw err;
      }
    },
    [depositYieldPpUsdt, recordDepositTimestamp, setProgress],
  );

  /** Flow 3: Cross-asset funding via RelaySwaps (BNB/FDUSD -> shielded USDT) */
  const swapAndDeposit = useCallback(
    async (params: {
      inputToken: SupportedTokenSymbol;
      depositToken: SupportedTokenSymbol;
      depositAmount: string;
    }) => {
      const session = sessionRef.current;
      if (!session) throw new Error("Initialize your Shielded Well first.");
      const inputMeta = BNB_TOKENS[params.inputToken];
      const depositMeta = BNB_TOKENS[params.depositToken];

      setError(null);
      setProgress(
        "generating_proof",
        `Swap ${params.inputToken} → Shielded ${params.depositToken}`,
        "Building RelaySwaps route & generating local Groth16 proof...",
      );

      try {
        const receipt = await session.swapAndDeposit({
          fromChainId: readiness.config.chainId,
          inputToken: inputMeta.address as Address,
          depositToken: depositMeta.address as Address,
          depositAmount: toHexWei(params.depositAmount, depositMeta.decimals),
        });
        recordDepositTimestamp();
        setProgress(
          "confirmed",
          `Swap ${params.inputToken} → Shielded ${params.depositToken}`,
          "Private swap-and-deposit confirmed on BNB Chain.",
          receipt.txHash,
        );
        return receipt;
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        setError(message);
        setProgress(
          "error",
          `Swap ${params.inputToken} → Shielded ${params.depositToken}`,
          message,
        );
        throw err;
      }
    },
    [readiness.config.chainId, recordDepositTimestamp, setProgress],
  );

  /** Flow 4: Internal private transfer (shielded note -> campaign recipient) */
  const privateTransfer = useCallback(
    async (params: {
      inputCommitments: Hash[];
      tokenSymbol: PoolAssetSymbol;
      amount: string;
      recipientEvmAddress?: Address;
      recipientViewingKey?: Hex;
      noteAddressHashes?: Hash[];
    }) => {
      const session = sessionRef.current;
      if (!session) throw new Error("Initialize your Shielded Well first.");
      const token = BNB_TOKENS[params.tokenSymbol];
      const amountHex = toHexWei(params.amount, token.decimals);

      setError(null);
      setProgress(
        "generating_proof",
        `Private Gift (${params.amount} ${params.tokenSymbol})`,
        "Generating local Groth16 transfer proof inside PoolVault...",
      );

      try {
        const recipientDiscoveryData =
          params.recipientViewingKey && params.noteAddressHashes?.length
            ? {
                publicViewingKey: params.recipientViewingKey,
                noteAddressHashes: params.noteAddressHashes,
              }
            : params.recipientEvmAddress
              ? { evmAddress: params.recipientEvmAddress }
              : undefined;

        if (!recipientDiscoveryData) {
          throw new Error(
            "Provide either a recipient EVM address or viewing key with noteAddressHashes.",
          );
        }

        const result = await session.transfer({
          inputCommitments: params.inputCommitments,
          tokenId: token.address as Address,
          amount: amountHex,
          recipientDiscoveryData,
        });
        setProgress(
          "confirmed",
          `Private Gift (${params.amount} ${params.tokenSymbol})`,
          "Shielded internal transfer confirmed.",
          result.txReceipt.txHash,
        );
        return result;
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        setError(message);
        setProgress(
          "error",
          `Private Gift (${params.amount} ${params.tokenSymbol})`,
          message,
        );
        throw err;
      }
    },
    [setProgress],
  );

  /** Flow 5: Relayed withdrawal to a fresh 0 BNB wallet via PrivacyPoolRelay */
  const prepareRelayedWithdraw = useCallback(
    async (params: {
      inputCommitments: Hash[];
      tokenSymbol: PoolAssetSymbol;
      amount: string;
      recipientAddress: Address;
      extraGas?: boolean;
    }) => {
      const session = sessionRef.current;
      if (!session) throw new Error("Initialize your Shielded Well first.");
      const token = BNB_TOKENS[params.tokenSymbol];

      setError(null);
      setProgress(
        "generating_proof",
        "Prepare Relayed Withdrawal",
        "Generating Groth16 withdrawal proof & requesting relayer quote...",
      );

      try {
        const prepared = await session.prepareWithdraw({
          inputCommitments: params.inputCommitments,
          tokenId: token.address as Address,
          amount: toHexWei(params.amount, token.decimals),
          recipientAddress: params.recipientAddress,
          extraGas: params.extraGas ?? false,
        });
        setProgress(
          "checking_asp",
          "Prepare Relayed Withdrawal",
          `Prepared ${prepared.relayerOptions.length} relayer quote(s). Ready to execute via PrivacyPoolRelay.`,
        );
        return prepared;
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        setError(message);
        setProgress("error", "Prepare Relayed Withdrawal", message);
        throw err;
      }
    },
    [setProgress],
  );

  const executeRelayedWithdraw = useCallback(
    async (
      option: Awaited<
        ReturnType<EvmPoolSession["prepareWithdraw"]>
      >["relayerOptions"][number],
    ) => {
      const session = sessionRef.current;
      if (!session) throw new Error("Initialize your Shielded Well first.");

      setProgress(
        "confirming_chain",
        "Execute Relayed Withdrawal",
        "Submitting clean-funds payout through PrivacyPoolRelay...",
      );
      try {
        const receipt = await session.relayWithdraw(option);
        const discovered = await session.discoverNotes();
        setNotes(discovered);
        setProgress(
          "confirmed",
          "Execute Relayed Withdrawal",
          "Clean funds delivered to fresh address via PrivacyPoolRelay.",
          receipt.txHash,
        );
        return receipt;
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        setError(message);
        setProgress("error", "Execute Relayed Withdrawal", message);
        throw err;
      }
    },
    [setProgress],
  );

  /** Flow 6: Self-withdraw shielded ppUSDT principal back into underlying USDT via PPRouter */
  const withdrawPrincipalPpUsdt = useCallback(
    async (params: {
      inputCommitments: Hash[];
      sharesAmount: string;
      recipientAddress: Address;
    }) => {
      const session = sessionRef.current;
      if (!session) throw new Error("Initialize your Shielded Well first.");
      if (!address) throw new Error("Connect your wallet first.");
      const provider = getInjectedProvider();
      if (!provider) throw new Error("No EIP-1193 browser wallet detected.");
      const yieldNs = session.yield;
      if (!yieldNs) {
        throw new Error(
          "ppUSDT yield deployment is not advertised by the configured relayer.",
        );
      }

      const shares = parseUnits(params.sharesAmount, BNB_TOKENS.ppUSDT.decimals);
      setError(null);
      setProgress(
        "generating_proof",
        "Withdraw ppUSDT Principal",
        "Generating Groth16 proof to unwrap ppUSDT back to USDT...",
      );

      try {
        const prepared = await yieldNs.withdraw.prepareYieldWithdraw({
          inputCommitments: params.inputCommitments,
          amount: shares,
          amountOut: shares,
          recipient: params.recipientAddress,
        });
        setProgress(
          "confirming_chain",
          "Withdraw ppUSDT Principal",
          "Confirm PPRouter withdrawal transaction in your wallet...",
        );
        const txHash = await sendPreparedTxAndWait({
          provider,
          from: address as Address,
          tx: prepared.withdrawTx,
          rpcUrl: readiness.config.rpcUrl,
        });
        const discovered = await session.discoverNotes();
        setNotes(discovered);
        setProgress(
          "confirmed",
          "Withdraw ppUSDT Principal",
          `Unwrapped ${params.sharesAmount} ppUSDT back into USDT.`,
          txHash,
        );
        return txHash;
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        setError(message);
        setProgress("error", "Withdraw ppUSDT Principal", message);
        throw err;
      }
    },
    [address, readiness.config.rpcUrl, setProgress],
  );

  /** Encrypted local Note backup using SDK's built-in XChaCha20-Poly1305 + scrypt */
  const exportEncryptedBackup = useCallback(
    async (passphrase: string): Promise<SealedEnvelope> => {
      const session = sessionRef.current;
      if (!session) throw new Error("Initialize your Shielded Well first.");
      if (passphrase.length < 8) {
        throw new Error("Passphrase must be at least 8 characters.");
      }
      return session.exportAccountSealed(passphrase);
    },
    [],
  );

  const importEncryptedBackup = useCallback(
    async (envelope: SealedEnvelope, passphrase: string) => {
      const session = sessionRef.current;
      if (!session) throw new Error("Initialize your Shielded Well first.");
      await session.importAccountSealed(envelope, passphrase);
      const discovered = await session.discoverNotes();
      setNotes(discovered);
      return discovered;
    },
    [],
  );

  const minutesSinceDeposit = useMemo(() => {
    if (!lastDepositAt) return null;
    return Math.max(0, (Date.now() - lastDepositAt) / 60_000);
  }, [lastDepositAt]);

  return {
    session: sessionRef.current,
    readiness,
    initialized,
    initializing,
    relayerDetails,
    hasYieldSupport,
    hasSwapSupport,
    notes,
    notesSummary,
    error,
    proofProgress,
    lastDepositAt,
    minutesSinceDeposit,
    initSession,
    discoverNotes,
    deposit,
    depositYieldPpUsdt,
    swapAndDeposit,
    privateTransfer,
    prepareRelayedWithdraw,
    executeRelayedWithdraw,
    withdrawPrincipalPpUsdt,
    exportEncryptedBackup,
    importEncryptedBackup,
    resetProgress,
  };
}
