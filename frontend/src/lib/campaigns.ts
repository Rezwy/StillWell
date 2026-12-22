export type CampaignCategory =
  | "Open Source"
  | "Security"
  | "Research"
  | "Public Goods";

export interface Campaign {
  slug: string;
  title: string;
  summary: string;
  description: string;
  category: CampaignCategory;
  recipientLabel: string;
  recipientAddress: `0x${string}`;
  /** Optional public viewing key (hex) for in-pool internal shielded transfers */
  recipientViewingKey?: `0x${string}`;
  targetUsd?: number;
  raisedUsd: number;
  yieldPrincipalUsd: number;
  patronCount: number;
  aspVerified: boolean;
  createdAt: string;
  isDemo?: boolean;
}

export interface PatronageRecord {
  id: string;
  campaignSlug: string;
  campaignTitle: string;
  mode: "direct" | "yield" | "swap";
  tokenSymbol: "USDT" | "FDUSD" | "BNB";
  amountDisplay: string;
  amountUsdEstimate: number;
  txHash?: string;
  status: "confirmed" | "pending_asp";
  createdAt: string;
}

export const INITIAL_CAMPAIGNS: Campaign[] = [
  {
    slug: "open-source-zk-tooling",
    title: "LeanIMT & Groth16 Browser Toolkit",
    summary:
      "Maintain lightweight WebAssembly proving helpers and benchmarking docs for small-device ZK apps on BNB Chain.",
    description:
      "Independent contributors building open-source browser tooling for Groth16 witnesses, incremental Merkle trees, and memory-safe proving in mobile browsers. Funding supports monthly maintenance, documentation, and security reviews without requiring sponsors to expose their treasury wallets.",
    category: "Open Source",
    recipientLabel: "ZK Tooling Collective",
    recipientAddress: "0x70997970C51812dc3A010C7d01b50e0d17dc79C8",
    targetUsd: 5000,
    raisedUsd: 1850,
    yieldPrincipalUsd: 4200,
    patronCount: 38,
    aspVerified: true,
    createdAt: "2026-12-01T00:00:00.000Z",
    isDemo: true,
  },
  {
    slug: "bnb-security-research-desk",
    title: "Independent Smart-Contract Alert Desk",
    summary:
      "Fund anonymous vulnerability triage, post-mortem reports, and rapid defensive patches for BNB Chain builders.",
    description:
      "A small security research group publishing open incident write-ups and reproducible Foundry PoCs for common DeFi and wallet flaws. Shielded patronage protects both donors and researchers from targeted phishing while ASP screening keeps grant payouts compliance-clean.",
    category: "Security",
    recipientLabel: "QuietAudit Fellowship",
    recipientAddress: "0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC",
    targetUsd: 8000,
    raisedUsd: 3125,
    yieldPrincipalUsd: 7500,
    patronCount: 51,
    aspVerified: true,
    createdAt: "2026-12-05T00:00:00.000Z",
    isDemo: true,
  },
  {
    slug: "public-goods-climate-data",
    title: "Open Environmental & Flood Sensor Mirror",
    summary:
      "Keep low-cost community air-quality and flood-warning feeds archived and freely accessible for Southeast Asia.",
    description:
      "Community-run data relay mirroring open weather, flood-gauge, and air-quality stations across flood-prone municipalities. No-loss yield patronage via ppUSDT lets supporters sustain server bills every quarter while retaining full access to their principal.",
    category: "Public Goods",
    recipientLabel: "Civic Mirror Initiative",
    recipientAddress: "0x90F79bf6EB2c4f870365E785982E1f101E93b906",
    targetUsd: 3000,
    raisedUsd: 1275,
    yieldPrincipalUsd: 2600,
    patronCount: 29,
    aspVerified: true,
    createdAt: "2026-12-09T00:00:00.000Z",
    isDemo: true,
  },
  {
    slug: "independent-privacy-research",
    title: "Privacy Pools Anonymity-Set Research",
    summary:
      "Publish empirical studies on denomination tiers, timing heuristics, and ASP governance best practices.",
    description:
      "Applied cryptography researchers measuring real-world privacy guarantees in compliant shielded pools—quantifying amount correlation, batch claim windows, and relayer metadata risks so wallets can give honest, actionable guidance to end users.",
    category: "Research",
    recipientLabel: "Still Water Lab",
    recipientAddress: "0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65",
    targetUsd: 4000,
    raisedUsd: 950,
    yieldPrincipalUsd: 1900,
    patronCount: 19,
    aspVerified: true,
    createdAt: "2026-12-14T00:00:00.000Z",
    isDemo: true,
  },
];

export const CAMPAIGNS_STORAGE_KEY = "stillwell:campaigns:v1";
export const PATRONAGE_STORAGE_KEY = "stillwell:patronage:v1";

export function slugifyCampaignTitle(title: string): string {
  const base = title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 48);
  return base || `campaign-${Date.now()}`;
}
