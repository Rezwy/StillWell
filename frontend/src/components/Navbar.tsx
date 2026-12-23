"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { motion } from "motion/react";
import { Menu, X } from "lucide-react";
import { StillWellLogo } from "./StillWellLogo";
import { WalletAccountMenu } from "./WalletAccountMenu";

const NAV_LINKS = [
  { href: "/", label: "Explore" },
  { href: "/patron", label: "Patron Well" },
  { href: "/recipient", label: "Recipient Desk" },
];

export function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-stone-200/80 bg-[#faf9f7]/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-8">
          <Link
            href="/"
            className="rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-700/40"
          >
            <StillWellLogo />
          </Link>

          <nav
            className="hidden items-center gap-1 rounded-full bg-[#f7f6f4] p-1 ring-1 ring-inset ring-stone-950/[0.06] md:flex"
            aria-label="Main"
          >
            {NAV_LINKS.map((link) => {
              const active =
                link.href === "/"
                  ? pathname === "/" || pathname.startsWith("/campaign/")
                  : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`relative rounded-full px-3.5 py-1.5 text-sm font-semibold transition-colors ${
                    active
                      ? "text-stone-950"
                      : "text-stone-600 hover:text-stone-900"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="navbar-active-pill"
                      transition={{
                        type: "spring",
                        stiffness: 430,
                        damping: 34,
                      }}
                      className="absolute inset-0 rounded-full bg-white shadow-2xs ring-1 ring-stone-950/[0.08]"
                    />
                  )}
                  <span className="relative z-10">{link.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="hidden sm:block">
            <WalletAccountMenu />
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white text-stone-700 ring-1 ring-stone-950/10 shadow-2xs md:hidden"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-stone-200 bg-white px-4 py-3.5 md:hidden">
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
                  className={`rounded-lg px-3 py-2.5 text-[15px] font-medium ${
                    active
                      ? "bg-[#f7f6f4] font-semibold text-stone-950 ring-1 ring-inset ring-stone-950/[0.06]"
                      : "text-stone-600 hover:bg-stone-50"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <div className="mt-3 border-t border-stone-100 pt-3">
            <WalletAccountMenu mobile />
          </div>
        </div>
      )}
    </header>
  );
}
