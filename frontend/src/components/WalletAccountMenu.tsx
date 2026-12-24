"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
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
} from "@/components/icons";
import { truncateAddress } from "@/lib/tokens";
import { TARGET_CHAIN_ID } from "@/lib/wagmi";

const WATER_EASE = [0.22, 1, 0.36, 1] as const;

function getChainMeta(chainId: number): {
  name: string;
  shortLabel: string;
  kind: "bnb" | "eth" | "unknown";
} {
  if (chainId === 56) {
    return {
      name: "BNB Smart Chain (56)",
      shortLabel: "BNB Smart Chain · 56",
      kind: "bnb",
    };
  }
  if (chainId === 97) {
    return {
      name: "BNB Testnet (97)",
      shortLabel: "BNB Testnet · 97",
      kind: "bnb",
    };
  }
  if (chainId === 1) {
    return {
      name: "Ethereum Mainnet (1)",
      shortLabel: "Ethereum · 1",
      kind: "eth",
    };
  }
  if (chainId === 11155111) {
    return {
      name: "Sepolia Testnet (11155111)",
      shortLabel: "Sepolia · 11155111",
      kind: "eth",
    };
  }
  return {
    name: `Unsupported chain (${chainId})`,
    shortLabel: `Wrong network (ID ${chainId})`,
    kind: "unknown",
  };
}

/** Crisp blockchain icon badge so connected wallet always displays its active chain logo */
function ChainIcon({
  chainId,
  size = 20,
  className = "",
}: {
  chainId: number;
  size?: number;
  className?: string;
}) {
  const { kind } = getChainMeta(chainId);

  if (kind === "bnb") {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 32 32"
        aria-hidden="true"
        className={`shrink-0 rounded-full ring-1 ring-black/10 ${className}`}
      >
        <circle
          cx="16"
          cy="16"
          r="16"
          fill={chainId === 97 ? "#FCD535" : "#F0B90B"}
        />
        <path
          fill="#181A20"
          d="M12.116 14.404L16 10.52l3.886 3.886 2.26-2.26L16 6l-6.144 6.144 2.26 2.26zM6 16l2.26-2.26L10.52 16l-2.26 2.26L6 16zm6.116 1.596L16 21.48l3.886-3.886 2.26 2.259L16 26l-6.144-6.144-.003-.003 2.263-2.257zM21.48 16l2.26-2.26L26 16l-2.26 2.26L21.48 16zm-3.188-.002h.002L16 13.706 14.294 15.4l-.196.196-.403.403-.004.003.004.004L16 18.293l2.295-2.293-.003-.002z"
        />
      </svg>
    );
  }

  if (kind === "eth") {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 32 32"
        aria-hidden="true"
        className={`shrink-0 rounded-full ring-1 ring-black/10 ${className}`}
      >
        <circle cx="16" cy="16" r="16" fill="#627EEA" />
        <path fill="#FFFFFF" fillOpacity="0.65" d="M16.498 6v7.392l6.247 2.792z" />
        <path fill="#FFFFFF" d="M16.498 6L10.25 16.184l6.248-2.792z" />
        <path
          fill="#FFFFFF"
          fillOpacity="0.65"
          d="M16.498 20.974v5.022l6.25-8.65z"
        />
        <path fill="#FFFFFF" d="M16.498 25.996v-5.023L10.25 17.346z" />
        <path
          fill="#FFFFFF"
          fillOpacity="0.25"
          d="M16.498 19.811l6.247-3.627-6.247-2.79z"
        />
        <path
          fill="#FFFFFF"
          fillOpacity="0.65"
          d="M10.25 16.184l6.248 3.627v-6.418z"
        />
      </svg>
    );
  }

  return (
    <span
      aria-hidden="true"
      style={{ width: size, height: size }}
      className={`inline-flex shrink-0 items-center justify-center rounded-full bg-amber-100 text-amber-700 ring-1 ring-amber-500/35 ${className}`}
    >
      <AlertTriangle style={{ width: Math.max(10, size * 0.56), height: Math.max(10, size * 0.56) }} />
    </span>
  );
}

/**
 * Privy / Safe / Origin UI-inspired unified wallet account capsule & popover menu.
 * Displays the active blockchain logo badge directly on the account avatar and network row.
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
  const chainMeta = getChainMeta(chainId);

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
                : "bg-[#c2410c] group-hover:bg-[#6b9980]"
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
            <span className="relative inline-flex shrink-0">
              <ChainIcon chainId={chainId} size={28} />
              <span
                className={`absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full ring-2 ring-[#f7f6f4] ${
                  wrongChain ? "bg-amber-500" : "bg-[#6b9980]"
                }`}
              />
            </span>
            <div>
              <p className="font-mono text-[13px] font-semibold text-stone-900 tabular-nums">
                {truncateAddress(address)}
              </p>
              <p className="text-xs text-stone-500">
                {chainMeta.shortLabel}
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
                <Check className="h-3 w-3 text-[#6b9980]" />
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
          <span className="relative inline-flex shrink-0">
            <ChainIcon chainId={chainId} size={22} />
            <span
              className={`absolute -bottom-0.5 -right-0.5 h-2 w-2 rounded-full ring-[1.5px] ring-white ${
                wrongChain ? "bg-amber-500" : "bg-[#6b9980]"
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
            initial={{ opacity: 0, y: 8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 5, scale: 0.97 }}
            transition={{ duration: 0.22, ease: WATER_EASE }}
            className="absolute right-0 mt-2 w-72 origin-top-right overflow-hidden rounded-2xl bg-white p-2 ring-1 ring-stone-950/10 shadow-[0_12px_32px_rgba(28,25,23,0.12)]"
          >
            {/* Account Header Card */}
            <div className="rounded-xl bg-[#f7f6f4] p-3 ring-1 ring-inset ring-stone-950/[0.05]">
              <div className="flex items-center gap-2.5">
                <span className="relative inline-flex shrink-0">
                  <ChainIcon chainId={chainId} size={34} />
                  <span
                    className={`absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full ring-2 ring-[#f7f6f4] ${
                      wrongChain ? "bg-amber-500" : "bg-[#6b9980]"
                    }`}
                  />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-mono text-[13px] font-semibold text-stone-900 tabular-nums">
                    {truncateAddress(address, 8, 6)}
                  </p>
                  <p className="mt-0.5 flex items-center gap-1.5 text-xs text-stone-600">
                    <ChainIcon chainId={chainId} size={13} className="ring-0" />
                    <span>{chainMeta.name}</span>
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
                      <Check className="h-3 w-3 text-[#6b9980]" />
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
                  <ShieldCheck className="h-3.5 w-3.5 text-[#6b9980]" />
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
