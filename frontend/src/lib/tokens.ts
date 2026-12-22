import type { Address } from "viem";
import { NATIVE_TOKEN_ID } from "./privacy-pools";

export type SupportedTokenSymbol = "USDT" | "FDUSD" | "BNB";

export interface TokenMetadata {
  symbol: SupportedTokenSymbol;
  name: string;
  address: Address;
  decimals: number;
  isNative: boolean;
  /** Whether this asset is supported as the underlying of ppUSDT yield patronage */
  supportsYield: boolean;
  note: string;
}

/**
 * Canonical BNB Smart Chain Mainnet (56) asset addresses.
 * Note: `ppUSDT` share/router/zap addresses are discovered dynamically from
 * the relayer's `/v1/details/evm/56` endpoint via `withRelayerDetails()`.
 */
export const BNB_TOKENS: Record<SupportedTokenSymbol, TokenMetadata> = {
  USDT: {
    symbol: "USDT",
    name: "Tether USD (BEP-20)",
    address: "0x55d398326f99059fF775485246999027B3197955",
    decimals: 18,
    isNative: false,
    supportsYield: true,
    note: "Direct shielded gift or No-Loss Yield (ppUSDT via Aave)",
  },
  FDUSD: {
    symbol: "FDUSD",
    name: "First Digital USD",
    address: "0xc5f0f7b66764F6ec8C8Dff7BA683102295E16409",
    decimals: 18,
    isNative: false,
    supportsYield: false,
    note: "Direct shielded gift or private swap to USDT via RelaySwaps",
  },
  BNB: {
    symbol: "BNB",
    name: "BNB (Native)",
    address: NATIVE_TOKEN_ID,
    decimals: 18,
    isNative: true,
    supportsYield: false,
    note: "Native shielded deposit or private swap to USDT via RelaySwaps",
  },
};

export const SUPPORTED_TOKEN_LIST: TokenMetadata[] = [
  BNB_TOKENS.USDT,
  BNB_TOKENS.FDUSD,
  BNB_TOKENS.BNB,
];

/**
 * Standard patronage denomination tiers recommended by StillWell to expand
 * the anonymity set and prevent amount-correlation leakage.
 */
export const STANDARD_PRIVACY_TIERS = [5, 10, 25, 50, 100] as const;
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
