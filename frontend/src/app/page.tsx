"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Droplets, ArrowUpRight, Plus, ShieldCheck } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { HeroWater3D } from "@/components/HeroWater3D";
import { PrivacyComparison } from "@/components/PrivacyComparison";
import { HeroAnnouncementPill } from "@/components/ui/HeroAnnouncementPill";
import { SlidingTabs } from "@/components/ui/SlidingTabs";
import { useCampaigns } from "@/hooks/useCampaigns";
import type { CampaignCategory } from "@/lib/campaigns";
import { formatUsd } from "@/lib/tokens";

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
    <div className="flex min-h-screen flex-col bg-white">
      <Navbar />

      {/* Full-bleed Editorial Hero with Interactive 3D Sculptural Still-Well Canvas */}
      <section className="relative overflow-hidden border-b border-stone-200/70">
        <HeroWater3D />

        <div className="relative z-10 mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-20 lg:py-24">
          <div className="max-w-2xl">
            <HeroAnnouncementPill href="#privacy-architecture" />

            <h1 className="mt-6 text-4xl font-semibold tracking-[-0.02em] text-stone-950 sm:text-5xl lg:text-[54px] lg:leading-[1.06]">
              Fund public goods quietly. Keep your principal earning.
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-stone-600 sm:text-[17px]">
              StillWell lets patrons support open-source builders, researchers,
              and civic projects without exposing their primary wallet—while
              ASP screening guarantees recipients only receive clean funds.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a
                href="#campaigns"
                className="inline-flex items-center justify-center rounded-full bg-[#c2410c] px-5 py-2.5 text-sm font-semibold text-white shadow-[0_1px_2px_rgba(194,65,12,0.28),inset_0_1px_0_rgba(255,255,255,0.22)] transition-all hover:bg-[#9a3412] active:scale-[0.99] sm:text-[15px]"
              >
                Explore campaigns
              </a>
              <Link
                href="/patron"
                className="inline-flex items-center justify-center rounded-full bg-white/90 px-5 py-2.5 text-sm font-semibold text-stone-900 ring-1 ring-stone-950/12 shadow-[0_1px_2px_rgba(28,25,23,0.05)] backdrop-blur-xs transition-all hover:bg-[#f7f6f4] hover:ring-stone-950/20 sm:text-[15px]"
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
          </div>
        </div>
      </section>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-10 sm:px-6 sm:pt-14">
        {/* Interactive Public vs Shielded Comparison */}
        <div id="privacy-architecture" className="scroll-mt-24">
          <PrivacyComparison />
        </div>

        {/* Campaign Catalog */}
        <section id="campaigns" className="mt-16 scroll-mt-24">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight text-stone-900 sm:text-3xl">
                Active campaigns
              </h2>
              <p className="mt-1 text-sm text-stone-600 sm:text-base">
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

          <div className="mt-6 grid gap-5 md:grid-cols-2">
            {filteredCampaigns.map((campaign) => {
              const progressPct = campaign.targetUsd
                ? Math.min(
                    100,
                    Math.round((campaign.raisedUsd / campaign.targetUsd) * 100),
                  )
                : 0;

              return (
                <article
                  key={campaign.slug}
                  className="group flex flex-col justify-between rounded-2xl bg-white p-6 ring-1 ring-stone-950/[0.08] shadow-[0_1px_3px_rgba(28,25,23,0.04)] transition-all duration-200 hover:-translate-y-0.5 hover:ring-stone-950/15 hover:shadow-[0_10px_28px_rgba(28,25,23,0.06)]"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[13px] font-medium text-stone-500">
                        {campaign.category}
                      </span>
                      {campaign.aspVerified && (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-teal-800">
                          <ShieldCheck className="h-3.5 w-3.5 text-teal-600" />
                          ASP clean-funds
                        </span>
                      )}
                    </div>

                    <h3 className="mt-4 text-xl font-semibold tracking-tight text-stone-900">
                      {campaign.title}
                    </h3>
                    <p className="mt-1.5 text-[15px] leading-relaxed text-stone-600">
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
                      <span className="inline-flex items-center gap-1 font-mono text-xs font-medium text-teal-800 tabular-nums">
                        <Droplets className="h-3.5 w-3.5 text-teal-600" />
                        {formatUsd(campaign.yieldPrincipalUsd)} ppUSDT
                      </span>
                    </div>

                    {campaign.targetUsd && (
                      <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-stone-100">
                        <div
                          className="h-full rounded-full bg-[#c2410c] transition-all duration-500"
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
                </article>
              );
            })}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
