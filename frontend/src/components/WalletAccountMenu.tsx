"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  useAccount,
  useChainId,
  useConnect,
  useDisconnect,
  useSwitchChain,
} from "wagmi";
import {
  AlertTriangle,
  ArrowRight,
  Check,
  ChevronDown,
  Copy,
  ExternalLink,
  LogOut,
  ShieldCheck,
  Wallet,
} from "lucide-react";
import { truncateAddress } from "@/lib/tokens";
import { TARGET_CHAIN_ID } from "@/lib/wagmi";

/** Deterministic warm/cool orb gradient generated from the wallet address */
function addressOrbGradient(address: string): string {
  const seed = parseInt(address.slice(2, 8) || "c2410c", 16);
  const palettes = [
    "linear-gradient(135deg, #c2410c 0%, #f59e0b 100%)",
    "linear-gradient(135deg, #0d9488 0%, #1c1917 100%)",
    "linear-gradient(135deg, #ea580c 0%, #0d9488 100%)",
    "linear-gradient(135deg, #1c1917 0%, #c2410c 100%)",
  ];
  return palettes[seed % palettes.length];
}

/**
 * Privy / Safe / Origin UI-inspired unified wallet account capsule & popover menu.
 * Replaces the clunky two-box `[0x2D0B...1833] [->]` layout in the header.
 */
export function WalletAccountMenu({ mobile = false }: { mobile?: boolean }) {
  const { address, isConnected } = useAccount();
  const { connect, connectors, isPending } = useConnect();
  const { disconnect } = useDisconnect();
  const chainId = useChainId();
  const { switchChain } = useSwitchChain();

  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const wrongChain = isConnected && chainId !== TARGET_CHAIN_ID;
  const orbBg = useMemo(
    () => addressOrbGradient(address ?? "0xc2410c"),
    [address],
  );

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const handleConnect = () => {
    const injected = connectors[0];
    if (injected) connect({ connector: injected });
  };

  const handleCopy = async () => {
    if (!address) return;
    try {
      await navigator.clipboard.writeText(address);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked
    }
  };

  if (!isConnected || !address) {
    return (
      <button
        type="button"
        onClick={handleConnect}
        disabled={isPending}
        className={`group inline-flex items-center justify-center gap-2.5 rounded-full border border-stone-950/15 bg-white/85 px-4 py-2 text-[13px] font-semibold tracking-[-0.01em] text-stone-950 shadow-[0_1px_2px_rgba(28,25,23,0.04),inset_0_1px_0_rgba(255,255,255,0.9)] backdrop-blur-sm transition-all duration-200 hover:border-stone-950/30 hover:bg-white hover:shadow-[0_4px_14px_rgba(28,25,23,0.07)] active:scale-[0.985] disabled:opacity-60 ${
          mobile ? "w-full py-2.5 text-sm" : ""
        }`}
      >
        <span className="relative flex h-2 w-2 shrink-0 items-center justify-center">
          <span
            className={`h-1.5 w-1.5 rounded-full transition-colors ${
              isPending
                ? "animate-pulse bg-amber-500"
                : "bg-[#c2410c] group-hover:bg-[#0d9488]"
            }`}
          />
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Wallet className="h-3.5 w-3.5 text-stone-500 transition-colors group-hover:text-stone-900" />
          {isPending ? "Connecting…" : "Connect wallet"}
        </span>
        <ArrowRight className="h-3.5 w-3.5 text-stone-400 transition-all duration-200 group-hover:translate-x-0.5 group-hover:text-stone-900" />
      </button>
    );
  }

  if (mobile) {
    return (
      <div className="space-y-2.5 rounded-xl bg-[#f7f6f4] p-3 ring-1 ring-inset ring-stone-950/[0.08]">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="h-6 w-6 shrink-0 rounded-full ring-1 ring-black/10"
              style={{ background: orbBg }}
            />
            <div>
              <p className="font-mono text-[13px] font-semibold text-stone-900 tabular-nums">
                {truncateAddress(address)}
              </p>
              <p className="text-xs text-stone-500">
                {wrongChain
                  ? `Wrong network (ID ${chainId})`
                  : "BNB Smart Chain · 56"}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1 rounded-md bg-white px-2.5 py-1 text-xs font-medium text-stone-700 ring-1 ring-stone-950/10"
          >
            {copied ? (
              <>
                <Check className="h-3 w-3 text-teal-600" />
                Copied
              </>
            ) : (
              <>
                <Copy className="h-3 w-3" />
                Copy
              </>
            )}
          </button>
        </div>

        <div className="flex gap-2">
          {wrongChain && (
            <button
              type="button"
              onClick={() => switchChain({ chainId: TARGET_CHAIN_ID })}
              className="flex-1 rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-semibold text-white"
            >
              Switch to BNB Chain
            </button>
          )}
          <button
            type="button"
            onClick={() => disconnect()}
            className="flex-1 rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-red-700 ring-1 ring-red-500/20"
          >
            Disconnect
          </button>
        </div>
      </div>
    );
  }

  return (
    <div ref={containerRef} className="relative">
      <div className="flex items-center gap-2">
        {wrongChain && (
          <button
            type="button"
            onClick={() => switchChain({ chainId: TARGET_CHAIN_ID })}
            className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-amber-900 ring-1 ring-inset ring-amber-500/35 shadow-2xs transition-colors hover:bg-amber-50"
          >
            <AlertTriangle className="h-3.5 w-3.5 text-amber-600" />
            Switch to BNB
          </button>
        )}

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-haspopup="menu"
          className="group inline-flex items-center gap-2.5 rounded-full border border-stone-950/15 bg-white/85 py-1.5 pl-2 pr-3 text-[13px] font-medium text-stone-900 shadow-[0_1px_2px_rgba(28,25,23,0.04),inset_0_1px_0_rgba(255,255,255,0.9)] backdrop-blur-sm transition-all duration-200 hover:border-stone-950/30 hover:bg-white hover:shadow-[0_4px_14px_rgba(28,25,23,0.07)] focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-700/40"
        >
          <span
            aria-hidden="true"
            className="relative h-5 w-5 shrink-0 rounded-full ring-1 ring-black/10"
            style={{ background: orbBg }}
          >
            <span
              className={`absolute -bottom-0.5 -right-0.5 h-2 w-2 rounded-full ring-[1.5px] ring-white ${
                wrongChain ? "bg-amber-500" : "bg-[#0d9488]"
              }`}
            />
          </span>

          <span className="font-mono text-[13px] font-medium tracking-tight text-stone-900 tabular-nums">
            {truncateAddress(address)}
          </span>

          <ChevronDown
            className={`h-3.5 w-3.5 text-stone-400 transition-transform duration-200 group-hover:text-stone-700 ${
              open ? "rotate-180 text-stone-800" : ""
            }`}
          />
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            initial={{ opacity: 0, y: 6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.98 }}
            transition={{ duration: 0.15, ease: "easeOut" }}
            className="absolute right-0 mt-2 w-72 origin-top-right overflow-hidden rounded-2xl bg-white p-2 ring-1 ring-stone-950/10 shadow-[0_12px_32px_rgba(28,25,23,0.12)]"
          >
            {/* Account Header Card */}
            <div className="rounded-xl bg-[#f7f6f4] p-3 ring-1 ring-inset ring-stone-950/[0.05]">
              <div className="flex items-center gap-2.5">
                <span
                  aria-hidden="true"
                  className="h-8 w-8 shrink-0 rounded-full ring-1 ring-black/10"
                  style={{ background: orbBg }}
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-mono text-[13px] font-semibold text-stone-900 tabular-nums">
                    {truncateAddress(address, 8, 6)}
                  </p>
                  <p className="mt-0.5 flex items-center gap-1.5 text-xs text-stone-600">
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        wrongChain ? "bg-amber-500" : "bg-teal-600"
                      }`}
                    />
                    {wrongChain
                      ? `Unsupported chain (${chainId})`
                      : "BNB Smart Chain (56)"}
                  </p>
                </div>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-white px-2.5 py-1.5 text-xs font-medium text-stone-800 ring-1 ring-stone-950/10 transition-colors hover:bg-stone-50"
                >
                  {copied ? (
                    <>
                      <Check className="h-3 w-3 text-teal-600" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3 text-stone-500" />
                      Copy address
                    </>
                  )}
                </button>
                <a
                  href={`https://bscscan.com/address/${address}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-white px-2.5 py-1.5 text-xs font-medium text-stone-800 ring-1 ring-stone-950/10 transition-colors hover:bg-stone-50"
                >
                  BscScan
                  <ExternalLink className="h-3 w-3 text-stone-500" />
                </a>
              </div>
            </div>

            {wrongChain && (
              <button
                type="button"
                onClick={() => {
                  switchChain({ chainId: TARGET_CHAIN_ID });
                  setOpen(false);
                }}
                className="mt-1.5 flex w-full items-center justify-center gap-1.5 rounded-xl bg-amber-500 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-amber-600"
              >
                <AlertTriangle className="h-3.5 w-3.5" />
                Switch to BNB Chain (56)
              </button>
            )}

            <div className="mt-1.5 space-y-0.5 border-t border-stone-100 pt-1.5">
              <Link
                href="/patron"
                onClick={() => setOpen(false)}
                className="flex items-center justify-between rounded-lg px-2.5 py-2 text-[13px] font-medium text-stone-700 transition-colors hover:bg-[#f7f6f4] hover:text-stone-950"
              >
                <span className="inline-flex items-center gap-2">
                  <ShieldCheck className="h-3.5 w-3.5 text-teal-700" />
                  My Shielded Well
                </span>
                <span className="font-mono text-[11px] text-stone-400">
                  Vault
                </span>
              </Link>
              <button
                type="button"
                onClick={() => {
                  disconnect();
                  setOpen(false);
                }}
                className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-[13px] font-medium text-red-700 transition-colors hover:bg-red-50"
              >
                <LogOut className="h-3.5 w-3.5" />
                Disconnect wallet
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
