"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { Menu, X } from "@/components/icons";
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
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-40 transition-colors duration-200 ${
        scrolled || mobileOpen
          ? "border-b border-stone-200/90 bg-[#faf9f7]/96 backdrop-blur-md shadow-[0_1px_2px_rgba(28,25,23,0.03)]"
          : "border-b border-transparent bg-[#faf9f7]/90 backdrop-blur-sm"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-7">
          <Link
            href="/"
            className="rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-700/40"
          >
            <StillWellLogo />
          </Link>

          <span
            aria-hidden="true"
            className="hidden h-4 w-px bg-stone-950/12 md:block"
          />

          <nav
            className="hidden items-center gap-6 md:flex"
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
                  className={`relative py-2 text-sm font-medium transition-colors ${
                    active
                      ? "text-stone-950"
                      : "text-stone-500 hover:text-stone-900"
                  }`}
                >
                  <span>{link.label}</span>
                  {active && (
                    <motion.span
                      layoutId="navbar-active-underline"
                      transition={{
                        type: "spring",
                        stiffness: 430,
                        damping: 34,
                      }}
                      className="absolute inset-x-0 bottom-0 h-[1.5px] rounded-full bg-[#c2410c]"
                    />
                  )}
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
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-stone-300 bg-white text-stone-700 transition-colors hover:bg-[#f7f6f4] md:hidden"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? (
              <X className="h-4 w-4" />
            ) : (
              <Menu className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-stone-200/80 bg-[#faf9f7]/95 px-4 py-3.5 backdrop-blur-md md:hidden">
          <nav className="flex flex-col gap-0.5">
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
                  className={`flex items-center justify-between rounded-lg px-3 py-2.5 text-[15px] transition-colors ${
                    active
                      ? "font-semibold text-stone-950"
                      : "font-medium text-stone-600 hover:bg-stone-950/[0.03] hover:text-stone-900"
                  }`}
                >
                  <span>{link.label}</span>
                  {active && (
                    <span className="h-1.5 w-1.5 rounded-full bg-[#c2410c]" />
                  )}
                </Link>
              );
            })}
          </nav>

          <div className="mt-3 border-t border-stone-200/70 pt-3">
            <WalletAccountMenu mobile />
          </div>
        </div>
      )}
    </header>
  );
}
