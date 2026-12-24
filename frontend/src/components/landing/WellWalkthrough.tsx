"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Droplets, ShieldCheck, KeyRound, Send } from "@/components/icons";

interface StepConfig {
  id: string;
  num: string;
  title: string;
  summary: string;
  panelLabel: string;
  panelTitle: string;
  rows: Array<{ k: string; v: string; accent?: "teal" | "terracotta" }>;
  ringOuter: string;
  ringMid: string;
  ringInner: string;
  glow: string;
  icon: React.ReactNode;
}

const STEPS: StepConfig[] = [
  {
    id: "shield",
    num: "01",
    title: "Shield into your Well",
    summary:
      "Deposit BNB, FDUSD, or USDT (as ppUSDT) into PoolVault using a standard tier ($10–$250) and a local Groth16 proof.",
    panelLabel: "Stage 01 · Local Proof",
    panelTitle: "Deposit commitment created",
    rows: [
      { k: "Contract", v: "PoolVault (BNB · 56)" },
      { k: "Circuit", v: "deposit (ppv2-ceremony)" },
      { k: "Tier", v: "$25.00 USDT", accent: "terracotta" },
    ],
    ringOuter: "rgba(184, 168, 152, 0.22)",
    ringMid: "rgba(232, 112, 58, 0.34)",
    ringInner: "rgba(184, 168, 152, 0.48)",
    glow: "rgba(232, 112, 58, 0.14)",
    icon: <KeyRound className="h-4 w-4 text-[#e8703a]" />,
  },
  {
    id: "asp",
    num: "02",
    title: "ASP verifies clean origin",
    summary:
      "Every spendable note proves inclusion in 0xbow's approved association set, so grantees stay protected.",
    panelLabel: "Stage 02 · Compliance",
    panelTitle: "ASP membership verified",
    rows: [
      { k: "Registry", v: "ASPRegistry · 0x259C…8B0" },
      { k: "Note state", v: "ACTIVE (clean origin)", accent: "teal" },
      { k: "Link exposed", v: "None" },
    ],
    ringOuter: "rgba(184, 168, 152, 0.26)",
    ringMid: "rgba(107, 153, 128, 0.38)",
    ringInner: "rgba(232, 112, 58, 0.42)",
    glow: "rgba(184, 168, 152, 0.14)",
    icon: <ShieldCheck className="h-4 w-4 text-[#6b9980]" />,
  },
  {
    id: "yield",
    num: "03",
    title: "Let principal earn ppUSDT",
    summary:
      "Optional no-loss patronage: park USDT in Aave-backed ppUSDT shares and route only accrued yield.",
    panelLabel: "Stage 03 · Replenish",
    panelTitle: "Principal stays withdrawable",
    rows: [
      { k: "Position", v: "$500.00 ppUSDT" },
      { k: "Est. yield", v: "+$26.00 / yr (~5.2%)", accent: "terracotta" },
      { k: "Principal", v: "Owned by patron" },
    ],
    ringOuter: "rgba(184, 168, 152, 0.24)",
    ringMid: "rgba(232, 112, 58, 0.42)",
    ringInner: "rgba(184, 168, 152, 0.5)",
    glow: "rgba(194, 65, 12, 0.18)",
    icon: <Droplets className="h-4 w-4 text-[#e8703a]" />,
  },
  {
    id: "claim",
    num: "04",
    title: "Claim to a fresh 0 BNB wallet",
    summary:
      "Recipients withdraw through PrivacyPoolRelay with zero personal gas funding and no link back to you.",
    panelLabel: "Stage 04 · Payout",
    panelTitle: "Clean funds delivered",
    rows: [
      { k: "Relayer", v: "PrivacyPoolRelay" },
      { k: "Destination", v: "Fresh 0 BNB wallet", accent: "teal" },
      { k: "Patron trace", v: "Zero link", accent: "terracotta" },
    ],
    ringOuter: "rgba(232, 112, 58, 0.22)",
    ringMid: "rgba(184, 168, 152, 0.36)",
    ringInner: "rgba(232, 112, 58, 0.52)",
    glow: "rgba(232, 112, 58, 0.15)",
    icon: <Send className="h-4 w-4 text-[#e8703a]" />,
  },
];

const WATER_EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Option C asymmetric walkthrough inspired by scouter.trade's concentric reticle dial.
 * Clicking a step transitions both the dark glass proof readout and the glowing well rings.
 */
export function WellWalkthrough() {
  const [activeIdx, setActiveIdx] = useState(0);
  const current = STEPS[activeIdx];

  return (
    <section className="border-t border-white/10">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left: Two-tone headline + clean hairline steps */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.65, ease: WATER_EASE }}
            className="min-w-0 lg:col-span-6"
          >
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.22em] text-[#b8a898]">
              How the Well Works
            </p>
            <h2 className="mt-4 text-3xl font-semibold leading-[1.08] tracking-[-0.025em] text-[#f5f2ed] sm:text-5xl">
              From wallet{" "}
              <span className="text-[#e8703a]">to quiet grant.</span>
            </h2>

            <div className="mt-8 divide-y divide-white/[0.08] border-y border-white/[0.08]">
              {STEPS.map((step, idx) => {
                const active = idx === activeIdx;
                return (
                  <button
                    key={step.id}
                    type="button"
                    onClick={() => setActiveIdx(idx)}
                    aria-pressed={active}
                    className={`group relative flex w-full items-start gap-4 py-4 pl-4 text-left transition-colors duration-300 ${
                      active ? "text-[#f5f2ed]" : "text-stone-400 hover:text-stone-200"
                    }`}
                  >
                    {/* Shared-element sliding vertical well-depth bar */}
                    {active ? (
                      <motion.span
                        layoutId="well-step-depth-bar"
                        transition={{
                          type: "spring",
                          stiffness: 360,
                          damping: 32,
                        }}
                        aria-hidden="true"
                        className="absolute inset-y-3 left-0 w-[2.5px] rounded-full bg-gradient-to-b from-[#e8703a] to-[#b8a898] shadow-[0_0_10px_rgba(232,112,58,0.45)]"
                      />
                    ) : (
                      <span
                        aria-hidden="true"
                        className="absolute inset-y-3 left-0 w-[2px] rounded-full bg-white/15 opacity-0 transition-opacity duration-200 group-hover:opacity-60"
                      />
                    )}
                    <span
                      className={`mt-0.5 font-mono text-xs font-medium tabular-nums transition-colors ${
                        active ? "text-[#e8703a]" : "text-stone-500"
                      }`}
                    >
                      {step.num}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-[16px] font-semibold leading-snug">
                        {step.title}
                      </p>
                      <p
                        className={`mt-1 text-[13.5px] leading-relaxed transition-colors ${
                          active ? "text-[#b4a99d]" : "text-stone-500"
                        }`}
                      >
                        {step.summary}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </motion.div>

          {/* Right: Concentric Well Ring Stage */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.75, delay: 0.08, ease: WATER_EASE }}
            className="min-w-0 lg:col-span-6"
          >
            <div className="relative mx-auto flex aspect-square w-full max-w-[420px] items-center justify-center overflow-hidden rounded-full">
              {/* Soft breathing depth glow behind concentric rings */}
              <div
                aria-hidden="true"
                className="animate-ripple-slow pointer-events-none absolute inset-6 rounded-full transition-all duration-700"
                style={{
                  background: `radial-gradient(circle, ${current.glow} 0%, rgba(13,19,20,0) 70%)`,
                }}
              />

              {/* Layered living concentric well rings */}
              <svg
                viewBox="0 0 420 420"
                className="pointer-events-none absolute inset-0 h-full w-full"
                aria-hidden="true"
              >
                <g className="animate-ring-orbit">
                  <circle
                    cx="210"
                    cy="210"
                    r="196"
                    fill="none"
                    stroke={current.ringOuter}
                    strokeWidth="1"
                    strokeDasharray="4 8"
                    className="transition-colors duration-700"
                  />
                  <circle
                    cx="210"
                    cy="14"
                    r="3.2"
                    fill="#b8a898"
                    fillOpacity="0.8"
                  />
                </g>
                <g className="animate-ring-orbit-rev">
                  <circle
                    cx="210"
                    cy="210"
                    r="152"
                    fill="none"
                    stroke={current.ringOuter}
                    strokeWidth="1.2"
                    strokeDasharray="60 14"
                    className="transition-colors duration-700"
                  />
                  <circle
                    cx="362"
                    cy="210"
                    r="2.6"
                    fill="#ea580c"
                    fillOpacity="0.85"
                  />
                </g>
                <circle
                  cx="210"
                  cy="210"
                  r="112"
                  fill="none"
                  stroke={current.ringMid}
                  strokeWidth="1.6"
                  className="animate-ripple-slower transition-colors duration-700"
                />
                <circle
                  cx="210"
                  cy="210"
                  r="76"
                  fill="none"
                  stroke={current.ringInner}
                  strokeWidth="1.4"
                  className="animate-ripple-slow transition-colors duration-700"
                />
              </svg>

              {/* Floating warm-basalt glass proof panel */}
              <div className="animate-float-gentle relative z-10 w-[86%] max-w-[300px] overflow-hidden rounded-2xl border border-white/12 bg-[#1a1613]/92 p-4 shadow-[0_18px_50px_rgba(0,0,0,0.5)] backdrop-blur-md sm:p-5">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={current.id}
                    initial={{ opacity: 0, y: 10, scale: 0.98, filter: "blur(2px)" }}
                    animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
                    exit={{ opacity: 0, y: -8, scale: 0.98, filter: "blur(2px)" }}
                    transition={{ duration: 0.3, ease: WATER_EASE }}
                  >
                    <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-2.5">
                      <span className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-stone-400">
                        {current.panelLabel}
                      </span>
                      {current.icon}
                    </div>

                    <p className="mt-3 font-display text-lg font-medium text-[#f5f2ed]">
                      {current.panelTitle}
                    </p>

                    <dl className="mt-3.5 space-y-2 font-mono text-xs tabular-nums">
                      {current.rows.map((row) => (
                        <div
                          key={row.k}
                          className="flex items-center justify-between gap-3 border-t border-white/[0.06] pt-2 first:border-t-0 first:pt-0"
                        >
                          <dt className="shrink-0 text-stone-400">{row.k}</dt>
                          <dd
                            className={`min-w-0 truncate text-right font-medium ${
                              row.accent === "teal"
                                ? "text-[#a3c4b2]"
                                : row.accent === "terracotta"
                                  ? "text-[#f09a6e]"
                                  : "text-stone-100"
                            }`}
                          >
                            {row.v}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
