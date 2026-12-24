import {
  CryptoService,
  PoolSessionBuilder,
  ViemRPCInteractor,
  relayerInfoFromDetails,
  type Address,
  type DeploymentAddresses,
  type EIP1193Provider,
  type EvmPoolSession,
  type Hex,
  type ProtocolKeys,
  type RelayerChainDetails,
} from "@0xbow/privacy-pools-v2-sdk";
import { createPublicClient, http } from "viem";
import { bsc, bscTestnet, sepolia } from "viem/chains";
import { FetchCircuitArtifacts } from "./FetchCircuitArtifacts";
import {
  BNB_DEPLOYMENT,
  BNB_DEPLOYMENT_BLOCK,
  BNB_MAINNET_CHAIN_ID,
  CIRCUIT_ARTIFACTS_URL,
} from "./privacy-pools";
import { buildSecretDerivationPayload } from "./secret-derivation";
import { DEFAULT_RPC_URLS, TARGET_CHAIN_ID } from "./wagmi";

export interface StillWellRuntimeConfig {
  chainId: number;
  rpcUrl: string;
  deployment: DeploymentAddresses;
  aspUrl: string;
  relayerUrl: string;
  circuitArtifactsUrl: string;
  /** Optional deployment block hex to speed up event scanning */
  deploymentBlock?: Hex;
}

export function getRuntimeConfig(): StillWellRuntimeConfig {
  const chainId = TARGET_CHAIN_ID || BNB_MAINNET_CHAIN_ID;
  return {
    chainId,
    rpcUrl:
      process.env.NEXT_PUBLIC_RPC_URL ||
      DEFAULT_RPC_URLS[chainId] ||
      "https://bsc-dataseed.binance.org",
    deployment: {
      poolAddress: (process.env.NEXT_PUBLIC_POOL_VAULT_ADDRESS ||
        BNB_DEPLOYMENT.poolAddress) as Address,
      entrypointAddress: (process.env.NEXT_PUBLIC_ENTRYPOINT_ADDRESS ||
        BNB_DEPLOYMENT.entrypointAddress) as Address,
      keystoreAddress: (process.env.NEXT_PUBLIC_KEYSTORE_ADDRESS ||
        BNB_DEPLOYMENT.keystoreAddress) as Address,
      aspRegistryAddress: (process.env.NEXT_PUBLIC_ASP_REGISTRY_ADDRESS ||
        BNB_DEPLOYMENT.aspRegistryAddress) as Address,
      relaySwapsAddress: (process.env.NEXT_PUBLIC_RELAY_SWAPS_ADDRESS ||
        BNB_DEPLOYMENT.relaySwapsAddress) as Address,
    },
    aspUrl: (process.env.NEXT_PUBLIC_ASP_URL || "").replace(/\/$/, ""),
    relayerUrl: (process.env.NEXT_PUBLIC_RELAYER_URL || "").replace(/\/$/, ""),
    circuitArtifactsUrl: CIRCUIT_ARTIFACTS_URL,
    deploymentBlock:
      (process.env.NEXT_PUBLIC_DEPLOYMENT_BLOCK as Hex | undefined) ||
      (chainId === BNB_MAINNET_CHAIN_ID ? BNB_DEPLOYMENT_BLOCK : undefined),
  };
}

export interface RuntimeReadiness {
  ready: boolean;
  missing: string[];
  /** True when BNB Chain (56) uses bsc-dataseed.binance.org, which does not serve eth_getLogs */
  rpcLacksGetLogs: boolean;
  config: StillWellRuntimeConfig;
}

export function checkRuntimeReadiness(): RuntimeReadiness {
  const config = getRuntimeConfig();
  const missing: string[] = [];
  if (!config.aspUrl) missing.push("NEXT_PUBLIC_ASP_URL");
  if (!config.relayerUrl) missing.push("NEXT_PUBLIC_RELAYER_URL");
  const rpcLacksGetLogs =
    config.chainId === BNB_MAINNET_CHAIN_ID &&
    config.rpcUrl.includes("bsc-dataseed.binance.org");
  return {
    ready: missing.length === 0,
    missing,
    rpcLacksGetLogs,
    config,
  };
}

/**
 * Fetches live chain/contract/yield details from the Privacy Pools v2 relayer
 * (`GET {relayerUrl}/v1/details/evm/{chainId}`) so RelaySwaps and ppUSDT/PPRouter
 * addresses are never stale or hand-copied.
 */
export async function fetchRelayerChainDetails(
  relayerUrl: string,
  chainId: number,
): Promise<RelayerChainDetails<Address>> {
  const url = `${relayerUrl.replace(/\/$/, "")}/v1/details/evm/${chainId}`;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(
      `Failed to fetch relayer details from ${url}: HTTP ${res.status}`,
    );
  }
  return (await res.json()) as RelayerChainDetails<Address>;
}

/**
 * Derives deterministic Privacy Pools v2 ProtocolKeys from a single EIP-712
 * wallet signature (zero gas, off-chain only).
 */
export async function deriveProtocolKeysFromWallet(
  provider: EIP1193Provider,
  signerAddress: Address,
  revocableKeyIndex: Hex = "0x0",
): Promise<ProtocolKeys> {
  const payload = buildSecretDerivationPayload(signerAddress);
  const signature = (await provider.request({
    method: "eth_signTypedData_v4",
    params: [signerAddress, JSON.stringify(payload)],
  })) as Hex;

  const cryptoService = new CryptoService();
  const derived = cryptoService.deriveKeysFromSignature({
    signature,
    signerAddress,
    revocableKeyIndex,
    addressHash: payload.message.addressHash,
  });

  return {
    privateNullifyingKey: derived.privateNullifyingKey,
    privateRevocableKey: derived.privateRevocableKey,
    revocableKeyIndex,
    viewingPrivateKey: derived.viewingPrivateKey,
    viewingPublicKey: derived.viewingPublicKey,
  };
}

export interface InitializeStillWellSessionResult {
  session: EvmPoolSession;
  relayerDetails: RelayerChainDetails<Address>;
  hasYieldSupport: boolean;
  hasSwapSupport: boolean;
}

/**
 * Assembles a real browser-side Privacy Pools v2 `EvmPoolSession` using:
 * - Explicit BNB Chain (56) contract addresses
 * - Self-hosted verified ceremony circuits at `/circuits`
 * - Dynamic relayer details (automatically enabling `ppUSDT` yield if published)
 */
export async function initializeStillWellSession(params: {
  ownerAddress: Address;
  provider: EIP1193Provider;
  protocolKeys: ProtocolKeys;
  config?: StillWellRuntimeConfig;
}): Promise<InitializeStillWellSessionResult> {
  const config = params.config ?? getRuntimeConfig();

  if (!config.aspUrl || !config.relayerUrl) {
    throw new Error(
      "Missing NEXT_PUBLIC_ASP_URL or NEXT_PUBLIC_RELAYER_URL in .env.local",
    );
  }

  const relayerDetails = await fetchRelayerChainDetails(
    config.relayerUrl,
    config.chainId,
  );

  const relayerInfo = relayerInfoFromDetails(
    {
      name: "StillWell Configured Relayer",
      url: config.relayerUrl,
      status: "active",
    },
    relayerDetails,
  );

  const chain =
    config.chainId === bsc.id
      ? bsc
      : config.chainId === bscTestnet.id
        ? bscTestnet
        : config.chainId === sepolia.id
          ? sepolia
          : undefined;

  const publicClient = createPublicClient({
    chain,
    transport: http(config.rpcUrl),
  });

  // Alchemy Free Tier caps eth_getLogs to 10 blocks per request (inclusive).
  // Use chunkSize=10n automatically for Alchemy URLs (or override via NEXT_PUBLIC_LOG_CHUNK_SIZE).
  const envChunk = process.env.NEXT_PUBLIC_LOG_CHUNK_SIZE;
  const chunkSize = envChunk
    ? BigInt(envChunk)
    : config.rpcUrl.includes("alchemy.com")
      ? 10n
      : undefined;

  const rpcInteractor = new ViemRPCInteractor({
    publicClient,
    minFromBlock: config.deploymentBlock
      ? BigInt(config.deploymentBlock)
      : undefined,
    ...(chunkSize ? { chunkSize } : {}),
  });

  const builder = PoolSessionBuilder.fromConfig({
    chainId: config.chainId,
    rpcUrl: config.rpcUrl,
    ownerAddress: params.ownerAddress,
    deployment: config.deployment,
    deploymentBlock: config.deploymentBlock,
    protocolKeys: params.protocolKeys,
    aspUrl: config.aspUrl,
    relayers: [relayerInfo],
    walletInteractor: {
      type: "EIP1193",
      provider: params.provider,
    },
  })
    .withRpcInteractor(rpcInteractor)
    .withCircuitArtifacts(new FetchCircuitArtifacts(config.circuitArtifactsUrl))
    .withRelayerDetails(relayerDetails);

  const rawSession = await builder.create();
  const session = rawSession as unknown as EvmPoolSession;

  return {
    session,
    relayerDetails,
    hasYieldSupport:
      Array.isArray(relayerDetails.yield) && relayerDetails.yield.length > 0,
    hasSwapSupport: Boolean(relayerDetails.swapsSupported),
  };
}
