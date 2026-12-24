"use client";

import Link from "next/link";
import { use, useMemo, useState } from "react";
import {
  ArrowLeft,
  Droplets,
} from "@/components/icons";
import { useAccount } from "wagmi";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ZkProofStepper } from "@/components/ZkProofStepper";
import { SlidingTabs } from "@/components/ui/SlidingTabs";
import { NumberTicker } from "@/components/ui/NumberTicker";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Callout } from "@/components/ui/Callout";
import { useCampaigns } from "@/hooks/useCampaigns";
import { usePoolSession } from "@/hooks/usePoolSession";
import {
  STANDARD_PRIVACY_TIERS,
  SUPPORTED_TOKEN_LIST,
  formatUsd,
  isStandardPrivacyTier,
  truncateAddress,
  type SupportedTokenSymbol,
} from "@/lib/tokens";

const ESTIMATED_AAVE_APY = 0.052; // 5.2% illustrative Aave BNB USDT yield

export default function CampaignDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);
  const { getCampaignBySlug, recordPatronage, hydrated } = useCampaigns();
  const { isConnected } = useAccount();
  const pool = usePoolSession();

  const campaign = getCampaignBySlug(slug);

  const [tab, setTab] = useState<"direct" | "yield">("direct");
  const [token, setToken] = useState<SupportedTokenSymbol>("USDT");
  const [selectedTier, setSelectedTier] = useState<number>(25);
  const [customAmount, setCustomAmount] = useState<string>("");
  const [yieldPrincipal, setYieldPrincipal] = useState<string>("500");
  const [yieldHorizonDays, setYieldHorizonDays] = useState<30 | 90 | 365>(90);
  const [actionNotice, setActionNotice] = useState<string | null>(null);

  const effectiveAmount = useMemo(() => {
    const parsedCustom = Number(customAmount);
    if (customAmount.trim() && Number.isFinite(parsedCustom) && parsedCustom > 0) {
      return parsedCustom;
    }
    return selectedTier;
  }, [customAmount, selectedTier]);

  const isCustomRisk =
    customAmount.trim().length > 0 && !isStandardPrivacyTier(effectiveAmount);

  const principalNumber = Math.max(0, Number(yieldPrincipal) || 0);
  const projectedYield = useMemo(() => {
    return (
      principalNumber *
      ESTIMATED_AAVE_APY *
      (yieldHorizonDays / 365)
    ).toFixed(2);
  }, [principalNumber, yieldHorizonDays]);

  if (!campaign) {
    return (
      <div className="flex min-h-screen flex-col bg-[#faf9f7]">
        <Navbar />
        <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col items-start justify-center px-4 py-20 sm:px-6">
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.22em] text-stone-500">
            Campaign Lookup
          </p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-stone-950">
            {hydrated ? "Campaign not found" : "Loading campaign…"}
          </h1>
          <p className="mt-2 text-[15px] text-stone-600">
            Return to Explore to pick an active public-goods campaign.
          </p>
          <Link
            href="/"
            className="mt-6 inline-flex items-center gap-1.5 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-stone-900 ring-1 ring-stone-950/12 shadow-2xs transition-colors hover:bg-stone-50"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Explore
          </Link>
        </main>
        <Footer />
      </div>
    );
  }

  const handleDirectGift = async () => {
    setActionNotice(null);

    if (!isConnected) {
      setActionNotice(
        "Connect your wallet in the top bar first to sign Privacy Pools v2 proofs.",
      );
      return;
    }

    if (!pool.readiness.ready) {
      setActionNotice(
        `SDK endpoints not yet configured in .env.local (${pool.readiness.missing.join(", ")}). Configure live endpoints to submit on BNB Chain.`,
      );
      return;
    }

    try {
      if (!pool.initialized) {
        await pool.initSession();
      }
      if (token !== "USDT") {
        const receipt = await pool.swapAndDeposit({
          inputToken: token,
          depositToken: "USDT",
          depositAmount: String(effectiveAmount),
        });
        recordPatronage({
          campaignSlug: campaign.slug,
          campaignTitle: campaign.title,
          mode: "swap",
          tokenSymbol: token,
          amountDisplay: `${effectiveAmount} USDT (via ${token})`,
          amountUsdEstimate: effectiveAmount,
          txHash: receipt.txHash,
          status: "pending_asp",
        });
      } else {
        const receipt = await pool.deposit("USDT", String(effectiveAmount));
        recordPatronage({
          campaignSlug: campaign.slug,
          campaignTitle: campaign.title,
          mode: "direct",
          tokenSymbol: "USDT",
          amountDisplay: `${effectiveAmount} USDT`,
          amountUsdEstimate: effectiveAmount,
          txHash: receipt.txHash,
          status: "pending_asp",
        });
      }
    } catch (err) {
      setActionNotice(err instanceof Error ? err.message : String(err));
    }
  };

  const handleYieldPledge = async () => {
    setActionNotice(null);

    if (!isConnected) {
      setActionNotice(
        "Connect your wallet first to stake USDT into shielded ppUSDT shares.",
      );
      return;
    }

    if (!pool.readiness.ready) {
      setActionNotice(
        `SDK endpoints not yet configured in .env.local (${pool.readiness.missing.join(", ")}). Live ppUSDT staking requires a relayer advertising yield[].`,
      );
      return;
    }

    try {
      if (!pool.initialized) {
        await pool.initSession();
      }
      await pool.depositYieldPpUsdt(String(principalNumber));
      recordPatronage({
        campaignSlug: campaign.slug,
        campaignTitle: campaign.title,
        mode: "yield",
        tokenSymbol: "USDT",
        amountDisplay: `${principalNumber} ppUSDT principal`,
        amountUsdEstimate: principalNumber,
        status: "pending_asp",
      });
    } catch (err) {
      setActionNotice(err instanceof Error ? err.message : String(err));
    }
  };

  const progressPct = campaign.targetUsd
    ? Math.min(100, Math.round((campaign.raisedUsd / campaign.targetUsd) * 100))
    : 0;

  return (
    <div className="flex min-h-screen flex-col bg-[#faf9f7]">
      <Navbar />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-8 pb-2 sm:px-6 sm:py-12">
        <Link
          href="/#campaigns"
          className="inline-flex items-center gap-1.5 font-mono text-xs font-medium uppercase tracking-[0.14em] text-stone-500 transition-colors hover:text-stone-950"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          All campaigns
        </Link>

        <div className="mt-7 grid gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left: Story & Campaign Metrics */}
          <div className="min-w-0 lg:col-span-7">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge tone="neutral">{campaign.category}</StatusBadge>
              <StatusBadge tone="verified" dot pulse>
                ASP clean-funds enabled
              </StatusBadge>
              {campaign.isDemo && (
                <StatusBadge tone="brand">Sample listing</StatusBadge>
              )}
            </div>

            <h1 className="mt-5 text-3xl font-semibold leading-[1.08] tracking-[-0.02em] text-stone-950 sm:text-4xl lg:text-[42px]">
              {campaign.title}
            </h1>

            <p className="mt-4 text-base leading-relaxed text-stone-600 sm:text-[17px]">
              {campaign.description}
            </p>

            {/* Hairline Editorial Metrics Strip */}
            <div className="mt-8 grid gap-6 border-y border-stone-200/90 py-6 sm:grid-cols-3">
              <div>
                <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-stone-500">
                  Direct gifts
                </p>
                <p className="mt-1.5 font-mono text-2xl font-semibold text-stone-950 tabular-nums">
                  {formatUsd(campaign.raisedUsd)}
                </p>
                {campaign.targetUsd && (
                  <p className="mt-0.5 text-[13px] text-stone-500 tabular-nums">
                    {progressPct}% of {formatUsd(campaign.targetUsd)}
                  </p>
                )}
              </div>
              <div>
                <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-stone-500">
                  ppUSDT principal
                </p>
                <p className="mt-1.5 font-mono text-2xl font-semibold text-stone-900 tabular-nums">
                  {formatUsd(campaign.yieldPrincipalUsd)}
                </p>
                <p className="mt-0.5 text-[13px] text-stone-500">
                  Owned by patrons
                </p>
              </div>
              <div>
                <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-stone-500">
                  Recipient
                </p>
                <p className="mt-1.5 text-[15px] font-semibold text-stone-950">
                  {campaign.recipientLabel}
                </p>
                <p className="mt-0.5 font-mono text-[13px] text-stone-500 tabular-nums">
                  {truncateAddress(campaign.recipientAddress)}
                </p>
              </div>
            </div>

            {campaign.targetUsd && (
              <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-stone-200/70">
                <div
                  className="h-full rounded-full bg-[#c2410c] transition-all duration-500"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            )}

            {/* Deep-Well Protection Callout (Option 2 warm obsidian-espresso) */}
            <div className="bg-dot-deep mt-8 overflow-hidden rounded-2xl border border-white/10 p-6 text-[#f5f2ed] shadow-[0_18px_48px_rgba(18,16,14,0.22)]">
              <p className="font-mono text-[11px] font-medium uppercase tracking-[0.2em] text-[#b8a898]">
                Below the Surface
              </p>
              <h2 className="mt-2 font-display text-xl font-medium tracking-tight text-[#f5f2ed]">
                How this campaign protects both sides
              </h2>
              <ul className="mt-4 divide-y divide-white/[0.08] text-[14px] leading-relaxed text-[#b4a99d]">
                <li className="py-3 first:pt-0">
                  Patrons fund using standard denominations ($10, $25, $50, $100,
                  $250) so deposit amounts meet BNB Chain minimums and do not
                  stand out on BscScan.
                </li>
                <li className="py-3">
                  Deposits enter Privacy Pools v2 and only become spendable once
                  approved by the Association Set Provider (ASP).
                </li>
                <li className="py-3 last:pb-0">
                  Recipients claim payouts through{" "}
                  <code className="inline rounded-[5px] bg-white/10 px-1.5 py-0.5 font-mono text-xs text-[#f09a6e] ring-1 ring-inset ring-white/15">
                    PrivacyPoolRelay
                  </code>{" "}
                  to a fresh 0 BNB wallet.
                </li>
              </ul>
            </div>
          </div>

          {/* Right: Dual Patronage Box */}
          <aside className="min-w-0 lg:col-span-5">
            <div className="rounded-2xl border border-stone-200/90 bg-white p-4 shadow-[0_14px_40px_rgba(28,25,23,0.06)] sm:p-6 lg:sticky lg:top-24">
              <SlidingTabs
                layoutId="campaign-patronage-mode"
                fullWidth
                value={tab}
                onChange={setTab}
                options={[
                  { value: "direct", label: "Direct gift" },
                  {
                    value: "yield",
                    label: "No-loss yield",
                    icon: <Droplets className="h-3.5 w-3.5 text-[#c2410c]" />,
                  },
                ]}
              />

              {tab === "direct" ? (
                <div className="mt-5 space-y-4">
                  <div>
                    <label className="block text-[13px] font-medium text-stone-700">
                      Funding asset
                    </label>
                    <div className="mt-1.5 grid grid-cols-3 gap-2">
                      {SUPPORTED_TOKEN_LIST.map((item) => (
                        <button
                          key={item.symbol}
                          type="button"
                          onClick={() => setToken(item.symbol)}
                          className={`rounded-md border px-2 py-2 text-[13px] font-medium transition-colors ${
                            token === item.symbol
                              ? "border-stone-900 bg-stone-900 text-white"
                              : "border-stone-200 text-stone-700 hover:bg-[#f7f6f4]"
                          }`}
                        >
                          {item.symbol}
                        </button>
                      ))}
                    </div>
                    {token !== "USDT" && (
                      <p className="mt-1.5 text-[13px] text-stone-500">
                        Swaps privately into shielded USDT via{" "}
                        <span className="font-mono">RelaySwaps</span>.
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-[13px] font-medium text-stone-700">
                      Standard privacy tier (USD)
                    </label>
                    <div className="mt-1.5 grid grid-cols-5 gap-1.5">
                      {STANDARD_PRIVACY_TIERS.map((tier) => {
                        const active =
                          !customAmount.trim() && selectedTier === tier;
                        return (
                          <button
                            key={tier}
                            type="button"
                            onClick={() => {
                              setSelectedTier(tier);
                              setCustomAmount("");
                            }}
                            className={`min-h-[42px] rounded-md border px-1 py-2 font-mono text-xs font-semibold tabular-nums transition-colors sm:text-[13px] ${
                              active
                                ? "border-[#c2410c] bg-orange-50 text-[#9a3412]"
                                : "border-stone-200 text-stone-700 hover:bg-[#f7f6f4]"
                            }`}
                          >
                            ${tier}
                          </button>
                        );
                      })}
                    </div>

                    <div className="relative mt-2.5">
                      <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 font-mono text-[13px] text-stone-400">
                        $
                      </span>
                      <input
                        type="number"
                        min="1"
                        step="any"
                        value={customAmount}
                        onChange={(e) => setCustomAmount(e.target.value)}
                        placeholder="Custom amount"
                        className="no-spinner w-full rounded-md border border-stone-200 py-2 pl-7 pr-12 font-mono text-[15px] text-stone-900 placeholder:text-stone-400 focus:border-[#c2410c] focus:outline-none focus:ring-2 focus:ring-orange-700/15 tabular-nums"
                      />
                      <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 font-mono text-xs font-medium text-stone-400">
                        USD
                      </span>
                    </div>

                    {isCustomRisk && (
                      <Callout
                        tone="warning"
                        title="Non-standard denomination"
                        className="mt-2.5"
                      >
                        Custom amounts weaken your anonymity set. Standard tiers
                        ($10, $25, $50, $100, $250) make deposit/claim matching
                        harder.
                      </Callout>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={handleDirectGift}
                    className="w-full rounded-xl bg-[#c2410c] px-4 py-2.5 text-[15px] font-semibold text-white shadow-[0_1px_2px_rgba(194,65,12,0.28),inset_0_1px_0_rgba(255,255,255,0.2)] transition-all hover:bg-[#9a3412] active:scale-[0.99]"
                  >
                    Send ${effectiveAmount} privately
                  </button>
                </div>
              ) : (
                <div className="mt-5 space-y-4">
                  <p className="text-[13px] leading-relaxed text-stone-600">
                    Park USDT privately in{" "}
                    <span className="font-mono font-medium text-[#c2410c]">
                      ppUSDT
                    </span>{" "}
                    (Aave-backed yield shares). Route only the accrued yield to{" "}
                    {campaign.recipientLabel} and withdraw your principal
                    anytime.
                  </p>

                  <div>
                    <label
                      htmlFor="principal-input"
                      className="block text-[13px] font-medium text-stone-700"
                    >
                      Shielded principal (USDT)
                    </label>
                    <input
                      id="principal-input"
                      type="number"
                      min="10"
                      step="10"
                      value={yieldPrincipal}
                      onChange={(e) => setYieldPrincipal(e.target.value)}
                      className="no-spinner mt-1.5 w-full rounded-md border border-stone-200 px-3 py-2 font-mono text-[15px] text-stone-900 focus:border-[#c2410c] focus:outline-none tabular-nums"
                    />
                  </div>

                  <div>
                    <label className="block text-[13px] font-medium text-stone-700">
                      Projection window
                    </label>
                    <div className="mt-1.5 grid grid-cols-3 gap-2">
                      {([30, 90, 365] as const).map((days) => (
                        <button
                          key={days}
                          type="button"
                          onClick={() => setYieldHorizonDays(days)}
                          className={`rounded-md border py-1.5 text-[13px] font-medium ${
                            yieldHorizonDays === days
                              ? "border-[#c2410c] bg-orange-50 text-[#9a3412]"
                              : "border-stone-200 text-stone-600 hover:bg-[#f7f6f4]"
                          }`}
                        >
                          {days === 365 ? "1 year" : `${days} days`}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-lg border border-stone-200 bg-[#faf9f7] p-3.5">
                    <div className="flex items-baseline justify-between">
                      <span className="text-[13px] text-stone-700">
                        Estimated routed yield
                      </span>
                      <span className="font-mono text-xl font-semibold text-[#c2410c] tabular-nums">
                        <NumberTicker
                          value={Number(projectedYield)}
                          decimals={2}
                          prefix="+$"
                        />
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-stone-500">
                      Principal stays {formatUsd(principalNumber)} USDT.
                      Illustrative ~{(ESTIMATED_AAVE_APY * 100).toFixed(1)}% APY.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleYieldPledge}
                    className="w-full rounded-xl bg-[#c2410c] px-4 py-2.5 text-[15px] font-semibold text-white shadow-[0_1px_2px_rgba(194,65,12,0.28),inset_0_1px_0_rgba(255,255,255,0.2)] transition-all hover:bg-[#9a3412] active:scale-[0.99]"
                  >
                    Stake {principalNumber || 0} USDT into ppUSDT
                  </button>
                </div>
              )}

              {actionNotice && (
                <Callout tone="info" className="mt-4">
                  {actionNotice}
                </Callout>
              )}

              <div className="mt-4">
                <ZkProofStepper progress={pool.proofProgress} />
              </div>
            </div>
          </aside>
        </div>
      </main>

      <Footer />
    </div>
  );
}
