"use client";

import { ArrowDown } from "lucide-react";

/**
 * Seamless C1-continuous periodic wave paths spanning 2880px (two exact 1440px periods).
 * Translating from 0 -> -50% produces an unbroken, silky-smooth rolling water loop.
 */
const BACK_WAVE_FILL =
  "M0 44 C240 16 480 16 720 44 C960 72 1200 72 1440 44 C1680 16 1920 16 2160 44 C2400 72 2640 72 2880 44 V112 H0 Z";

const MID_WAVE_FILL =
  "M0 52 C240 84 480 84 720 52 C960 20 1200 20 1440 52 C1680 84 1920 84 2160 52 C2400 20 2640 20 2880 52 V112 H0 Z";
const MID_WAVE_LINE =
  "M0 52 C240 84 480 84 720 52 C960 20 1200 20 1440 52 C1680 84 1920 84 2160 52 C2400 20 2640 20 2880 52";

const FRONT_WAVE_FILL =
  "M0 60 C240 36 480 36 720 60 C960 84 1200 84 1440 60 C1680 36 1920 36 2160 60 C2400 84 2640 84 2880 60 V112 H0 Z";
const FRONT_WAVE_LINE =
  "M0 60 C240 36 480 36 720 60 C960 84 1200 84 1440 60 C1680 36 1920 36 2160 60 C2400 84 2640 84 2880 60";

/**
 * Full-width living waterline horizon separating the bright surface world (#faf9f7)
 * from the serene deep shielded well (#0d1314), using 3 counter-drifting parallax waves.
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
        <div className="pointer-events-none h-10 w-full bg-gradient-to-b from-[#0d1314] via-[#112426]/65 to-[#0d1314]" />
        <div className="relative h-16 w-full sm:h-22">
          {/* Ambient back caustic glow */}
          <svg
            viewBox="0 0 2880 112"
            preserveAspectRatio="none"
            className="animate-wave-back absolute inset-y-0 left-0 h-full w-[200%] max-w-none"
          >
            <path d={BACK_WAVE_FILL} fill="rgba(45, 212, 191, 0.14)" />
          </svg>

          {/* Counter-drifting mid swell */}
          <div className="animate-wave-swell absolute inset-0">
            <svg
              viewBox="0 0 2880 112"
              preserveAspectRatio="none"
              className="animate-wave-mid absolute inset-y-0 left-0 h-full w-[200%] max-w-none"
            >
              <path d={MID_WAVE_FILL} fill="rgba(250, 249, 247, 0.2)" />
              <path
                d={MID_WAVE_LINE}
                fill="none"
                stroke="rgba(94, 234, 212, 0.28)"
                strokeWidth="1.25"
              />
            </svg>
          </div>

          {/* Foreground return wave into #faf9f7 */}
          <svg
            viewBox="0 0 2880 112"
            preserveAspectRatio="none"
            className="animate-wave-front absolute inset-y-0 left-0 h-full w-[200%] max-w-none"
          >
            <path d={FRONT_WAVE_FILL} fill="#faf9f7" />
            <path
              d={FRONT_WAVE_LINE}
              fill="none"
              stroke="rgba(45, 212, 191, 0.28)"
              strokeWidth="4"
            />
            <path
              d={FRONT_WAVE_LINE}
              fill="none"
              stroke="rgba(45, 212, 191, 0.6)"
              strokeWidth="1.4"
            />
          </svg>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full overflow-hidden bg-[#faf9f7] pt-6 sm:pt-10">
      {/* Centered poetic cue right above the living waterline */}
      <div className="relative z-10 mb-5 flex flex-col items-center gap-1.5 px-4 text-center">
        <span className="font-mono text-[11px] font-medium uppercase tracking-[0.22em] text-teal-800/75">
          The Waterline
        </span>
        <a
          href="#below-the-surface"
          className="group inline-flex items-center gap-1.5 text-[13px] font-medium text-stone-600 transition-colors hover:text-stone-950"
        >
          <ArrowDown className="animate-bob-cue h-3.5 w-3.5 text-teal-700" />
          Step below the surface
        </a>
      </div>

      {/* Layered living caustic wave horizon into #0d1314 */}
      <div className="relative h-20 w-full sm:h-28">
        {/* Soft teal atmospheric reflection kissing the crest */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-full bg-gradient-to-b from-transparent via-teal-500/10 to-[#0d1314]/35"
        />

        {/* Layer 1: Slow translucent far ripple */}
        <svg
          viewBox="0 0 2880 112"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="animate-wave-back absolute inset-y-0 left-0 h-full w-[200%] max-w-none"
        >
          <path d={BACK_WAVE_FILL} fill="rgba(45, 212, 191, 0.17)" />
        </svg>

        {/* Layer 2: Counter-drifting mid swell with subtle vertical bob */}
        <div aria-hidden="true" className="animate-wave-swell absolute inset-0">
          <svg
            viewBox="0 0 2880 112"
            preserveAspectRatio="none"
            className="animate-wave-mid absolute inset-y-0 left-0 h-full w-[200%] max-w-none"
          >
            <path d={MID_WAVE_FILL} fill="rgba(15, 118, 110, 0.28)" />
            <path
              d={MID_WAVE_LINE}
              fill="none"
              stroke="rgba(94, 234, 212, 0.35)"
              strokeWidth="1.25"
            />
          </svg>
        </div>

        {/* Layer 3: Foreground deep-well surface with glowing caustic crest */}
        <svg
          viewBox="0 0 2880 112"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="animate-wave-front absolute inset-y-0 left-0 h-full w-[200%] max-w-none"
        >
          <path d={FRONT_WAVE_FILL} fill="#0d1314" />
          <path
            d={FRONT_WAVE_LINE}
            fill="none"
            stroke="rgba(45, 212, 191, 0.3)"
            strokeWidth="5"
          />
          <path
            d={FRONT_WAVE_LINE}
            fill="none"
            stroke="rgba(153, 246, 228, 0.72)"
            strokeWidth="1.6"
          />
        </svg>

        {/* Tiny floating hairline seal to prevent 1px subpixel gap above #0d1314 */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 -bottom-px h-[2px] bg-[#0d1314]"
        />
      </div>
    </div>
  );
}
