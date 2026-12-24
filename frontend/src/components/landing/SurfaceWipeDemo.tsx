"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Eye, EyeOff, Lock, ShieldCheck, Unlink2 } from "lucide-react";

const PRIVACY_MATRIX: Array<{
  aspect: string;
  status: "private" | "verified" | "public" | "unlinked";
  label: string;
  detail: string;
}> = [
  {
    aspect: "Patron-to-recipient link",
    status: "private",
    label: "Private",
    detail:
      "Groth16 proof verifies ownership of an ASP-approved note without revealing the deposit index.",
  },
  {
    aspect: "Patron primary wallet balance",
    status: "private",
    label: "Private",
    detail:
      "Recipients receive funds from PoolVault or PrivacyPoolRelay, never directly from the donor address.",
  },
  {
    aspect: "Internal transfers & ppUSDT yield",
    status: "private",
    label: "Private",
    detail:
      "Balances and Aave-backed share movements remain inside commitments and nullifiers.",
  },
  {
    aspect: "Funds compliance (clean origin)",
    status: "verified",
    label: "ASP verified",
    detail:
      "Every spendable note proves membership in 0xbow's approved association set.",
  },
  {
    aspect: "Deposit entry transaction",
    status: "public",
    label: "Public",
    detail:
      "The initial deposit into Entrypoint is visible on BscScan, unlinked from recipients.",
  },
  {
    aspect: "Final withdrawal transaction",
    status: "unlinked",
    label: "Public, unlinked",
    detail:
      "The claim address and amount are public, sourced from PrivacyPoolRelay rather than the patron.",
  },
];

const LEAKAGE_RISKS = [
  {
    vector: "Amount correlation",
    risk: "Depositing and withdrawing an uncommon value like $137.42 narrows the anonymity set.",
    mitigation: "Standard tiers ($10, $25, $50, $100, $250) and partial claims.",
  },
  {
    vector: "Timing correlation",
    risk: "Withdrawing minutes after depositing during quiet pool periods eases matching.",
    mitigation: "Privacy delay indicator advises waiting or weekly batching.",
  },
  {
    vector: "Gas & address reuse",
    risk: "Claiming into a doxxed wallet or funding gas from a personal wallet leaks identity.",
    mitigation:
      "Default PrivacyPoolRelay payout to a fresh 0 BNB wallet with reuse warnings.",
  },
  {
    vector: "Network metadata (IP / RPC)",
    risk: "Public RPC providers and relayers can observe browser IP addresses.",
    mitigation:
      "Disclosed directly in the UI; VPN/Tor recommended for sensitive patrons.",
  },
];

function MatrixBadge({
  status,
  label,
}: {
  status: "private" | "verified" | "public" | "unlinked";
  label: string;
}) {
  if (status === "private") {
    return (
      <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-xs font-medium text-teal-300">
        <Lock className="h-3.5 w-3.5" />
        {label}
      </span>
    );
  }
  if (status === "verified") {
    return (
      <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-xs font-medium text-emerald-300">
        <ShieldCheck className="h-3.5 w-3.5" />
        {label}
      </span>
    );
  }
  if (status === "unlinked") {
    return (
      <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-xs font-medium text-stone-300">
        <Unlink2 className="h-3.5 w-3.5" />
        {label}
      </span>
    );
  }
  return (
    <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-xs font-medium text-stone-400">
      <Eye className="h-3.5 w-3.5" />
      {label}
    </span>
  );
}

const WATER_EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Option C centerpiece inspired by scouter.trade's "Drag the eye" privacy wipe.
 * Dragging the StillWell terracotta droplet across the surface erases exposed
 * BscScan metadata, leaving only the clean proof chips visible below the well.
 */
export function SurfaceWipeDemo() {
  const [splitPct, setSplitPct] = useState<number>(48);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [mobileView, setMobileView] = useState<"exposed" | "shielded">(
    "shielded",
  );
  const draggingRef = useRef(false);
  const stageRef = useRef<HTMLDivElement | null>(null);

  const updateFromClientX = (clientX: number) => {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setSplitPct(Math.max(8, Math.min(92, Math.round(pct))));
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    draggingRef.current = true;
    setIsDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
    updateFromClientX(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    updateFromClientX(e.clientX);
  };

  const handlePointerUp = () => {
    draggingRef.current = false;
    setIsDragging(false);
  };

  const wipeTransition = isDragging
    ? "none"
    : "clip-path 520ms cubic-bezier(0.22, 1, 0.36, 1), left 520ms cubic-bezier(0.22, 1, 0.36, 1)";

  return (
    <div id="below-the-surface" className="scroll-mt-20">
      <div className="mx-auto max-w-6xl px-4 pt-14 pb-16 sm:px-6 sm:pt-20 sm:pb-24">
        {/* Centered two-tone heading */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.65, ease: WATER_EASE }}
          className="mx-auto max-w-2xl text-center"
        >
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.22em] text-teal-400/90">
            Below the Surface
          </p>
          <h2 className="mt-4 text-3xl font-semibold leading-[1.08] tracking-[-0.025em] text-[#f5f2ed] sm:text-5xl">
            Above the surface.{" "}
            <span className="text-[#2dd4bf]">Below the well.</span>
          </h2>
          <p className="mt-4 text-[15px] leading-relaxed text-[#a9b7b5] sm:text-[17px]">
            <span className="hidden sm:inline">
              Drag the droplet across the transaction to see what disappears
              once a grant passes through StillWell.
            </span>
            <span className="sm:hidden">
              Switch views to see what disappears once a grant drops below the
              surface.
            </span>
          </p>
        </motion.div>

        {/* Mobile Interactive Toggle Showcase (< sm): zero clipping, full-width legibility */}
        <div className="mx-auto mt-8 max-w-md sm:hidden">
          <div
            role="tablist"
            aria-label="Compare public and shielded transaction"
            className="grid grid-cols-2 rounded-full border border-white/15 bg-[#121a1c] p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mobileView === "exposed"}
              onClick={() => setMobileView("exposed")}
              className={`relative inline-flex items-center justify-center gap-1.5 rounded-full px-3 py-2 text-xs font-semibold transition-colors ${
                mobileView === "exposed"
                  ? "text-white"
                  : "text-stone-400 hover:text-stone-200"
              }`}
            >
              {mobileView === "exposed" && (
                <motion.span
                  layoutId="surface-wipe-mobile-tab"
                  transition={{ type: "spring", stiffness: 420, damping: 32 }}
                  className="absolute inset-0 rounded-full bg-orange-600/90"
                />
              )}
              <span className="relative z-10 inline-flex items-center gap-1.5">
                <Eye className="h-3.5 w-3.5" />
                BscScan
              </span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mobileView === "shielded"}
              onClick={() => setMobileView("shielded")}
              className={`relative inline-flex items-center justify-center gap-1.5 rounded-full px-3 py-2 text-xs font-semibold transition-colors ${
                mobileView === "shielded"
                  ? "text-[#0d1314]"
                  : "text-stone-400 hover:text-stone-200"
              }`}
            >
              {mobileView === "shielded" && (
                <motion.span
                  layoutId="surface-wipe-mobile-tab"
                  transition={{ type: "spring", stiffness: 420, damping: 32 }}
                  className="absolute inset-0 rounded-full bg-[#2dd4bf]"
                />
              )}
              <span className="relative z-10 inline-flex items-center gap-1.5">
                <EyeOff className="h-3.5 w-3.5" />
                StillWell
              </span>
            </button>
          </div>

          <div className="mt-4 overflow-hidden rounded-2xl border border-white/12 shadow-[0_20px_60px_rgba(0,0,0,0.4)]">
            <AnimatePresence mode="wait" initial={false}>
              {mobileView === "exposed" ? (
                <motion.div
                  key="m-exposed"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.18 }}
                  className="bg-grid-exposed p-4"
                >
                  <div className="rounded-xl border border-white/10 bg-[#1a2023]/95 p-4">
                    <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-2.5">
                      <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-medium uppercase tracking-wider text-stone-400">
                        <Eye className="h-3.5 w-3.5 text-orange-400" />
                        Public BscScan
                      </span>
                      <span className="rounded-full bg-orange-500/15 px-2 py-0.5 font-mono text-[10px] font-semibold text-orange-300 ring-1 ring-inset ring-orange-400/30">
                        EXPOSED
                      </span>
                    </div>
                    <dl className="mt-3 space-y-2 font-mono text-xs tabular-nums">
                      <div className="flex items-center justify-between gap-3">
                        <dt className="text-stone-400">From</dt>
                        <dd className="text-stone-100">0x71C2…9A21</dd>
                      </div>
                      <div className="flex items-center justify-between gap-3">
                        <dt className="text-stone-400">To</dt>
                        <dd className="text-stone-100">0x9846…3E18</dd>
                      </div>
                      <div className="flex items-center justify-between gap-3 border-t border-white/10 pt-2">
                        <dt className="text-stone-400">Value</dt>
                        <dd className="font-medium text-orange-300">
                          $100.00 USDT
                        </dd>
                      </div>
                      <div className="flex items-center justify-between gap-3">
                        <dt className="text-stone-400">Balance</dt>
                        <dd className="text-orange-300">$42,810 visible</dd>
                      </div>
                      <div className="flex items-center justify-between gap-3">
                        <dt className="text-stone-400">Tx Hash</dt>
                        <dd className="text-stone-300">0x6a4f…912b</dd>
                      </div>
                    </dl>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="m-shielded"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.18 }}
                  className="bg-dot-deep flex flex-col items-center gap-3 px-4 py-7 text-center"
                >
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-teal-300/50 bg-[#0d1314] shadow-[0_0_20px_rgba(45,212,191,0.35)]">
                    <svg
                      width="15"
                      height="18"
                      viewBox="0 0 24 28"
                      fill="none"
                      aria-hidden="true"
                    >
                      <path
                        d="M12 2C12 2 3 12.6 3 18.2C3 23.1 7.03 27 12 27C16.97 27 21 23.1 21 18.2C21 12.6 12 2 12 2Z"
                        fill="#EA580C"
                      />
                    </svg>
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-teal-400/35 bg-teal-950/60 px-3.5 py-1.5 font-mono text-xs font-medium text-teal-200">
                    <ShieldCheck className="h-3.5 w-3.5 text-teal-400" />
                    ASP Approved
                  </span>
                  <span className="inline-flex items-center rounded-full border border-white/15 bg-[#121c1e]/90 px-3.5 py-1.5 font-mono text-xs text-stone-200">
                    Commitment 0x4f9a…e8c2
                  </span>
                  <span className="inline-flex items-center rounded-full border border-orange-400/30 bg-orange-950/40 px-3.5 py-1.5 font-mono text-xs text-orange-200">
                    PrivacyPoolRelay · 0 BNB claim
                  </span>
                  <p className="mt-1 max-w-[260px] text-xs leading-relaxed text-[#8fa3a0]">
                    Donor wallet, net worth, and link history vanish inside the
                    commitment tree.
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Desktop & Tablet Interactive Wipe Stage (>= sm) */}
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.985 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.7, delay: 0.08, ease: WATER_EASE }}
          className="mx-auto mt-10 hidden max-w-4xl sm:block"
        >
          <div
            ref={stageRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className="relative h-[300px] w-full touch-none select-none overflow-hidden rounded-2xl border border-white/12 shadow-[0_24px_80px_rgba(0,0,0,0.45)] sm:h-[320px]"
          >
            {/* Base Right Layer: Below the Well (Shielded dot-matrix proof chips) */}
            <div className="bg-dot-deep absolute inset-0 flex items-center justify-center p-5 sm:justify-end sm:p-10">
              <div className="pointer-events-none flex w-full max-w-[360px] flex-col items-end gap-3 text-right">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-teal-400/35 bg-teal-950/60 px-3.5 py-1.5 font-mono text-xs font-medium text-teal-200 shadow-[0_0_24px_rgba(45,212,191,0.16)]">
                  <ShieldCheck className="h-3.5 w-3.5 text-teal-400" />
                  ASP Approved
                </span>
                <span className="inline-flex items-center rounded-full border border-white/15 bg-[#121c1e]/90 px-3.5 py-1.5 font-mono text-xs text-stone-200">
                  Commitment 0x4f9a…e8c2
                </span>
                <span className="inline-flex items-center rounded-full border border-orange-400/30 bg-orange-950/40 px-3.5 py-1.5 font-mono text-xs text-orange-200">
                  PrivacyPoolRelay · 0 BNB claim
                </span>
                <p className="mt-2 max-w-[260px] text-xs leading-relaxed text-[#8fa3a0]">
                  Donor wallet, net worth, and link history vanish inside the
                  commitment tree.
                </p>
              </div>
            </div>

            {/* Clipped Left Layer: Above the Surface (Exposed Public BscScan) */}
            <div
              className="bg-grid-exposed absolute inset-0 flex items-center justify-start p-5 sm:p-10"
              style={{
                clipPath: `inset(0 ${100 - splitPct}% 0 0)`,
                transition: wipeTransition,
              }}
            >
              <div className="pointer-events-none w-full max-w-[380px] rounded-xl border border-white/10 bg-[#1a2023]/95 p-4 shadow-lg sm:p-5">
                <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-2.5">
                  <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-medium uppercase tracking-wider text-stone-400">
                    <Eye className="h-3.5 w-3.5 text-orange-400" />
                    Public BscScan Log
                  </span>
                  <span className="rounded-full bg-orange-500/15 px-2 py-0.5 font-mono text-[10px] font-semibold text-orange-300 ring-1 ring-inset ring-orange-400/30">
                    EXPOSED
                  </span>
                </div>

                <dl className="mt-3 space-y-2 font-mono text-xs tabular-nums">
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-stone-400">From</dt>
                    <dd className="text-stone-100">0x71C2…9A21</dd>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-stone-400">To</dt>
                    <dd className="text-stone-100">0x9846…3E18</dd>
                  </div>
                  <div className="flex items-center justify-between gap-3 border-t border-white/10 pt-2">
                    <dt className="text-stone-400">Value</dt>
                    <dd className="font-medium text-orange-300">$100.00 USDT</dd>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-stone-400">Balance</dt>
                    <dd className="text-orange-300">$42,810 visible</dd>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-stone-400">Tx Hash</dt>
                    <dd className="text-stone-300">0x6a4f…912b</dd>
                  </div>
                </dl>
              </div>
            </div>

            {/* Vertical Glowing Water-Lens Beam + Terracotta Droplet Thumb */}
            <div
              className="pointer-events-none absolute inset-y-0 z-20"
              style={{ left: `${splitPct}%`, transition: wipeTransition }}
            >
              <div className="h-full w-[2px] -translate-x-1/2 bg-gradient-to-b from-teal-300/20 via-[#2dd4bf] to-teal-300/20 shadow-[0_0_20px_rgba(45,212,191,0.9)]" />
              <div
                role="slider"
                tabIndex={0}
                aria-label="Drag to compare public BscScan view and StillWell shielded view"
                aria-valuemin={8}
                aria-valuemax={92}
                aria-valuenow={splitPct}
                onKeyDown={(e) => {
                  if (e.key === "ArrowLeft")
                    setSplitPct((v) => Math.max(8, v - 6));
                  if (e.key === "ArrowRight")
                    setSplitPct((v) => Math.min(92, v + 6));
                }}
                className={`pointer-events-auto absolute top-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 cursor-ew-resize items-center justify-center rounded-full border border-teal-300/60 bg-[#0d1314] shadow-[0_0_24px_rgba(45,212,191,0.45)] transition-transform duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-300 ${
                  isDragging ? "scale-110" : "hover:scale-105"
                }`}
              >
                <span
                  aria-hidden="true"
                  className="animate-ripple-slow pointer-events-none absolute -inset-2 rounded-full border border-teal-300/35"
                />
                {/* Warm terracotta droplet glyph matching StillWell logo */}
                <svg
                  width="18"
                  height="22"
                  viewBox="0 0 24 28"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M12 2C12 2 3 12.6 3 18.2C3 23.1 7.03 27 12 27C16.97 27 21 23.1 21 18.2C21 12.6 12 2 12 2Z"
                    fill="#EA580C"
                  />
                  <ellipse
                    cx="9"
                    cy="16.5"
                    rx="2"
                    ry="3.6"
                    transform="rotate(-18 9 16.5)"
                    fill="rgba(255,255,255,0.4)"
                  />
                </svg>
              </div>
            </div>
          </div>

          {/* Caption + quick jump controls */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs">
            <button
              type="button"
              onClick={() => setSplitPct(88)}
              className={`inline-flex items-center gap-1.5 font-mono transition-colors ${
                splitPct >= 75
                  ? "text-orange-300"
                  : "text-stone-400 hover:text-stone-200"
              }`}
            >
              <Eye className="h-3.5 w-3.5" />
              Exposed BscScan
            </button>

            <span className="hidden font-mono text-[11px] uppercase tracking-[0.18em] text-teal-400/75 sm:inline">
              Drag the droplet
            </span>

            <button
              type="button"
              onClick={() => setSplitPct(12)}
              className={`inline-flex items-center gap-1.5 font-mono transition-colors ${
                splitPct <= 25
                  ? "text-teal-300"
                  : "text-stone-400 hover:text-stone-200"
              }`}
            >
              <EyeOff className="h-3.5 w-3.5" />
              Inside StillWell
            </button>
          </div>
        </motion.div>

        {/* Hairline Ledger: Privacy Matrix & Honest Leakage Disclosure (no box soup) */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.65, ease: WATER_EASE }}
          className="mt-16 grid gap-12 border-t border-white/10 pt-12 lg:grid-cols-2 lg:gap-16"
        >
          <div>
            <div className="flex items-baseline justify-between border-b border-white/10 pb-3">
              <h3 className="text-base font-semibold text-[#f5f2ed]">
                Privacy matrix
              </h3>
              <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-stone-400">
                Visibility
              </span>
            </div>
            <ul className="divide-y divide-white/[0.08]">
              {PRIVACY_MATRIX.map((row) => (
                <li key={row.aspect} className="py-3.5">
                  <div className="flex flex-col items-start gap-1 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                    <span className="text-sm font-medium text-[#f5f2ed]">
                      {row.aspect}
                    </span>
                    <MatrixBadge status={row.status} label={row.label} />
                  </div>
                  <p className="mt-1 text-[13px] leading-relaxed text-[#9bb0ad]">
                    {row.detail}
                  </p>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <div className="flex items-baseline justify-between border-b border-white/10 pb-3">
              <h3 className="text-base font-semibold text-[#f5f2ed]">
                What could still leak
              </h3>
              <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-teal-400/80">
                Mitigated in UI
              </span>
            </div>
            <ul className="divide-y divide-white/[0.08]">
              {LEAKAGE_RISKS.map((item) => (
                <li key={item.vector} className="py-3.5">
                  <p className="text-sm font-medium text-[#f5f2ed]">
                    {item.vector}
                  </p>
                  <p className="mt-1 text-[13px] leading-relaxed text-[#9bb0ad]">
                    {item.risk}
                  </p>
                  <p className="mt-1 text-[13px] text-teal-300/90">
                    {item.mitigation}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
