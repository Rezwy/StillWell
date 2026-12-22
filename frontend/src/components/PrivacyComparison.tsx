"use client";

import { useState } from "react";
import { Eye, EyeOff, ShieldCheck, AlertTriangle } from "lucide-react";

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

  return (
    <section className="rounded-xl border border-stone-200 bg-white">
      <div className="flex flex-col gap-4 border-b border-stone-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-semibold text-stone-900">
            What observers see on BNB Chain
          </h2>
          <p className="mt-0.5 text-sm text-stone-600">
            Compare a standard wallet donation with StillWell shielded patronage.
          </p>
        </div>

        <div className="inline-flex w-fit shrink-0 rounded-lg border border-stone-200 bg-[#f7f6f4] p-0.5">
          <button
            type="button"
            onClick={() => setView("public")}
            className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              view === "public"
                ? "bg-white text-stone-900 shadow-xs"
                : "text-stone-600 hover:text-stone-900"
            }`}
          >
            <Eye className="h-3.5 w-3.5 shrink-0" />
            Public BscScan
          </button>
          <button
            type="button"
            onClick={() => setView("shielded")}
            className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              view === "shielded"
                ? "bg-white text-stone-900 shadow-xs"
                : "text-stone-600 hover:text-stone-900"
            }`}
          >
            <EyeOff className="h-3.5 w-3.5 shrink-0" />
            StillWell shielded
          </button>
        </div>
      </div>

      {view === "public" ? (
        <div className="grid gap-4 p-5 sm:grid-cols-3">
          <div className="rounded-lg border border-red-200 bg-red-50/50 p-4">
            <p className="text-xs font-medium text-red-900">Patron wallet</p>
            <p className="mt-1 font-mono text-xs text-red-800">
              0x71C...9A21 (balance exposed)
            </p>
            <p className="mt-2 text-xs text-red-800/90">
              Anyone can trace total net worth, past trades, and linked ENS.
            </p>
          </div>
          <div className="flex flex-col justify-center rounded-lg border border-red-200 bg-red-50/50 p-4">
            <p className="text-xs font-medium text-red-900">Direct transfer</p>
            <p className="mt-1 font-mono text-xs text-red-800 tabular-nums">
              $100.00 USDT · exact link
            </p>
            <p className="mt-2 text-xs text-red-800/90">
              Permanent public graph connects donor identity to the campaign.
            </p>
          </div>
          <div className="rounded-lg border border-stone-200 bg-[#f7f6f4] p-4">
            <p className="text-xs font-medium text-stone-800">Recipient</p>
            <p className="mt-1 font-mono text-xs text-stone-700">
              No ASP clean-funds proof
            </p>
            <p className="mt-2 text-xs text-stone-600">
              Must manually screen unknown donors for regulatory risk.
            </p>
          </div>
        </div>
      ) : (
        <div className="grid gap-4 p-5 sm:grid-cols-3">
          <div className="rounded-lg border border-teal-200 bg-teal-50/50 p-4">
            <p className="flex items-center gap-1.5 text-xs font-medium text-teal-900">
              <EyeOff className="h-3.5 w-3.5" />
              Patron well
            </p>
            <p className="mt-1 font-mono text-xs text-teal-800">
              Shielded note · ppUSDT principal
            </p>
            <p className="mt-2 text-xs text-teal-900/80">
              Source address and remaining wealth stay hidden from recipients.
            </p>
          </div>
          <div className="flex flex-col justify-center rounded-lg border border-teal-200 bg-teal-50/50 p-4">
            <p className="flex items-center gap-1.5 text-xs font-medium text-teal-900">
              <ShieldCheck className="h-3.5 w-3.5" />
              PoolVault + ASP proof
            </p>
            <p className="mt-1 font-mono text-xs text-teal-800 tabular-nums">
              Groth16 proof · link broken
            </p>
            <p className="mt-2 text-xs text-teal-900/80">
              Only ASP-approved deposits can fund grants or yield pledges.
            </p>
          </div>
          <div className="rounded-lg border border-stone-200 bg-[#f7f6f4] p-4">
            <p className="text-xs font-medium text-stone-900">Fresh recipient</p>
            <p className="mt-1 font-mono text-xs text-stone-700 tabular-nums">
              PrivacyPoolRelay · 0 BNB ready
            </p>
            <p className="mt-2 text-xs text-stone-600">
              Claims clean funds to a fresh wallet without personal gas funding.
            </p>
          </div>
        </div>
      )}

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
                  <span
                    className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-medium ${
                      row.status === "Private" || row.status === "ASP Verified"
                        ? "bg-teal-100 text-teal-800"
                        : "bg-stone-200 text-stone-700"
                    }`}
                  >
                    {row.status}
                  </span>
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
