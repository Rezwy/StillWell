"use client";

import { ArrowDown } from "@/components/icons";

/**
 * Seamless C1-continuous periodic wave paths spanning 2880px (two exact 1440px periods).
 * Translating from 0 -> -50% produces an unbroken, silky-smooth rolling horizon loop.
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
 * Full-width living waterline horizon separating warm alabaster (#faf9f7)
 * from deep espresso-obsidian (#12100e) using warm stone/basalt swells and
 * a whisper-thin terracotta crest line (Option 2: Warm Editorial Monochrome).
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
        className="relative w-full overflow-hidden bg-[#12100e]"
      >
        <div className="pointer-events-none h-10 w-full bg-gradient-to-b from-[#12100e] via-[#1c1815]/75 to-[#12100e]" />
        <div className="relative h-16 w-full sm:h-22">
          {/* Ambient back smoked-stone wave */}
          <svg
            viewBox="0 0 2880 112"
            preserveAspectRatio="none"
            className="animate-wave-back absolute inset-y-0 left-0 h-full w-[200%] max-w-none"
          >
            <path d={BACK_WAVE_FILL} fill="rgba(120, 113, 108, 0.22)" />
          </svg>

          {/* Counter-drifting mid basalt swell */}
          <div className="animate-wave-swell absolute inset-0">
            <svg
              viewBox="0 0 2880 112"
              preserveAspectRatio="none"
              className="animate-wave-mid absolute inset-y-0 left-0 h-full w-[200%] max-w-none"
            >
              <path d={MID_WAVE_FILL} fill="rgba(250, 249, 247, 0.14)" />
              <path
                d={MID_WAVE_LINE}
                fill="none"
                stroke="rgba(184, 168, 152, 0.26)"
                strokeWidth="1.2"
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
              stroke="rgba(232, 112, 58, 0.24)"
              strokeWidth="4"
            />
            <path
              d={FRONT_WAVE_LINE}
              fill="none"
              stroke="rgba(232, 112, 58, 0.65)"
              strokeWidth="1.35"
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
        <span className="font-mono text-[11px] font-medium uppercase tracking-[0.22em] text-stone-500">
          The Waterline
        </span>
        <a
          href="#below-the-surface"
          className="group inline-flex items-center gap-1.5 text-[13px] font-medium text-stone-600 transition-colors hover:text-stone-950"
        >
          <ArrowDown className="animate-bob-cue h-3.5 w-3.5 text-[#c2410c]" />
          Step below the surface
        </a>
      </div>

      {/* Layered warm stone & basalt horizon into #12100e */}
      <div className="relative h-20 w-full sm:h-28">
        {/* Soft warm stone shadow kissing the crest */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-full bg-gradient-to-b from-transparent via-stone-500/8 to-[#12100e]/24"
        />

        {/* Layer 1: Slow translucent far warm-stone ripple */}
        <svg
          viewBox="0 0 2880 112"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="animate-wave-back absolute inset-y-0 left-0 h-full w-[200%] max-w-none"
        >
          <path d={BACK_WAVE_FILL} fill="rgba(120, 113, 108, 0.22)" />
        </svg>

        {/* Layer 2: Counter-drifting mid smoked-basalt swell */}
        <div aria-hidden="true" className="animate-wave-swell absolute inset-0">
          <svg
            viewBox="0 0 2880 112"
            preserveAspectRatio="none"
            className="animate-wave-mid absolute inset-y-0 left-0 h-full w-[200%] max-w-none"
          >
            <path d={MID_WAVE_FILL} fill="rgba(58, 52, 47, 0.56)" />
            <path
              d={MID_WAVE_LINE}
              fill="none"
              stroke="rgba(168, 162, 158, 0.28)"
              strokeWidth="1.2"
            />
          </svg>
        </div>

        {/* Layer 3: Foreground obsidian-espresso surface with warm terracotta rim */}
        <svg
          viewBox="0 0 2880 112"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="animate-wave-front absolute inset-y-0 left-0 h-full w-[200%] max-w-none"
        >
          <path d={FRONT_WAVE_FILL} fill="#12100e" />
          <path
            d={FRONT_WAVE_LINE}
            fill="none"
            stroke="rgba(232, 112, 58, 0.22)"
            strokeWidth="4.5"
          />
          <path
            d={FRONT_WAVE_LINE}
            fill="none"
            stroke="rgba(232, 112, 58, 0.72)"
            strokeWidth="1.45"
          />
        </svg>

        {/* Tiny floating hairline seal to prevent 1px subpixel gap above #12100e */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 -bottom-px h-[2px] bg-[#12100e]"
        />
      </div>
    </div>
  );
}
