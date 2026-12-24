"use client";

import Link from "next/link";
import Image from "next/image";
import { useMemo, useState } from "react";
import { motion } from "motion/react";
import {
  Droplets,
  ArrowUpRight,
  ArrowUp,
  Plus,
  ShieldCheck,
} from "@/components/icons";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { HeroAnnouncementPill } from "@/components/ui/HeroAnnouncementPill";
import { SlidingTabs } from "@/components/ui/SlidingTabs";
import { HeroSlipCard } from "@/components/landing/HeroSlipCard";
import { WaterlineTransition } from "@/components/landing/WaterlineTransition";
import { SurfaceWipeDemo } from "@/components/landing/SurfaceWipeDemo";
import { WellWalkthrough } from "@/components/landing/WellWalkthrough";
import { useCampaigns } from "@/hooks/useCampaigns";
import type { CampaignCategory } from "@/lib/campaigns";
import { formatUsd } from "@/lib/tokens";
import stillwellMark from "../../public/brand/stillwell-mark.png";

const WATER_EASE = [0.22, 1, 0.36, 1] as const;

const CATEGORIES: Array<"All" | CampaignCategory> = [
  "All",
  "Open Source",
  "Security",
  "Research",
  "Public Goods",
];

export default function HomePage() {
  const { campaigns } = useCampaigns();
  const [selectedCategory, setSelectedCategory] = useState<
    "All" | CampaignCategory
  >("All");

  const filteredCampaigns = useMemo(() => {
    if (selectedCategory === "All") return campaigns;
    return campaigns.filter((c) => c.category === selectedCategory);
  }, [campaigns, selectedCategory]);

  return (
    <div id="top" className="flex min-h-screen flex-col bg-[#faf9f7]">
      <Navbar />

      {/* 1. ABOVE THE SURFACE — Warm Editorial Alabaster (#faf9f7) */}
      <section className="relative overflow-hidden bg-[#faf9f7]">
        {/* Very subtle concentric warm stone ambience behind hero */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-20 h-[520px] w-[520px] rounded-full bg-[radial-gradient(circle,rgba(194,65,12,0.07)_0%,rgba(120,113,108,0.05)_44%,rgba(250,249,247,0)_74%)]"
        />

        <div className="relative z-10 mx-auto max-w-6xl px-4 pt-12 pb-8 sm:px-6 sm:pt-18 sm:pb-12 lg:pt-22">
          <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
            {/* Left: Editorial Copy & CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, ease: WATER_EASE }}
              className="min-w-0 lg:col-span-7"
            >
              <div className="flex flex-wrap items-center gap-3">
                <HeroAnnouncementPill href="#below-the-surface" />
              </div>

              <p className="mt-7 font-mono text-[11px] font-medium uppercase tracking-[0.22em] text-stone-500">
                Above the Surface
              </p>

              <h1 className="mt-3 text-4xl font-semibold leading-[1.05] tracking-[-0.025em] text-stone-950 sm:text-5xl lg:text-[62px]">
                Fund public goods{" "}
                <span className="text-[#c2410c]">quietly.</span>
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-stone-600 sm:text-[18px]">
                Shielded patronage and no-loss private grants on BNB Chain. Keep
                your principal earning while ASP screening delivers clean funds
                to every recipient.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <a
                  href="#campaigns"
                  className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-[#c2410c] px-6 py-2.5 text-sm font-semibold text-white shadow-[0_1px_2px_rgba(194,65,12,0.28),inset_0_1px_0_rgba(255,255,255,0.22)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#9a3412] hover:shadow-[0_8px_20px_rgba(194,65,12,0.22)] active:translate-y-0 active:scale-[0.985] sm:text-[15px]"
                >
                  Explore campaigns
                </a>
                <Link
                  href="/patron"
                  className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-stone-900 ring-1 ring-stone-950/12 shadow-[0_1px_2px_rgba(28,25,23,0.05)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#f7f6f4] hover:ring-stone-950/20 active:translate-y-0 sm:text-[15px]"
                >
                  Open Shielded Well
                </Link>
                <Link
                  href="/recipient"
                  className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-medium text-stone-600 transition-colors hover:text-stone-950 sm:text-[15px]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Create campaign
                </Link>
              </div>
            </motion.div>

            {/* Right: Interactive Floating Surface Slip Card */}
            <div className="min-w-0 lg:col-span-5">
              <HeroSlipCard />
            </div>
          </div>
        </div>
      </section>

      {/* 2. THE WATERLINE — Transition into the Calm Deep Well */}
      <WaterlineTransition direction="dive" />

      {/* 3. BELOW THE SURFACE — Deep Warm Espresso-Obsidian (#12100e) */}
      <section className="relative overflow-hidden bg-[#12100e] text-[#f5f2ed]">
        <SurfaceWipeDemo />
        <WellWalkthrough />
      </section>

      {/* 4. RETURN TO THE SURFACE */}
      <WaterlineTransition direction="surface" />

      {/* 5. ACTIVE CAMPAIGNS — Clean Editorial Ledger */}
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-12 pb-6 sm:px-6 sm:pt-16">
        <section id="campaigns" className="scroll-mt-24">
          <div className="flex flex-col gap-5 border-b border-stone-200/90 pb-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="font-mono text-[11px] font-medium uppercase tracking-[0.22em] text-stone-500">
                Open Ledger
              </p>
              <h2 className="mt-2.5 text-3xl font-semibold tracking-[-0.02em] text-stone-950 sm:text-4xl">
                Active <span className="text-[#c2410c]">campaigns.</span>
              </h2>
              <p className="mt-2 max-w-lg text-sm text-stone-600 sm:text-[16px]">
                Support with a direct shielded gift or park USDT in ppUSDT to
                route Aave-backed yield.
              </p>
            </div>

            <div className="min-w-0">
              <SlidingTabs
                layoutId="campaign-category-filter"
                variant="dark"
                wrap
                value={selectedCategory}
                onChange={setSelectedCategory}
                options={CATEGORIES.map((category) => ({
                  value: category,
                  label: category,
                }))}
              />
            </div>
          </div>

          <div className="mt-8 grid gap-5 md:grid-cols-2">
            {filteredCampaigns.map((campaign, idx) => {
              const progressPct = campaign.targetUsd
                ? Math.min(
                    100,
                    Math.round((campaign.raisedUsd / campaign.targetUsd) * 100),
                  )
                : 0;

              return (
                <motion.article
                  key={campaign.slug}
                  layout
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{
                    duration: 0.55,
                    delay: Math.min(idx * 0.06, 0.24),
                    ease: WATER_EASE,
                  }}
                  className="group flex flex-col justify-between rounded-2xl border border-stone-200/90 bg-white p-6 transition-all duration-300 ease-out hover:-translate-y-1 hover:border-stone-300 hover:shadow-[0_16px_38px_rgba(28,25,23,0.08)]"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-stone-500">
                        {campaign.category}
                      </span>
                      {campaign.aspVerified && (
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-stone-600">
                          <ShieldCheck className="h-3.5 w-3.5 text-[#6b9980]" />
                          ASP clean-funds
                        </span>
                      )}
                    </div>

                    <h3 className="mt-4 text-xl font-semibold tracking-tight text-stone-950">
                      {campaign.title}
                    </h3>
                    <p className="mt-2 text-[15px] leading-relaxed text-stone-600">
                      {campaign.summary}
                    </p>
                  </div>

                  <div className="mt-6 border-t border-stone-100 pt-4">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1.5 text-[13px]">
                      <div>
                        <span className="font-mono text-base font-semibold text-stone-900 tabular-nums">
                          {formatUsd(campaign.raisedUsd)}
                        </span>
                        {campaign.targetUsd && (
                          <span className="ml-1 text-stone-500">
                            of {formatUsd(campaign.targetUsd)} direct
                          </span>
                        )}
                      </div>
                      <span className="inline-flex items-center gap-1 font-mono text-xs font-medium text-stone-700 tabular-nums">
                        <Droplets className="h-3.5 w-3.5 text-[#c2410c]" />
                        {formatUsd(campaign.yieldPrincipalUsd)} ppUSDT
                      </span>
                    </div>

                    {campaign.targetUsd && (
                      <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-stone-100">
                        <motion.div
                          initial={{ scaleX: 0 }}
                          whileInView={{ scaleX: 1 }}
                          viewport={{ once: true, amount: 0.4 }}
                          transition={{
                            duration: 0.85,
                            delay: 0.12,
                            ease: WATER_EASE,
                          }}
                          className="h-full origin-left rounded-full bg-[#c2410c]"
                          style={{ width: `${progressPct}%` }}
                        />
                      </div>
                    )}

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[13px] font-medium text-stone-500">
                        {campaign.recipientLabel}
                      </span>
                      <Link
                        href={`/campaign/${campaign.slug}`}
                        className="inline-flex items-center gap-1 text-[15px] font-semibold text-[#c2410c] transition-colors group-hover:text-[#9a3412]"
                      >
                        Support privately
                        <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </Link>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        </section>

        {/* 6. SIGNATURE MONOGRAM SIGN-OFF (scouter.trade-inspired oversized footer emblem) */}
        <section
          aria-label="StillWell brand sign-off"
          className="mt-16 flex flex-col items-center border-t border-stone-200/80 pt-14 text-center sm:mt-20 sm:pt-16"
        >
          <a
            href="#top"
            className="group inline-flex flex-col items-center gap-3 focus:outline-none"
          >
            <span className="relative flex items-center justify-center">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute h-24 w-24 rounded-full bg-[radial-gradient(circle,rgba(194,65,12,0.12)_0%,rgba(120,113,108,0.08)_50%,transparent_72%)] transition-transform duration-500 group-hover:scale-125"
              />
              <Image
                src={stillwellMark}
                alt="StillWell emblem"
                width={64}
                height={64}
                className="relative h-14 w-14 opacity-30 grayscale transition-all duration-300 group-hover:opacity-85 group-hover:grayscale-0 sm:h-16 sm:w-16"
              />
            </span>
            <span className="font-display text-2xl font-medium tracking-tight text-stone-300 transition-colors group-hover:text-stone-700 sm:text-3xl">
              StillWell
            </span>
            <span className="inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-[0.18em] text-stone-400 transition-colors group-hover:text-[#c2410c]">
              <ArrowUp className="h-3 w-3" />
              Return to the surface
            </span>
          </a>
        </section>
      </main>

      <Footer />
    </div>
  );
}
