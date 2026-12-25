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
 * Clean solid-surface callout panel with left accent rail and zero harsh border strokes.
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
      rail: "bg-[#c2410c]",
      iconTile: "bg-[#f3dfd3] text-[#9a3412]",
      icon: <SlidersHorizontal className="h-4 w-4" />,
    },
    warning: {
      rail: "bg-[#c77d0a]",
      iconTile: "bg-[#f6e8cc] text-[#784908]",
      icon: <AlertTriangle className="h-4 w-4" />,
    },
    success: {
      rail: "bg-[#4f7761]",
      iconTile: "bg-[#e6eee9] text-[#284a38]",
      icon: <CheckCircle2 className="h-4 w-4" />,
    },
    info: {
      rail: "bg-[#1c1917]",
      iconTile: "bg-[#eeebe6] text-stone-800",
      icon: <Info className="h-4 w-4" />,
    },
  };

  const p = palette[tone];

  return (
    <div
      className={`relative overflow-hidden rounded-xl bg-[#f4f2ee] p-4 ${className}`}
    >
      <span
        aria-hidden="true"
        className={`absolute inset-y-3 left-0 w-[3px] rounded-r-full ${p.rail}`}
      />

      <div className="flex flex-col gap-3 pl-2 sm:flex-row sm:items-start sm:justify-between">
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

/** Crisp solid inline code chip with zero outline stroke */
export function CodeChip({ children }: { children: ReactNode }) {
  return (
    <code className="inline rounded-[5px] bg-[#e9e6e0] px-1.5 py-0.5 font-mono text-xs font-medium text-stone-900 [overflow-wrap:anywhere] sm:whitespace-nowrap">
      {children}
    </code>
  );
}
