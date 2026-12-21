import { ShieldCheck, Droplets, ArrowRightLeft } from "lucide-react";
import { BNB_CHAIN_CONTRACTS_COUNT, SDK_PACKAGE_LABEL } from "@/lib/constants";

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-5xl flex-col justify-center px-6 py-20">
      <div className="inline-flex w-fit items-center gap-2 rounded-full border border-teal-200 bg-teal-50 px-3 py-1 text-xs font-medium text-teal-800">
        <ShieldCheck className="h-3.5 w-3.5" />
        Phase 1 Initialized · BNB Chain (56)
      </div>

      <h1 className="mt-6 text-4xl font-semibold tracking-tight text-slate-900 sm:text-5xl">
        Fund public goods quietly.
        <br />
        <span className="text-teal-600">Keep your principal earning.</span>
      </h1>

      <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600">
        StillWell is a shielded patronage and no-loss private grants platform on
        BNB Chain powered by{" "}
        <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-sm text-slate-800">
          {SDK_PACKAGE_LABEL}
        </code>
        . Deliver ASP-verified clean funds without exposing patron wallets.
      </p>

      <div className="mt-10 grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <ShieldCheck className="h-5 w-5 text-teal-600" />
          <h2 className="mt-3 text-sm font-semibold text-slate-900">
            ASP Clean-Funds
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-slate-500">
            Only deposits approved by 0xbow Association Set Provider become
            spendable notes.
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <Droplets className="h-5 w-5 text-emerald-600" />
          <h2 className="mt-3 text-sm font-semibold text-slate-900">
            No-Loss Yield (ppUSDT)
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-slate-500">
            Park principal privately in yield-bearing shares and route only
            accrued yield.
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <ArrowRightLeft className="h-5 w-5 text-slate-700" />
          <h2 className="mt-3 text-sm font-semibold text-slate-900">
            {BNB_CHAIN_CONTRACTS_COUNT} Verified Contracts
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-slate-500">
            Explicit BNB Chain (56) deployment config ready for PoolVault,
            RelaySwaps, and PrivacyPoolRelay.
          </p>
        </div>
      </div>
    </main>
  );
}
