"use client";

import { useState } from "react";
import { Eye, EyeOff, ShieldCheck, AlertTriangle, Wallet } from "lucide-react";
import { SlidingTabs } from "@/components/ui/SlidingTabs";
import { DecryptedText } from "@/components/ui/DecryptedText";
import { StatusBadge } from "@/components/ui/StatusBadge";

const PRIVACY_MATRIX = [
  {
    aspect: "Patron-to-recipient link",
    status: "Private",
    detail:
      "Groth16 proof verifies ownership of an ASP-approved note without revealing the deposit index.",
  },
  {
    aspect: "Patron primary wallet balance",
    status: "Private",
    detail:
      "Recipients receive funds from PoolVault or PrivacyPoolRelay, never directly from the donor address.",
  },
  {
    aspect: "Internal transfers & ppUSDT yield",
    status: "Private",
    detail:
      "Balances and Aave-backed share movements remain inside commitments and nullifiers.",
  },
  {
    aspect: "Funds compliance (clean origin)",
    status: "ASP Verified",
    detail:
      "Every spendable note proves membership in 0xbow's approved association set.",
  },
  {
    aspect: "Deposit entry transaction",
    status: "Public",
    detail:
      "The initial deposit into Entrypoint is visible on BscScan, unlinked from recipients.",
  },
  {
    aspect: "Final withdrawal transaction",
    status: "Public (unlinked)",
    detail:
      "The claim address and amount are public, sourced from PrivacyPoolRelay rather than the patron.",
  },
] as const;

const LEAKAGE_RISKS = [
  {
    vector: "Amount correlation",
    risk: "Depositing and withdrawing an uncommon value like $137.42 narrows the anonymity set.",
    mitigation: "Standard tiers ($5, $10, $25, $50, $100) and partial claims.",
  },
  {
    vector: "Timing correlation",
    risk: "Withdrawing minutes after depositing during quiet pool periods eases matching.",
    mitigation: "Privacy delay indicator advises waiting or weekly batching.",
  },
  {
    vector: "Gas & address reuse",
    risk: "Claiming into a doxxed wallet or funding gas from a personal wallet leaks identity.",
    mitigation:
      "Default PrivacyPoolRelay payout to a fresh 0 BNB wallet with reuse warnings.",
  },
  {
    vector: "Network metadata (IP / RPC)",
    risk: "Public RPC providers and relayers can observe browser IP addresses.",
    mitigation:
      "Disclosed directly in the UI; VPN/Tor recommended for sensitive patrons.",
  },
];

export function PrivacyComparison() {
  const [view, setView] = useState<"shielded" | "public">("shielded");
  const isShielded = view === "shielded";

  return (
    <section className="overflow-hidden rounded-2xl bg-white ring-1 ring-stone-950/[0.08] shadow-[0_1px_3px_rgba(28,25,23,0.04)]">
      <div className="flex flex-col gap-4 border-b border-stone-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-semibold text-stone-900">
            What observers see on BNB Chain
          </h2>
          <p className="mt-0.5 text-sm text-stone-600">
            Compare a standard wallet donation with StillWell shielded patronage.
          </p>
        </div>

        <SlidingTabs
          layoutId="privacy-comparison-view"
          value={view}
          onChange={setView}
          options={[
            {
              value: "public",
              label: "Public BscScan",
              icon: <Eye className="h-3.5 w-3.5 shrink-0" />,
            },
            {
              value: "shielded",
              label: "StillWell shielded",
              icon: <EyeOff className="h-3.5 w-3.5 shrink-0" />,
            },
          ]}
        />
      </div>

      {/* Animated Beam Flow Diagram (Magic UI inspired, pure lightweight SVG) */}
      <div className="p-5">
        <div className="grid items-center gap-3 md:grid-cols-[1fr_auto_1fr_auto_1fr]">
          {/* Node 1: Patron */}
          <div
            className={`rounded-xl border p-4 transition-colors duration-300 ${
              isShielded
                ? "border-teal-200 bg-teal-50/45"
                : "border-red-200 bg-red-50/45"
            }`}
          >
            <div className="flex items-center gap-2">
              <span
                className={`inline-flex h-7 w-7 items-center justify-center rounded-lg ${
                  isShielded
                    ? "bg-teal-100 text-teal-800"
                    : "bg-red-100 text-red-800"
                }`}
              >
                <Wallet className="h-3.5 w-3.5" />
              </span>
              <p
                className={`text-xs font-semibold ${
                  isShielded ? "text-teal-950" : "text-red-950"
                }`}
              >
                {isShielded ? "Patron well" : "Patron wallet"}
              </p>
            </div>
            <p
              className={`mt-2.5 font-mono text-xs tabular-nums ${
                isShielded ? "text-teal-800" : "text-red-800"
              }`}
            >
              <DecryptedText
                text={
                  isShielded
                    ? "0x9f3a...c10b · shielded"
                    : "0x71C2...9A21 · exposed"
                }
              />
            </p>
            <p
              className={`mt-1.5 text-xs leading-relaxed ${
                isShielded ? "text-teal-900/80" : "text-red-800/90"
              }`}
            >
              {isShielded
                ? "Source address and remaining wealth stay hidden from recipients."
                : "Anyone can trace total net worth, past trades, and linked ENS."}
            </p>
          </div>

          {/* Beam 1 */}
          <div className="hidden items-center justify-center md:flex" aria-hidden="true">
            <svg width="56" height="24" viewBox="0 0 56 24" fill="none">
              <line
                x1="2"
                y1="12"
                x2="50"
                y2="12"
                stroke={isShielded ? "#99f6e4" : "#fecaca"}
                strokeWidth="2"
                strokeLinecap="round"
              />
              <line
                x1="2"
                y1="12"
                x2="50"
                y2="12"
                stroke={isShielded ? "#0d9488" : "#dc2626"}
                strokeWidth="2.2"
                strokeLinecap="round"
                className="animate-beam"
              />
              <path
                d="M46 7L52 12L46 17"
                stroke={isShielded ? "#0d9488" : "#dc2626"}
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          {/* Node 2: Middle Proof / Direct Link */}
          <div
            className={`rounded-xl border p-4 transition-colors duration-300 ${
              isShielded
                ? "border-teal-300/80 bg-white ring-1 ring-teal-100"
                : "border-red-200 bg-red-50/45"
            }`}
          >
            <div className="flex items-center gap-2">
              <span
                className={`inline-flex h-7 w-7 items-center justify-center rounded-lg ${
                  isShielded
                    ? "bg-teal-600 text-white"
                    : "bg-red-600 text-white"
                }`}
              >
                {isShielded ? (
                  <ShieldCheck className="h-3.5 w-3.5" />
                ) : (
                  <Eye className="h-3.5 w-3.5" />
                )}
              </span>
              <p
                className={`text-xs font-semibold ${
                  isShielded ? "text-stone-900" : "text-red-950"
                }`}
              >
                {isShielded ? "PoolVault + ASP proof" : "Direct public transfer"}
              </p>
            </div>
            <p
              className={`mt-2.5 font-mono text-xs tabular-nums ${
                isShielded ? "text-teal-800" : "text-red-800"
              }`}
            >
              <DecryptedText
                text={
                  isShielded
                    ? "Groth16 · link broken"
                    : "$100.00 USDT · traced"
                }
              />
            </p>
            <p
              className={`mt-1.5 text-xs leading-relaxed ${
                isShielded ? "text-stone-600" : "text-red-800/90"
              }`}
            >
              {isShielded
                ? "Only ASP-approved deposits can fund grants or ppUSDT yield pledges."
                : "Permanent on-chain graph connects donor identity to the campaign."}
            </p>
          </div>

          {/* Beam 2 */}
          <div className="hidden items-center justify-center md:flex" aria-hidden="true">
            <svg width="56" height="24" viewBox="0 0 56 24" fill="none">
              <line
                x1="2"
                y1="12"
                x2="50"
                y2="12"
                stroke={isShielded ? "#99f6e4" : "#fecaca"}
                strokeWidth="2"
                strokeLinecap="round"
              />
              <line
                x1="2"
                y1="12"
                x2="50"
                y2="12"
                stroke={isShielded ? "#0d9488" : "#dc2626"}
                strokeWidth="2.2"
                strokeLinecap="round"
                className="animate-beam"
              />
              <path
                d="M46 7L52 12L46 17"
                stroke={isShielded ? "#0d9488" : "#dc2626"}
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          {/* Node 3: Recipient */}
          <div className="rounded-xl border border-stone-200 bg-[#f7f6f4] p-4">
            <div className="flex items-center gap-2">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-stone-900 text-white">
                {isShielded ? (
                  <ShieldCheck className="h-3.5 w-3.5" />
                ) : (
                  <AlertTriangle className="h-3.5 w-3.5" />
                )}
              </span>
              <p className="text-xs font-semibold text-stone-900">
                {isShielded ? "Fresh recipient" : "Recipient wallet"}
              </p>
            </div>
            <p className="mt-2.5 font-mono text-xs text-stone-700 tabular-nums">
              <DecryptedText
                text={
                  isShielded
                    ? "PrivacyPoolRelay · 0 BNB"
                    : "Unscreened donor funds"
                }
              />
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-stone-600">
              {isShielded
                ? "Claims ASP-verified clean funds without personal gas funding."
                : "Must manually screen unknown donors for regulatory risk."}
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-6 border-t border-stone-200 bg-[#f7f6f4]/60 p-5 lg:grid-cols-2">
        <div>
          <h3 className="text-xs font-semibold text-stone-900">
            Privacy matrix
          </h3>
          <ul className="mt-3 divide-y divide-stone-200/80">
            {PRIVACY_MATRIX.map((row) => (
              <li key={row.aspect} className="py-2.5 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium text-stone-900">{row.aspect}</span>
                  <StatusBadge
                    tone={
                      row.status === "Private" || row.status === "ASP Verified"
                        ? "verified"
                        : "neutral"
                    }
                    dot={
                      row.status === "Private" || row.status === "ASP Verified"
                    }
                  >
                    {row.status}
                  </StatusBadge>
                </div>
                <p className="mt-1 text-stone-600">{row.detail}</p>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="flex items-center gap-1.5 text-xs font-semibold text-stone-900">
            <AlertTriangle className="h-3.5 w-3.5 text-[#c2410c]" />
            What could still leak & how StillWell mitigates it
          </h3>
          <ul className="mt-3 divide-y divide-stone-200/80">
            {LEAKAGE_RISKS.map((item) => (
              <li key={item.vector} className="py-2.5 text-xs">
                <p className="font-medium text-stone-900">{item.vector}</p>
                <p className="mt-0.5 text-stone-600">{item.risk}</p>
                <p className="mt-1 font-medium text-teal-800">
                  Mitigation: {item.mitigation}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
