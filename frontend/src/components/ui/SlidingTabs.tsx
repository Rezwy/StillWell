"use client";

import type { ReactNode } from "react";
import { motion } from "motion/react";

export interface SlidingTabOption<T extends string> {
  value: T;
  label: string;
  icon?: ReactNode;
}

/**
 * Motion Primitives-inspired sliding pill segmented control using shared `layoutId`.
 */
export function SlidingTabs<T extends string>({
  options,
  value,
  onChange,
  layoutId,
  variant = "neutral",
  fullWidth = false,
  wrap = false,
  className = "",
}: {
  options: SlidingTabOption<T>[];
  value: T;
  onChange: (value: T) => void;
  layoutId: string;
  variant?: "neutral" | "dark";
  fullWidth?: boolean;
  wrap?: boolean;
  className?: string;
}) {
  return (
    <div
      role="tablist"
      className={`max-w-full rounded-lg border border-stone-200 bg-[#f7f6f4] p-0.5 ${
        fullWidth
          ? "grid w-full"
          : wrap
            ? "inline-flex w-fit flex-wrap gap-0.5"
            : "inline-flex w-fit"
      } ${className}`}
      style={
        fullWidth
          ? { gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }
          : undefined
      }
    >
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(option.value)}
            className={`relative inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-md px-2.5 py-1.5 text-[13px] font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-700/40 sm:px-3.5 ${
              active
                ? variant === "dark"
                  ? "text-white"
                  : "text-stone-900"
                : "text-stone-600 hover:text-stone-900"
            }`}
          >
            {active && (
              <motion.span
                layoutId={layoutId}
                transition={{ type: "spring", stiffness: 420, damping: 34 }}
                className={`absolute inset-0 rounded-md ${
                  variant === "dark"
                    ? "bg-stone-900"
                    : "bg-white shadow-xs ring-1 ring-stone-200/70"
                }`}
              />
            )}
            <span className="relative z-10 inline-flex items-center gap-1.5">
              {option.icon}
              {option.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
