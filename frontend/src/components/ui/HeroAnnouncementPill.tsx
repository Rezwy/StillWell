"use client";

import { ChevronRight } from "@/components/icons";

/**
 * Magic UI / Origin UI-inspired multi-segment hero announcement capsule.
 * Replaces the generic flat pastel eyebrow badge (`bg-teal-50 border-teal-200`)
 * with a glassmorphic dual-chip capsule featuring a live network dot and quick jump link.
 */
export function HeroAnnouncementPill({
  href = "#privacy-architecture",
}: {
  href?: string;
}) {
  return (
    <a
      href={href}
      className="group inline-flex max-w-full items-center gap-1.5 rounded-full bg-white/90 p-1 pr-2.5 backdrop-blur-md ring-1 ring-stone-950/10 shadow-[0_2px_10px_rgba(28,25,23,0.06)] transition-all hover:ring-stone-950/20 hover:shadow-[0_4px_14px_rgba(28,25,23,0.09)] sm:gap-2.5 sm:pr-3.5"
    >
      <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-[#1c1917] px-2.5 py-0.5 text-xs font-semibold tracking-tight text-white">
        <span className="relative flex h-1.5 w-1.5">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-400 opacity-80" />
          <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-amber-400" />
        </span>
        BNB Chain · 56
      </span>

      <span className="min-w-0 truncate text-xs font-medium text-stone-800 sm:text-[13px]">
        <span className="hidden sm:inline">Powered by </span>
        <span className="font-semibold text-stone-950">
          0xbow Privacy Pools v2
        </span>
      </span>

      <span className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-stone-100 text-stone-500 transition-transform group-hover:translate-x-0.5 group-hover:bg-stone-900 group-hover:text-white">
        <ChevronRight className="h-3 w-3" />
      </span>
    </a>
  );
}
