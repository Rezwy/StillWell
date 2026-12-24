"use client";

import { ShieldCheck, AlertTriangle, ShieldAlert } from "@/components/icons";
import type { PrivacyGuardResult } from "@/lib/privacy-guard";
import { NumberTicker } from "@/components/ui/NumberTicker";
import { StatusBadge } from "@/components/ui/StatusBadge";

export function PrivacyLeakageGuard({
  result,
}: {
  result: PrivacyGuardResult;
}) {
  const tone =
    result.level === "Strong"
      ? {
          bar: "bg-[#6b9980]",
          badgeTone: "verified" as const,
          ring: "ring-stone-950/10",
        }
      : result.level === "Moderate"
        ? {
            bar: "bg-amber-500",
            badgeTone: "warning" as const,
            ring: "ring-amber-500/25",
          }
        : {
            bar: "bg-red-600",
            badgeTone: "danger" as const,
            ring: "ring-red-500/25",
          };

  return (
    <div
      className={`rounded-2xl bg-white p-5 ring-1 ${tone.ring} shadow-[0_1px_3px_rgba(28,25,23,0.04)] transition-all duration-300`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-stone-900">
            Privacy Leakage Guard
          </h3>
          <p className="mt-0.5 text-[13px] text-stone-600">
            Live estimate of how well this withdrawal resists linking.
          </p>
        </div>

        <div className="flex flex-col items-end gap-1 text-right">
          <p className="font-mono text-3xl font-semibold leading-none text-stone-900 tabular-nums">
            <NumberTicker value={result.score} />
            <span className="text-sm font-normal text-stone-500">/100</span>
          </p>
          <StatusBadge tone={tone.badgeTone} dot>
            {result.level}
          </StatusBadge>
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
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#6b9980]" />
            ) : check.severity === "medium" ? (
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            ) : (
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
            )}
            <div className="min-w-0 flex-1 text-[13px]">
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
