"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ShieldCheck, Droplets, ArrowUpRight } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { PrivacyComparison } from "@/components/PrivacyComparison";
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

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 sm:px-6">
        {/* Editorial Hero with calm concentric "still well" water ripple */}
        <section className="relative overflow-hidden py-16 sm:py-20">
          <svg
            aria-hidden="true"
            viewBox="0 0 600 400"
            fill="none"
            className="pointer-events-none absolute -right-24 -top-12 hidden h-[440px] w-[620px] opacity-70 lg:block"
          >
            <circle
              cx="360"
              cy="195"
              r="76"
              stroke="#E7E5E4"
              strokeWidth="1.2"
              className="animate-ripple-slow"
            />
            <circle
              cx="360"
              cy="195"
              r="128"
              stroke="#E7E5E4"
              strokeWidth="1"
              className="animate-ripple-slower"
            />
            <circle
              cx="360"
              cy="195"
              r="182"
              stroke="#F5F5F4"
              strokeWidth="1"
            />
            <circle
              cx="360"
              cy="195"
              r="236"
              stroke="#F5F5F4"
              strokeWidth="1"
            />
            {/* Quiet warm terracotta droplet anchor echoing the StillWell logo */}
            <path
              d="M360 176C360 176 347 191.5 347 200.5C347 207.7 352.8 213.5 360 213.5C367.2 213.5 373 207.7 373 200.5C373 191.5 360 176 360 176Z"
              fill="#C2410C"
              fillOpacity="0.14"
              stroke="#C2410C"
              strokeOpacity="0.35"
              strokeWidth="1.2"
            />
          </svg>

          <div className="relative z-10 max-w-2xl">
            <p className="inline-flex items-center gap-1.5 rounded-full border border-teal-200 bg-teal-50 px-3 py-1 text-xs font-medium text-teal-800">
              <ShieldCheck className="h-3.5 w-3.5" />
              Privacy Pools v2 on BNB Chain
            </p>

            <h1 className="mt-5 text-4xl font-bold tracking-tight text-stone-900 sm:text-5xl">
              Fund public goods quietly. Keep your principal earning.
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-stone-600">
              StillWell lets patrons support open-source builders, researchers,
              and civic projects without exposing their primary wallet—while
              ASP screening guarantees recipients only receive clean funds.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a
                href="#campaigns"
                className="rounded-md bg-[#c2410c] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#9a3412]"
              >
                Explore campaigns
              </a>
              <Link
                href="/patron"
                className="rounded-md border border-stone-300 bg-white px-4 py-2.5 text-sm font-medium text-stone-800 transition-colors hover:bg-[#f7f6f4]"
              >
                Open Shielded Well
              </Link>
              <Link
                href="/recipient"
                className="px-2 py-2 text-sm font-medium text-stone-600 hover:text-stone-900"
              >
                Create campaign
              </Link>
            </div>
          </div>
        </section>

        {/* Interactive Public vs Shielded Comparison */}
        <PrivacyComparison />

        {/* Campaign Catalog */}
        <section id="campaigns" className="mt-16">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight text-stone-900">
                Active campaigns
              </h2>
              <p className="mt-1 text-sm text-stone-600">
                Support with a direct shielded gift or park USDT in ppUSDT to
                route Aave-backed yield.
              </p>
            </div>

            <div className="overflow-x-auto pb-1">
              <SlidingTabs
                layoutId="campaign-category-filter"
                variant="dark"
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
                  className="flex flex-col justify-between rounded-xl border border-stone-200 bg-white p-6 transition-colors hover:border-stone-300"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded bg-[#f7f6f4] px-2 py-0.5 text-xs font-medium text-stone-700">
                        {campaign.category}
                      </span>
                      {campaign.aspVerified && (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-teal-700">
                          <ShieldCheck className="h-3.5 w-3.5" />
                          ASP clean-funds
                        </span>
                      )}
                    </div>

                    <h3 className="mt-3.5 text-lg font-semibold text-stone-900">
                      {campaign.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-stone-600">
                      {campaign.summary}
                    </p>
                  </div>

                  <div className="mt-6 border-t border-stone-100 pt-4">
                    <div className="flex items-baseline justify-between gap-4 text-xs">
                      <div>
                        <span className="font-mono text-sm font-semibold text-stone-900 tabular-nums">
                          {formatUsd(campaign.raisedUsd)}
                        </span>
                        {campaign.targetUsd && (
                          <span className="ml-1 text-stone-500">
                            of {formatUsd(campaign.targetUsd)} direct
                          </span>
                        )}
                      </div>
                      <span className="inline-flex items-center gap-1 font-mono text-teal-800 tabular-nums">
                        <Droplets className="h-3.5 w-3.5" />
                        {formatUsd(campaign.yieldPrincipalUsd)} ppUSDT
                      </span>
                    </div>

                    {campaign.targetUsd && (
                      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-stone-100">
                        <div
                          className="h-full bg-[#c2410c]"
                          style={{ width: `${progressPct}%` }}
                        />
                      </div>
                    )}

                    <div className="mt-4 flex items-center justify-between">
                      <span className="text-xs text-stone-500">
                        {campaign.recipientLabel}
                      </span>
                      <Link
                        href={`/campaign/${campaign.slug}`}
                        className="inline-flex items-center gap-1 text-sm font-medium text-[#c2410c] hover:text-[#9a3412]"
                      >
                        Support privately
                        <ArrowUpRight className="h-4 w-4" />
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
