"use client";

import { useState } from "react";
import {
  Eye,
  EyeOff,
  Lock,
  ShieldCheck,
  Unlink2,
  AlertTriangle,
  ArrowUpRight,
} from "@/components/icons";
import { SlidingTabs } from "@/components/ui/SlidingTabs";
import { DecryptedText } from "@/components/ui/DecryptedText";

type MatrixStatus = "private" | "verified" | "public" | "unlinked";

const PRIVACY_MATRIX: Array<{
  aspect: string;
  status: MatrixStatus;
  statusLabel: string;
  detail: string;
}> = [
  {
    aspect: "Patron-to-recipient link",
    status: "private",
    statusLabel: "Private",
    detail:
      "Groth16 proof verifies ownership of an ASP-approved note without revealing the deposit index.",
  },
  {
    aspect: "Patron primary wallet balance",
    status: "private",
    statusLabel: "Private",
    detail:
      "Recipients receive funds from PoolVault or PrivacyPoolRelay, never directly from the donor address.",
  },
  {
    aspect: "Internal transfers & ppUSDT yield",
    status: "private",
    statusLabel: "Private",
    detail:
      "Balances and Aave-backed share movements remain inside commitments and nullifiers.",
  },
  {
    aspect: "Funds compliance (clean origin)",
    status: "verified",
    statusLabel: "ASP verified",
    detail:
      "Every spendable note proves membership in 0xbow's approved association set.",
  },
  {
    aspect: "Deposit entry transaction",
    status: "public",
    statusLabel: "Public",
    detail:
      "The initial deposit into Entrypoint is visible on BscScan, unlinked from recipients.",
  },
  {
    aspect: "Final withdrawal transaction",
    status: "unlinked",
    statusLabel: "Public, unlinked",
    detail:
      "The claim address and amount are public, sourced from PrivacyPoolRelay rather than the patron.",
  },
];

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

function MatrixStatusCell({
  status,
  label,
}: {
  status: MatrixStatus;
  label: string;
}) {
  if (status === "private") {
    return (
      <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-xs font-medium text-teal-800">
        <Lock className="h-3.5 w-3.5 text-teal-600" />
        {label}
      </span>
    );
  }
  if (status === "verified") {
    return (
      <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-xs font-medium text-teal-800">
        <ShieldCheck className="h-3.5 w-3.5 text-teal-600" />
        {label}
      </span>
    );
  }
  if (status === "unlinked") {
    return (
      <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-xs font-medium text-stone-700">
        <Unlink2 className="h-3.5 w-3.5 text-stone-500" />
        {label}
      </span>
    );
  }
  return (
    <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-xs font-medium text-stone-500">
      <Eye className="h-3.5 w-3.5 text-stone-400" />
      {label}
    </span>
  );
}

function FlowBeam({
  activeColor,
  trackColor,
}: {
  activeColor: string;
  trackColor: string;
}) {
  return (
    <>
      {/* Vertical connector on stacked mobile viewports */}
      <div
        className="flex items-center justify-center py-0.5 md:hidden"
        aria-hidden="true"
      >
        <svg width="20" height="32" viewBox="0 0 20 32" fill="none">
          <line
            x1="10"
            y1="0"
            x2="10"
            y2="25"
            stroke={trackColor}
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <line
            x1="10"
            y1="0"
            x2="10"
            y2="25"
            stroke={activeColor}
            strokeWidth="2"
            strokeLinecap="round"
            className="animate-beam-pulse-v"
          />
          <path
            d="M6.5 23.5L10 27.5L13.5 23.5"
            stroke={activeColor}
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      {/* Horizontal connector on desktop */}
      <div
        className="hidden items-center justify-center md:flex"
        aria-hidden="true"
      >
        <svg width="64" height="20" viewBox="0 0 64 20" fill="none">
          <line
            x1="0"
            y1="10"
            x2="58"
            y2="10"
            stroke={trackColor}
            strokeWidth="1.25"
            strokeLinecap="round"
          />
          <line
            x1="0"
            y1="10"
            x2="58"
            y2="10"
            stroke={activeColor}
            strokeWidth="2"
            strokeLinecap="round"
            className="animate-beam-pulse"
          />
          <circle cx="59" cy="10" r="2.2" fill={activeColor} />
        </svg>
      </div>
    </>
  );
}

export function PrivacyComparison() {
  const [view, setView] = useState<"shielded" | "public">("shielded");
  const isShielded = view === "shielded";

  return (
    <section className="overflow-hidden rounded-2xl bg-white ring-1 ring-stone-950/[0.08] shadow-[0_1px_3px_rgba(28,25,23,0.04)]">
      {/* Header Bar */}
      <div className="flex flex-col gap-4 border-b border-stone-200/80 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:py-5">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-stone-900 sm:text-2xl">
            What observers see on BNB Chain
          </h2>
          <p className="mt-0.5 text-sm text-stone-600 sm:text-[15px]">
            Compare a direct wallet transfer with StillWell shielded patronage.
          </p>
        </div>

        <SlidingTabs
          layoutId="privacy-comparison-view"
          value={view}
          onChange={setView}
          className="w-full sm:w-fit"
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

      {/* Architectural Dot-Grid Transaction Flow Canvas (Stripe / Mercury / Linear Light inspired) */}
      <div className="bg-dot-subtle border-b border-stone-200/80 px-4 py-6 sm:px-6 sm:py-8">
        <div className="grid items-stretch gap-1 md:grid-cols-[1fr_auto_1.08fr_auto_1fr] md:gap-3">
          {/* Node 1: Patron Slip */}
          <div className="flex flex-col justify-between rounded-xl bg-white p-4 ring-1 ring-stone-950/[0.08] shadow-[0_2px_8px_rgba(28,25,23,0.04)]">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-semibold text-stone-900">
                {isShielded ? "Patron well" : "Patron wallet"}
              </span>
              <span
                className={`h-2 w-2 rounded-full ${
                  isShielded ? "bg-teal-600" : "bg-[#c2410c]"
                }`}
              />
            </div>

            <div className="mt-4 rounded-lg bg-[#faf9f7] px-3 py-2 ring-1 ring-inset ring-stone-950/[0.06]">
              <div className="flex items-center justify-between text-xs text-stone-500">
                <span>Address</span>
                <span className="font-mono text-stone-800 tabular-nums">
                  <DecryptedText
                    text={isShielded ? "0x9f3a...c10b" : "0x71C2...9A21"}
                  />
                </span>
              </div>
              <div className="mt-1.5 flex items-center justify-between border-t border-stone-200/70 pt-1.5 text-xs text-stone-500">
                <span>Balance</span>
                <span
                  className={`font-medium ${
                    isShielded ? "text-teal-800" : "text-[#9a3412]"
                  }`}
                >
                  <DecryptedText
                    text={isShielded ? "Hidden" : "Fully exposed"}
                  />
                </span>
              </div>
            </div>

            <p className="mt-3 text-[13px] leading-relaxed text-stone-600">
              {isShielded
                ? "Source wallet and remaining wealth stay private from recipients."
                : "Anyone can trace total net worth, past trades, and linked ENS."}
            </p>
          </div>

          <FlowBeam
            activeColor={isShielded ? "#0d9488" : "#c2410c"}
            trackColor={isShielded ? "#ccfbf1" : "#fed7aa"}
          />

          {/* Node 2: Distinct Protocol Hub / Public Transfer Log */}
          <div
            className={`flex flex-col justify-between rounded-xl p-4 transition-all duration-300 ${
              isShielded
                ? "bg-[#1c1917] text-white shadow-[0_6px_20px_rgba(28,25,23,0.14)] ring-1 ring-stone-900"
                : "bg-white text-stone-900 shadow-[0_2px_8px_rgba(28,25,23,0.04)] ring-1 ring-orange-700/30"
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold">
                {isShielded ? (
                  <>
                    <ShieldCheck className="h-4 w-4 text-teal-400" />
                    PoolVault + ASP
                  </>
                ) : (
                  <>
                    <ArrowUpRight className="h-4 w-4 text-[#c2410c]" />
                    BscScan tx log
                  </>
                )}
              </span>
              <span
                className={`font-mono text-[11px] ${
                  isShielded ? "text-stone-400" : "text-[#9a3412]"
                }`}
              >
                {isShielded ? "Groth16" : "Traceable"}
              </span>
            </div>

            <div
              className={`mt-4 rounded-lg px-3 py-2 font-mono text-xs tabular-nums ${
                isShielded
                  ? "bg-white/[0.06] text-stone-200 ring-1 ring-inset ring-white/10"
                  : "bg-orange-50/50 text-stone-800 ring-1 ring-inset ring-orange-900/10"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className={isShielded ? "text-stone-400" : "text-stone-500"}>
                  {isShielded ? "Graph" : "Route"}
                </span>
                <span className={isShielded ? "text-teal-300" : "text-[#9a3412]"}>
                  <DecryptedText
                    text={
                      isShielded ? "Link severed" : "from -> to (exact)"
                    }
                  />
                </span>
              </div>
              <div
                className={`mt-1.5 flex items-center justify-between gap-2 border-t pt-1.5 ${
                  isShielded ? "border-white/10" : "border-orange-900/10"
                }`}
              >
                <span className={isShielded ? "text-stone-400" : "text-stone-500"}>
                  {isShielded ? "Origin" : "Value"}
                </span>
                <span>
                  <DecryptedText
                    text={isShielded ? "ASP approved" : "$100.00 USDT"}
                  />
                </span>
              </div>
            </div>

            <p
              className={`mt-3 text-[13px] leading-relaxed ${
                isShielded ? "text-stone-300" : "text-stone-600"
              }`}
            >
              {isShielded
                ? "Only screened deposits can enter grants or ppUSDT yield pledges."
                : "Permanent public ledger permanently ties the donor to this campaign."}
            </p>
          </div>

          <FlowBeam
            activeColor={isShielded ? "#0d9488" : "#c2410c"}
            trackColor={isShielded ? "#ccfbf1" : "#fed7aa"}
          />

          {/* Node 3: Recipient Payout Slip */}
          <div className="flex flex-col justify-between rounded-xl bg-white p-4 ring-1 ring-stone-950/[0.08] shadow-[0_2px_8px_rgba(28,25,23,0.04)]">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-semibold text-stone-900">
                {isShielded ? "Fresh recipient" : "Recipient wallet"}
              </span>
              {isShielded ? (
                <ShieldCheck className="h-4 w-4 text-teal-600" />
              ) : (
                <AlertTriangle className="h-4 w-4 text-amber-600" />
              )}
            </div>

            <div className="mt-4 rounded-lg bg-[#faf9f7] px-3 py-2 ring-1 ring-inset ring-stone-950/[0.06]">
              <div className="flex items-center justify-between text-xs text-stone-500">
                <span>Delivery</span>
                <span className="font-mono text-stone-800">
                  <DecryptedText
                    text={isShielded ? "PrivacyPoolRelay" : "Direct ERC-20"}
                  />
                </span>
              </div>
              <div className="mt-1.5 flex items-center justify-between border-t border-stone-200/70 pt-1.5 text-xs text-stone-500">
                <span>Gas / Status</span>
                <span className="font-medium text-stone-800">
                  <DecryptedText
                    text={isShielded ? "0 BNB claim" : "Unscreened"}
                  />
                </span>
              </div>
            </div>

            <p className="mt-3 text-[13px] leading-relaxed text-stone-600">
              {isShielded
                ? "Claims ASP-verified clean funds with zero personal gas funding."
                : "Recipient must manually screen unknown donors for compliance risk."}
            </p>
          </div>
        </div>
      </div>

      {/* Typography-first Ledger Matrix (no repetitive pill soup) */}
      <div className="grid divide-y divide-stone-200/80 lg:grid-cols-2 lg:divide-x lg:divide-y-0">
        <div className="p-4 sm:p-6">
          <div className="flex items-baseline justify-between border-b border-stone-200 pb-2.5">
            <h3 className="text-sm font-semibold text-stone-900">
              Privacy matrix
            </h3>
            <span className="text-xs text-stone-500">Visibility</span>
          </div>
          <ul className="divide-y divide-stone-100">
            {PRIVACY_MATRIX.map((row) => (
              <li key={row.aspect} className="py-3 text-sm">
                <div className="flex flex-col items-start gap-1 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                  <span className="font-medium text-stone-900">
                    {row.aspect}
                  </span>
                  <MatrixStatusCell
                    status={row.status}
                    label={row.statusLabel}
                  />
                </div>
                <p className="mt-1 leading-relaxed text-stone-500 sm:max-w-[92%] text-[13px]">
                  {row.detail}
                </p>
              </li>
            ))}
          </ul>
        </div>

        <div className="p-4 sm:p-6">
          <div className="flex items-baseline justify-between border-b border-stone-200 pb-2.5">
            <h3 className="text-sm font-semibold text-stone-900">
              What could still leak
            </h3>
            <span className="text-xs text-stone-500">
              Active mitigation
            </span>
          </div>
          <ul className="divide-y divide-stone-100">
            {LEAKAGE_RISKS.map((item) => (
              <li key={item.vector} className="py-3 text-sm">
                <div className="grid gap-1 sm:grid-cols-[1fr_auto] sm:items-baseline sm:gap-3">
                  <p className="font-medium text-stone-900">{item.vector}</p>
                  <span className="text-xs font-medium text-teal-800">
                    Mitigated in UI
                  </span>
                </div>
                <p className="mt-1 text-[13px] leading-relaxed text-stone-500">
                  {item.risk}
                </p>
                <p className="mt-1 text-[13px] text-stone-700">{item.mitigation}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
