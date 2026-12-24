"use client";

import type { ReactNode } from "react";

export type StatusBadgeTone =
  | "verified"
  | "brand"
  | "warning"
  | "danger"
  | "neutral"
  | "dark";

/**
 * Origin UI / Coss UI-inspired structured status badge.
 * Replaces flat pastel blobs (`bg-teal-50`, `bg-stone-100`) with crisp
 * elevated capsules, inset rings, live status dots, and optional counter pills.
 */
export function StatusBadge({
  tone = "neutral",
  dot = false,
  pulse = false,
  count,
  icon,
  children,
  className = "",
}: {
  tone?: StatusBadgeTone;
  dot?: boolean;
  pulse?: boolean;
  count?: number | string;
  icon?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  const styles: Record<
    StatusBadgeTone,
    {
      wrap: string;
      dot: string;
      ping: string;
      counter: string;
    }
  > = {
    verified: {
      wrap: "bg-white text-stone-800 ring-1 ring-inset ring-stone-950/12 shadow-[0_1px_2px_rgba(28,25,23,0.04)]",
      dot: "bg-[#6b9980]",
      ping: "bg-[#8ab59e]",
      counter: "bg-stone-100 text-stone-700 ring-1 ring-inset ring-stone-950/10",
    },
    brand: {
      wrap: "bg-white text-[#9a3412] ring-1 ring-inset ring-[#c2410c]/25 shadow-[0_1px_2px_rgba(194,65,12,0.06)]",
      dot: "bg-[#c2410c]",
      ping: "bg-orange-400",
      counter:
        "bg-orange-50 text-[#9a3412] ring-1 ring-inset ring-[#c2410c]/20",
    },
    warning: {
      wrap: "bg-white text-amber-900 ring-1 ring-inset ring-amber-500/30 shadow-[0_1px_2px_rgba(217,119,6,0.06)]",
      dot: "bg-amber-500",
      ping: "bg-amber-400",
      counter:
        "bg-amber-50 text-amber-900 ring-1 ring-inset ring-amber-500/25",
    },
    danger: {
      wrap: "bg-white text-red-900 ring-1 ring-inset ring-red-500/30 shadow-[0_1px_2px_rgba(220,38,38,0.06)]",
      dot: "bg-red-600",
      ping: "bg-red-400",
      counter: "bg-red-50 text-red-900 ring-1 ring-inset ring-red-500/25",
    },
    neutral: {
      wrap: "bg-white text-stone-700 ring-1 ring-inset ring-stone-950/10 shadow-[0_1px_2px_rgba(28,25,23,0.03)]",
      dot: "bg-stone-400",
      ping: "bg-stone-300",
      counter:
        "bg-stone-100 text-stone-800 ring-1 ring-inset ring-stone-950/10",
    },
    dark: {
      wrap: "bg-[#1c1917] text-white ring-1 ring-inset ring-stone-900 shadow-[0_1px_2px_rgba(28,25,23,0.12)]",
      dot: "bg-[#6b9980]",
      ping: "bg-[#8ab59e]",
      counter: "bg-white/15 text-white ring-1 ring-inset ring-white/20",
    },
  };

  const s = styles[tone];

  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium leading-5 ${s.wrap} ${className}`}
    >
      {dot && (
        <span className="relative flex h-2 w-2 shrink-0">
          {pulse && (
            <span
              className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-75 ${s.ping}`}
            />
          )}
          <span
            className={`relative inline-flex h-2 w-2 rounded-full ${s.dot}`}
          />
        </span>
      )}
      {icon && <span className="shrink-0">{icon}</span>}
      <span>{children}</span>
      {count !== undefined && (
        <span
          className={`-mr-1 ml-0.5 inline-flex min-w-[18px] items-center justify-center rounded-full px-1.5 py-0 font-mono text-[11px] font-semibold leading-4 tabular-nums ${s.counter}`}
        >
          {count}
        </span>
      )}
    </span>
  );
}
