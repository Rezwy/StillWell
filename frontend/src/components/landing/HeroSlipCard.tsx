"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Droplets, Eye, ShieldCheck } from "@/components/icons";

type SlipMode = "exposed" | "shielded" | "yield";

const SLIP_MODES: Array<{
  id: SlipMode;
  label: string;
}> = [
  { id: "exposed", label: "BscScan" },
  { id: "shielded", label: "Direct" },
  { id: "yield", label: "ppUSDT" },
];

const WATER_EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Interactive floating surface slip card for the Above-the-Surface hero.
 * Lets visitors flip between raw public exposure, shielded direct patronage,
 * and no-loss ppUSDT yield right above the waterline.
 */
export function HeroSlipCard() {
  const [mode, setMode] = useState<SlipMode>("exposed");

  return (
    <motion.div
      initial={{ opacity: 0, y: 18, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.7, delay: 0.14, ease: WATER_EASE }}
      className="relative mx-auto w-full max-w-[380px]"
    >
      {/* Subtle concentric surface ripples around the floating slip */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-x-8 -bottom-7 top-10 flex items-end justify-center"
      >
        <div className="relative h-24 w-full max-w-[360px]">
          <span className="animate-ripple-slow absolute inset-x-0 bottom-2 h-14 rounded-[100%] border border-stone-400/25" />
          <span className="animate-ripple-slower absolute inset-x-6 bottom-0 h-16 rounded-[100%] border border-stone-400/20" />
          <span className="animate-ripple-slow absolute inset-x-12 bottom-3 h-10 rounded-[100%] border border-[#c2410c]/20" />
        </div>
      </div>

      <div className="animate-float-gentle relative overflow-hidden rounded-2xl bg-white/95 p-5 shadow-[0_18px_48px_rgba(28,25,23,0.08)] ring-1 ring-stone-950/[0.08] backdrop-blur-sm transition-shadow duration-300 hover:shadow-[0_24px_60px_rgba(28,25,23,0.12)]">
        {/* Card top switcher */}
        <div className="flex items-center justify-between gap-2 border-b border-stone-100 pb-3">
          <span className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-stone-500">
            {mode === "exposed"
              ? "Public BscScan"
              : mode === "shielded"
                ? "Shielded Slip"
                : "No-Loss Yield"}
          </span>

          <div
            role="tablist"
            aria-label="Hero preview mode"
            className="inline-flex rounded-full bg-[#f7f6f4] p-0.5 ring-1 ring-inset ring-stone-950/[0.06]"
          >
            {SLIP_MODES.map((item) => {
              const active = mode === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setMode(item.id)}
                  className={`relative rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                    active
                      ? "text-stone-950"
                      : "text-stone-500 hover:text-stone-800"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="hero-slip-mode"
                      transition={{
                        type: "spring",
                        stiffness: 430,
                        damping: 32,
                      }}
                      className="absolute inset-0 rounded-full bg-white shadow-2xs ring-1 ring-stone-950/[0.08]"
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Dynamic preview body */}
        <div className="mt-4 min-h-[152px]">
          <AnimatePresence mode="wait" initial={false}>
            {mode === "exposed" && (
              <motion.div
                key="exposed"
                initial={{ opacity: 0, y: 8, scale: 0.985, filter: "blur(2px)" }}
                animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
                exit={{ opacity: 0, y: -6, scale: 0.985, filter: "blur(2px)" }}
                transition={{ duration: 0.28, ease: WATER_EASE }}
                className="space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-mono text-[13px] font-medium text-stone-900 tabular-nums">
                      0x71C2…9A21
                    </p>
                    <p className="mt-0.5 text-xs text-stone-500">
                      Direct ERC-20 transfer
                    </p>
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-orange-50 px-2 py-0.5 text-[11px] font-semibold text-[#9a3412] ring-1 ring-inset ring-[#c2410c]/20">
                    <Eye className="h-3 w-3" />
                    Exposed
                  </span>
                </div>

                <div className="space-y-2 rounded-xl bg-[#faf9f7] p-3 font-mono text-xs tabular-nums ring-1 ring-inset ring-stone-950/[0.05]">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-stone-500">Amount</span>
                    <span className="font-medium text-stone-900">
                      $100.00 USDT
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 border-t border-stone-200/70 pt-2">
                    <span className="text-stone-500">Sender balance</span>
                    <span className="font-medium text-[#9a3412]">
                      $42,810 visible
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 border-t border-stone-200/70 pt-2">
                    <span className="text-stone-500">Identity link</span>
                    <span className="text-stone-700">Permanent on-chain</span>
                  </div>
                </div>
              </motion.div>
            )}

            {mode === "shielded" && (
              <motion.div
                key="shielded"
                initial={{ opacity: 0, y: 8, scale: 0.985, filter: "blur(2px)" }}
                animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
                exit={{ opacity: 0, y: -6, scale: 0.985, filter: "blur(2px)" }}
                transition={{ duration: 0.28, ease: WATER_EASE }}
                className="space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-mono text-[13px] font-medium text-stone-900 tabular-nums">
                      $25.00 USDT · Tier
                    </p>
                    <p className="mt-0.5 text-xs text-stone-500">
                      Routed via PoolVault + Relay
                    </p>
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-stone-100 px-2 py-0.5 text-[11px] font-semibold text-stone-700 ring-1 ring-inset ring-stone-950/10">
                    <ShieldCheck className="h-3 w-3 text-[#6b9980]" />
                    ASP clean
                  </span>
                </div>

                <div className="space-y-2 rounded-xl bg-[#faf9f7] p-3 font-mono text-xs tabular-nums ring-1 ring-inset ring-stone-950/[0.05]">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-stone-500">Patron wallet</span>
                    <span className="font-medium text-stone-900">Hidden</span>
                  </div>
                  <div className="flex items-center justify-between gap-2 border-t border-stone-200/70 pt-2">
                    <span className="text-stone-500">Commitment</span>
                    <span className="text-stone-900">0x4f9a…e8c2</span>
                  </div>
                  <div className="flex items-center justify-between gap-2 border-t border-stone-200/70 pt-2">
                    <span className="text-stone-500">Recipient gas</span>
                    <span className="text-stone-700">0 BNB claim</span>
                  </div>
                </div>
              </motion.div>
            )}

            {mode === "yield" && (
              <motion.div
                key="yield"
                initial={{ opacity: 0, y: 8, scale: 0.985, filter: "blur(2px)" }}
                animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
                exit={{ opacity: 0, y: -6, scale: 0.985, filter: "blur(2px)" }}
                transition={{ duration: 0.28, ease: WATER_EASE }}
                className="space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-mono text-[13px] font-medium text-stone-900 tabular-nums">
                      ppUSDT · ~5.2% APY
                    </p>
                    <p className="mt-0.5 text-xs text-stone-500">
                      Aave-backed shielded principal
                    </p>
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-orange-50 px-2 py-0.5 text-[11px] font-semibold text-[#9a3412] ring-1 ring-inset ring-[#c2410c]/20">
                    <Droplets className="h-3 w-3" />
                    No-loss
                  </span>
                </div>

                <div className="space-y-2 rounded-xl bg-[#faf9f7] p-3 font-mono text-xs tabular-nums ring-1 ring-inset ring-stone-950/[0.05]">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-stone-500">Principal parked</span>
                    <span className="font-medium text-stone-900">
                      $500.00 USDT
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 border-t border-stone-200/70 pt-2">
                    <span className="text-stone-500">Routed yield / yr</span>
                    <span className="font-medium text-[#c2410c]">
                      +$26.00 est.
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 border-t border-stone-200/70 pt-2">
                    <span className="text-stone-500">Ownership</span>
                    <span className="text-stone-700">Withdrawable anytime</span>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  );
}
