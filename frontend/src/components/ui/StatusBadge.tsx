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
 * Clean solid-fill status badge (zero harsh strokes, zero translucent borders).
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
      wrap: "bg-[#e6eee9] text-[#284a38]",
      dot: "bg-[#4f7761]",
      ping: "bg-[#6b9980]",
      counter: "bg-[#d2e0d7] text-[#1f3b2c]",
    },
    brand: {
      wrap: "bg-[#f3dfd3] text-[#8c2d09]",
      dot: "bg-[#c2410c]",
      ping: "bg-[#e8703a]",
      counter: "bg-[#c2410c] text-white",
    },
    warning: {
      wrap: "bg-[#f6e8cc] text-[#784908]",
      dot: "bg-[#c77d0a]",
      ping: "bg-[#e0a03a]",
      counter: "bg-[#ead4a7] text-[#5e3804]",
    },
    danger: {
      wrap: "bg-[#f6dddd] text-[#872020]",
      dot: "bg-[#b91c1c]",
      ping: "bg-[#dc2626]",
      counter: "bg-[#ecc4c4] text-[#6d1616]",
    },
    neutral: {
      wrap: "bg-[#eeebe6] text-stone-700",
      dot: "bg-stone-500",
      ping: "bg-stone-400",
      counter: "bg-[#dfdbd4] text-stone-800",
    },
    dark: {
      wrap: "bg-[#1c1917] text-white",
      dot: "bg-[#6b9980]",
      ping: "bg-[#8ab59e]",
      counter: "bg-[#322d29] text-white",
    },
  };

  const s = styles[tone];

  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold leading-5 ${s.wrap} ${className}`}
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
