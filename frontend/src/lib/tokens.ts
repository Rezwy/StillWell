import type { Address } from "viem";
import { BNB_EXTRA_CONTRACTS, NATIVE_TOKEN_ID } from "./privacy-pools";

export type SupportedTokenSymbol = "USDT" | "FDUSD" | "BNB";
export type PoolAssetSymbol = SupportedTokenSymbol | "ppUSDT";

export interface TokenMetadata<S extends PoolAssetSymbol = PoolAssetSymbol> {
  symbol: S;
  name: string;
  address: Address;
  decimals: number;
  isNative: boolean;
  /** Minimum Entrypoint / PPRouter deposit amount enforced on BNB Chain (56). */
  minAmount: number;
  /** Whether this asset is supported as the underlying of ppUSDT yield patronage */
  supportsYield: boolean;
  /** Plain USDT is not enabled directly on Entrypoint; it enters as ppUSDT via PPRouter. */
  entersViaYieldRouter?: boolean;
  note: string;
}

/**
 * Canonical BNB Smart Chain Mainnet (56) asset addresses.
 * Source: https://docs.privacypools.com/deployments/bnb
 * Note: `ppUSDT` share/router/zap addresses are also discovered dynamically from
 * the relayer's `/v1/details/evm/56` endpoint via `withRelayerDetails()`.
 */
export const BNB_TOKENS: {
  [K in PoolAssetSymbol]: TokenMetadata<K>;
} = {
  USDT: {
    symbol: "USDT",
    name: "Tether USD (BEP-20)",
    address: "0x55d398326f99059fF775485246999027B3197955",
    decimals: 18,
    isNative: false,
    minAmount: 10,
    supportsYield: true,
    entersViaYieldRouter: true,
    note: "Enters BNB Chain pool as Aave-backed ppUSDT via PPRouter (min 10)",
  },
  FDUSD: {
    symbol: "FDUSD",
    name: "First Digital USD",
    address: "0xc5f0f7b66764F6ec8C8Dff7BA683102295E16409",
    decimals: 18,
    isNative: false,
    minAmount: 10,
    supportsYield: false,
    note: "Direct shielded deposit (min 10) or private swap via RelaySwaps",
  },
  BNB: {
    symbol: "BNB",
    name: "BNB (Native)",
    address: NATIVE_TOKEN_ID,
    decimals: 18,
    isNative: true,
    minAmount: 0.02,
    supportsYield: false,
    note: "Native shielded deposit (min 0.02 BNB) or swap via RelaySwaps",
  },
  ppUSDT: {
    symbol: "ppUSDT",
    name: "Privacy Pools Yield USDT (Aave v3)",
    address: BNB_EXTRA_CONTRACTS.ppUsdtShare,
    decimals: 18,
    isNative: false,
    minAmount: 10,
    supportsYield: true,
    note: "Shielded Aave v3 aBnbUSDT yield share inside PoolVault (min 10 shares)",
  },
};

export const SUPPORTED_TOKEN_LIST: TokenMetadata<SupportedTokenSymbol>[] = [
  BNB_TOKENS.USDT,
  BNB_TOKENS.FDUSD,
  BNB_TOKENS.BNB,
];

/**
 * Standard patronage denomination tiers recommended by StillWell to expand
 * the anonymity set and prevent amount-correlation leakage.
 * Starts at $10 to match BNB Chain (56) Entrypoint minimum (10 ppUSDT / 10 FDUSD).
 */
export const STANDARD_PRIVACY_TIERS = [10, 25, 50, 100, 250] as const;
export type StandardPrivacyTier = (typeof STANDARD_PRIVACY_TIERS)[number];

export function isStandardPrivacyTier(usdAmount: number): boolean {
  return (STANDARD_PRIVACY_TIERS as readonly number[]).includes(usdAmount);
}

export function formatTokenAmount(
  rawAmount: bigint,
  decimals: number,
  maxFractionDigits = 4,
): string {
  const negative = rawAmount < 0n;
  const abs = negative ? -rawAmount : rawAmount;
  const base = 10n ** BigInt(decimals);
  const whole = abs / base;
  const frac = abs % base;

  if (frac === 0n) {
    return `${negative ? "-" : ""}${whole.toString()}`;
  }

  const fracStr = frac
    .toString()
    .padStart(decimals, "0")
    .slice(0, maxFractionDigits)
    .replace(/0+$/, "");

  return fracStr
    ? `${negative ? "-" : ""}${whole.toString()}.${fracStr}`
    : `${negative ? "-" : ""}${whole.toString()}`;
}

export function truncateAddress(address: string, head = 6, tail = 4): string {
  if (address.length <= head + tail + 3) return address;
  return `${address.slice(0, head)}...${address.slice(-tail)}`;
}

/** Deterministic locale formatting so SSR and client hydration always match. */
export function formatUsd(amount: number): string {
  return `$${new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(amount)}`;
}
