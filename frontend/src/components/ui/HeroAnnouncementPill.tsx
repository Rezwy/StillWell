"use client";

import { ChevronRight } from "@/components/icons";

/**
 * Solid, stroke-free hero announcement capsule with clear contrast.
 */
export function HeroAnnouncementPill({
  href = "#below-the-surface",
}: {
  href?: string;
}) {
  return (
    <a
      href={href}
      className="group inline-flex max-w-full items-center gap-1.5 rounded-full bg-[#eeebe6] p-1 pr-2.5 transition-colors hover:bg-[#e4e0d8] sm:gap-2.5 sm:pr-3.5"
    >
      <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-[#1c1917] px-2.5 py-0.5 text-xs font-semibold tracking-tight text-white">
        <span className="relative flex h-1.5 w-1.5">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-400 opacity-80" />
          <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-amber-400" />
        </span>
        BNB Chain · 56
      </span>

      <span className="min-w-0 truncate text-xs font-medium text-stone-700 sm:text-[13px]">
        <span className="hidden sm:inline">Powered by </span>
        <span className="font-semibold text-stone-950">
          0xbow Privacy Pools v2
        </span>
      </span>

      <span className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#dfd9cf] text-stone-700 transition-transform group-hover:translate-x-0.5 group-hover:bg-[#1c1917] group-hover:text-white">
        <ChevronRight className="h-3 w-3" />
      </span>
    </a>
  );
}
