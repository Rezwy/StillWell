"use client";

import { ArrowDown } from "lucide-react";

/**
 * Full-width waterline horizon separating the bright surface world (#faf9f7)
 * from the serene deep shielded well (#0d1314), or gently surfacing back up.
 */
export function WaterlineTransition({
  direction = "dive",
}: {
  direction?: "dive" | "surface";
}) {
  if (direction === "surface") {
    return (
      <div
        aria-hidden="true"
        className="relative w-full overflow-hidden bg-[#0d1314]"
      >
        <div className="pointer-events-none h-10 w-full bg-gradient-to-b from-[#0d1314] via-[#112426]/60 to-[#0d1314]" />
        <svg
          viewBox="0 0 1440 72"
          preserveAspectRatio="none"
          className="block h-10 w-full sm:h-14"
        >
          <path
            d="M0 32C240 60 480 6 720 34C960 62 1200 10 1440 34V72H0V32Z"
            fill="#faf9f7"
          />
          <path
            d="M0 32C240 60 480 6 720 34C960 62 1200 10 1440 34"
            fill="none"
            stroke="rgba(45,212,191,0.35)"
            strokeWidth="1.5"
          />
        </svg>
      </div>
    );
  }

  return (
    <div className="relative w-full overflow-hidden bg-[#faf9f7] pt-6 sm:pt-10">
      {/* Centered poetic cue right above the waterline */}
      <div className="relative z-10 mb-5 flex flex-col items-center gap-1.5 px-4 text-center">
        <span className="font-mono text-[11px] font-medium uppercase tracking-[0.22em] text-teal-800/75">
          The Waterline
        </span>
        <a
          href="#below-the-surface"
          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-stone-600 transition-colors hover:text-stone-950"
        >
          <ArrowDown className="h-3.5 w-3.5 text-teal-700" />
          Step below the surface
        </a>
      </div>

      {/* Layered caustic wave horizon into #0d1314 */}
      <div className="relative h-14 w-full sm:h-20">
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-full bg-gradient-to-b from-transparent via-teal-700/12 to-[#0d1314]/35"
        />
        <svg
          viewBox="0 0 1440 96"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="animate-water-drift relative block h-full w-[calc(100%+48px)] -ml-6"
        >
          <path
            d="M0 38C180 12 360 64 540 38C720 12 900 66 1080 40C1260 14 1360 30 1440 36V96H0V38Z"
            fill="rgba(45, 212, 191, 0.14)"
          />
          <path
            d="M0 46C200 72 400 20 620 46C840 72 1060 18 1280 48C1360 58 1410 48 1440 46V96H0V46Z"
            fill="#0d1314"
          />
          <path
            d="M0 46C200 72 400 20 620 46C840 72 1060 18 1280 48C1360 58 1410 48 1440 46"
            fill="none"
            stroke="rgba(94, 234, 212, 0.55)"
            strokeWidth="1.5"
          />
        </svg>
      </div>
    </div>
  );
}
