"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useAccount, useConnect, useDisconnect, useChainId, useSwitchChain } from "wagmi";
import { Menu, X, Wallet, LogOut, AlertTriangle } from "lucide-react";
import { StillWellLogo } from "./StillWellLogo";
import { truncateAddress } from "@/lib/tokens";
import { TARGET_CHAIN_ID } from "@/lib/wagmi";

const NAV_LINKS = [
  { href: "/", label: "Explore" },
  { href: "/patron", label: "Patron Well" },
  { href: "/recipient", label: "Recipient Desk" },
];

export function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { address, isConnected } = useAccount();
  const { connect, connectors, isPending } = useConnect();
  const { disconnect } = useDisconnect();
  const chainId = useChainId();
  const { switchChain } = useSwitchChain();

  const wrongChain = isConnected && chainId !== TARGET_CHAIN_ID;

  const handleConnect = () => {
    const injected = connectors[0];
    if (injected) {
      connect({ connector: injected });
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-stone-200 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-8">
          <Link
            href="/"
            className="focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-700/40 rounded-md"
          >
            <StillWellLogo />
          </Link>

          <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
            {NAV_LINKS.map((link) => {
              const active =
                link.href === "/"
                  ? pathname === "/" || pathname.startsWith("/campaign/")
                  : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                    active
                      ? "bg-stone-100 text-stone-900"
                      : "text-stone-600 hover:bg-stone-50 hover:text-stone-900"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-2.5">
          {wrongChain && (
            <button
              type="button"
              onClick={() => switchChain({ chainId: TARGET_CHAIN_ID })}
              className="hidden items-center gap-1.5 rounded-md border border-amber-300 bg-amber-50 px-2.5 py-1.5 text-xs font-medium text-amber-900 transition-colors hover:bg-amber-100 sm:inline-flex"
            >
              <AlertTriangle className="h-3.5 w-3.5" />
              Switch to BNB Chain
            </button>
          )}

          {isConnected && address ? (
            <div className="hidden items-center gap-2 sm:flex">
              <span className="rounded-md border border-stone-200 bg-[#f7f6f4] px-3 py-1.5 font-mono text-xs font-medium text-stone-800 tabular-nums">
                {truncateAddress(address)}
              </span>
              <button
                type="button"
                onClick={() => disconnect()}
                title="Disconnect wallet"
                className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-stone-200 text-stone-500 transition-colors hover:bg-stone-50 hover:text-stone-900"
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleConnect}
              disabled={isPending}
              className="hidden items-center gap-2 rounded-md bg-[#1c1917] px-3.5 py-1.5 text-sm font-medium text-white transition-colors hover:bg-stone-800 disabled:opacity-60 sm:inline-flex"
            >
              <Wallet className="h-3.5 w-3.5" />
              {isPending ? "Connecting…" : "Connect wallet"}
            </button>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-stone-200 text-stone-700 md:hidden"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-stone-200 bg-white px-4 py-3 md:hidden">
          <nav className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => {
              const active =
                link.href === "/"
                  ? pathname === "/" || pathname.startsWith("/campaign/")
                  : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={`rounded-md px-3 py-2 text-sm font-medium ${
                    active
                      ? "bg-stone-100 text-stone-900"
                      : "text-stone-600 hover:bg-stone-50"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <div className="mt-3 border-t border-stone-100 pt-3">
            {isConnected && address ? (
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs text-stone-700 tabular-nums">
                  {truncateAddress(address)}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    disconnect();
                    setMobileOpen(false);
                  }}
                  className="rounded-md border border-stone-200 px-3 py-1.5 text-xs font-medium text-stone-700"
                >
                  Disconnect
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  handleConnect();
                  setMobileOpen(false);
                }}
                className="flex w-full items-center justify-center gap-2 rounded-md bg-[#1c1917] px-3.5 py-2 text-sm font-medium text-white"
              >
                <Wallet className="h-3.5 w-3.5" />
                Connect wallet
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
