"use client";

import type { ReactNode } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Info,
  SlidersHorizontal,
} from "@/components/icons";

export type CalloutTone = "warning" | "info" | "success" | "config";

/**
 * Coss UI / Stripe / Linear Light-inspired structured callout surface.
 * Replaces flat yellow/pastel alert boxes (`bg-amber-50 border-amber-200`)
 * with crisp white elevated cards, framed icon tiles, subtle left accent bars,
 * and structured metadata chips.
 */
export function Callout({
  tone = "info",
  title,
  badge,
  action,
  children,
  className = "",
}: {
  tone?: CalloutTone;
  title?: string;
  badge?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  const palette: Record<
    CalloutTone,
    {
      rail: string;
      iconTile: string;
      icon: ReactNode;
    }
  > = {
    config: {
      rail: "bg-gradient-to-b from-[#c2410c] to-amber-500",
      iconTile:
        "bg-orange-50 text-[#c2410c] ring-1 ring-inset ring-[#c2410c]/20",
      icon: <SlidersHorizontal className="h-4 w-4" />,
    },
    warning: {
      rail: "bg-amber-500",
      iconTile:
        "bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-500/25",
      icon: <AlertTriangle className="h-4 w-4" />,
    },
    success: {
      rail: "bg-[#6b9980]",
      iconTile: "bg-stone-100 text-[#4f7761] ring-1 ring-inset ring-stone-950/10",
      icon: <CheckCircle2 className="h-4 w-4" />,
    },
    info: {
      rail: "bg-stone-800",
      iconTile:
        "bg-stone-100 text-stone-700 ring-1 ring-inset ring-stone-950/10",
      icon: <Info className="h-4 w-4" />,
    },
  };

  const p = palette[tone];

  return (
    <div
      className={`relative overflow-hidden rounded-xl bg-white p-4 ring-1 ring-stone-950/[0.08] shadow-[0_1px_3px_rgba(28,25,23,0.05)] ${className}`}
    >
      {/* Precision left accent rail */}
      <span
        aria-hidden="true"
        className={`absolute inset-y-3 left-0 w-[3px] rounded-r-full ${p.rail}`}
      />

      <div className="flex flex-col gap-3 pl-1.5 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3">
          <span
            className={`mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${p.iconTile}`}
          >
            {p.icon}
          </span>

          <div className="min-w-0 flex-1">
            {(title || badge) && (
              <div className="flex flex-wrap items-center gap-2">
                {title && (
                  <p className="text-sm font-semibold text-stone-900">
                    {title}
                  </p>
                )}
                {badge}
              </div>
            )}
            <div
              className={`${
                title || badge ? "mt-1" : ""
              } text-[13px] leading-relaxed text-stone-600`}
            >
              {children}
            </div>
          </div>
        </div>

        {action && <div className="shrink-0 self-start">{action}</div>}
      </div>
    </div>
  );
}

/** Crisp inline code chip matching Coss UI / Stripe docs */
export function CodeChip({ children }: { children: ReactNode }) {
  return (
    <code className="inline rounded-[5px] bg-[#f7f6f4] px-1.5 py-0.5 font-mono text-xs font-medium text-stone-800 ring-1 ring-inset ring-stone-950/[0.08] [overflow-wrap:anywhere] sm:whitespace-nowrap">
      {children}
    </code>
  );
}
