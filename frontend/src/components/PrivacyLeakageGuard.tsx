"use client";

import { ShieldCheck, AlertTriangle, ShieldAlert } from "lucide-react";
import type { PrivacyGuardResult } from "@/lib/privacy-guard";
import { NumberTicker } from "@/components/ui/NumberTicker";

export function PrivacyLeakageGuard({
  result,
}: {
  result: PrivacyGuardResult;
}) {
  const tone =
    result.level === "Strong"
      ? {
          bar: "bg-teal-600",
          badge: "bg-teal-100 text-teal-900",
          border: "border-teal-200",
        }
      : result.level === "Moderate"
        ? {
            bar: "bg-amber-500",
            badge: "bg-amber-100 text-amber-900",
            border: "border-amber-200",
          }
        : {
            bar: "bg-red-600",
            badge: "bg-red-100 text-red-900",
            border: "border-red-200",
          };

  return (
    <div
      className={`rounded-xl border ${tone.border} bg-white p-5 transition-colors duration-300`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-stone-900">
            Privacy Leakage Guard
          </h3>
          <p className="mt-0.5 text-xs text-stone-600">
            Live estimate of how well this withdrawal resists linking.
          </p>
        </div>

        <div className="text-right">
          <p className="font-mono text-2xl font-semibold text-stone-900 tabular-nums">
            <NumberTicker value={result.score} />
            <span className="text-xs font-normal text-stone-500">/100</span>
          </p>
          <span
            className={`inline-block rounded px-2 py-0.5 text-[11px] font-medium transition-colors ${tone.badge}`}
          >
            {result.level}
          </span>
        </div>
      </div>

      <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-stone-100">
        <div
          className={`h-full transition-all duration-500 ease-out ${tone.bar}`}
          style={{ width: `${result.score}%` }}
        />
      </div>

      <ul className="mt-4 divide-y divide-stone-100">
        {result.checks.map((check) => (
          <li key={check.id} className="flex items-start gap-2.5 py-2.5">
            {check.severity === "low" ? (
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" />
            ) : check.severity === "medium" ? (
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            ) : (
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
            )}
            <div className="min-w-0 flex-1 text-xs">
              <p className="font-medium text-stone-900">{check.label}</p>
              <p className="mt-0.5 text-stone-600">{check.detail}</p>
              <p className="mt-0.5 text-stone-500">{check.mitigation}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
