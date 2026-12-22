"use client";

import Link from "next/link";
import { use, useMemo, useState } from "react";
import {
  ArrowLeft,
  ShieldCheck,
  Droplets,
  AlertTriangle,
  Info,
} from "lucide-react";
import { useAccount } from "wagmi";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ZkProofStepper } from "@/components/ZkProofStepper";
import { SlidingTabs } from "@/components/ui/SlidingTabs";
import { NumberTicker } from "@/components/ui/NumberTicker";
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
      <div className="flex min-h-screen flex-col bg-white">
        <Navbar />
        <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col items-start justify-center px-4 py-20 sm:px-6">
          <h1 className="text-2xl font-semibold text-stone-900">
            {hydrated ? "Campaign not found" : "Loading campaign…"}
          </h1>
          <p className="mt-2 text-sm text-stone-600">
            Return to Explore to pick an active public-goods campaign.
          </p>
          <Link
            href="/"
            className="mt-6 inline-flex items-center gap-1.5 rounded-md border border-stone-300 px-4 py-2 text-sm font-medium text-stone-800 hover:bg-[#f7f6f4]"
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
    <div className="flex min-h-screen flex-col bg-white">
      <Navbar />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm text-stone-600 hover:text-stone-900"
        >
          <ArrowLeft className="h-4 w-4" />
          All campaigns
        </Link>

        <div className="mt-6 grid gap-10 lg:grid-cols-12">
          {/* Left: Story & Campaign Metrics */}
          <div className="lg:col-span-7">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded bg-[#f7f6f4] px-2.5 py-0.5 text-xs font-medium text-stone-700">
                {campaign.category}
              </span>
              <span className="inline-flex items-center gap-1 rounded bg-teal-50 px-2.5 py-0.5 text-xs font-medium text-teal-800">
                <ShieldCheck className="h-3.5 w-3.5" />
                ASP clean-funds enabled
              </span>
              {campaign.isDemo && (
                <span className="rounded border border-stone-200 px-2 py-0.5 text-xs text-stone-500">
                  Sample listing
                </span>
              )}
            </div>

            <h1 className="mt-4 text-3xl font-bold tracking-tight text-stone-900">
              {campaign.title}
            </h1>

            <p className="mt-4 text-base leading-relaxed text-stone-700">
              {campaign.description}
            </p>

            <div className="mt-8 grid gap-4 rounded-xl border border-stone-200 bg-[#f7f6f4] p-5 sm:grid-cols-3">
              <div>
                <p className="text-xs text-stone-500">Direct gifts received</p>
                <p className="mt-1 font-mono text-xl font-semibold text-stone-900 tabular-nums">
                  {formatUsd(campaign.raisedUsd)}
                </p>
                {campaign.targetUsd && (
                  <p className="text-xs text-stone-500 tabular-nums">
                    {progressPct}% of {formatUsd(campaign.targetUsd)}
                  </p>
                )}
              </div>
              <div>
                <p className="text-xs text-stone-500">
                  No-loss ppUSDT principal
                </p>
                <p className="mt-1 font-mono text-xl font-semibold text-teal-800 tabular-nums">
                  {formatUsd(campaign.yieldPrincipalUsd)}
                </p>
                <p className="text-xs text-stone-500">Stays owned by patrons</p>
              </div>
              <div>
                <p className="text-xs text-stone-500">Recipient</p>
                <p className="mt-1 text-sm font-semibold text-stone-900">
                  {campaign.recipientLabel}
                </p>
                <p className="font-mono text-xs text-stone-500 tabular-nums">
                  {truncateAddress(campaign.recipientAddress)}
                </p>
              </div>
            </div>

            <div className="mt-6 rounded-xl border border-stone-200 p-5">
              <h2 className="text-sm font-semibold text-stone-900">
                How this campaign protects both sides
              </h2>
              <ul className="mt-3 space-y-2 text-sm text-stone-600">
                <li>
                  Patrons fund using standard denominations ($5, $10, $25, $50,
                  $100) so deposit amounts do not stand out on BscScan.
                </li>
                <li>
                  Deposits enter Privacy Pools v2 and only become spendable once
                  approved by the Association Set Provider (ASP).
                </li>
                <li>
                  Recipients claim payouts through{" "}
                  <code className="rounded bg-stone-100 px-1 py-0.5 font-mono text-xs">
                    PrivacyPoolRelay
                  </code>{" "}
                  to a fresh 0 BNB wallet.
                </li>
              </ul>
            </div>
          </div>

          {/* Right: Dual Patronage Box */}
          <aside className="lg:col-span-5">
            <div className="sticky top-24 rounded-xl border border-stone-200 bg-white p-5">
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
                    icon: <Droplets className="h-3.5 w-3.5 text-teal-700" />,
                  },
                ]}
              />

              {tab === "direct" ? (
                <div className="mt-5 space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-stone-700">
                      Funding asset
                    </label>
                    <div className="mt-1.5 grid grid-cols-3 gap-2">
                      {SUPPORTED_TOKEN_LIST.map((item) => (
                        <button
                          key={item.symbol}
                          type="button"
                          onClick={() => setToken(item.symbol)}
                          className={`rounded-md border px-2 py-2 text-xs font-medium transition-colors ${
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
                      <p className="mt-1.5 text-xs text-stone-500">
                        Swaps privately into shielded USDT via{" "}
                        <span className="font-mono">RelaySwaps</span>.
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-stone-700">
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
                            className={`rounded-md border py-2 font-mono text-xs font-semibold tabular-nums transition-colors ${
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
                      <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 font-mono text-xs text-stone-400">
                        $
                      </span>
                      <input
                        type="number"
                        min="1"
                        step="any"
                        value={customAmount}
                        onChange={(e) => setCustomAmount(e.target.value)}
                        placeholder="Or enter a custom amount"
                        className="w-full rounded-md border border-stone-200 py-2 pl-7 pr-14 font-mono text-sm text-stone-900 placeholder:text-stone-400 focus:border-[#c2410c] focus:outline-none focus:ring-2 focus:ring-orange-700/15 tabular-nums"
                      />
                      <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 font-mono text-[11px] font-medium text-stone-400">
                        USD
                      </span>
                    </div>

                    {isCustomRisk && (
                      <p className="mt-2 flex items-start gap-1.5 rounded-md border border-amber-200 bg-amber-50 p-2 text-xs text-amber-900">
                        <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                        <span>
                          Custom amounts weaken your anonymity set. Standard
                          tiers ($5, $10, $25, $50, $100) make deposit/claim
                          matching harder.
                        </span>
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={handleDirectGift}
                    className="w-full rounded-md bg-[#c2410c] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#9a3412]"
                  >
                    Send ${effectiveAmount} privately
                  </button>
                </div>
              ) : (
                <div className="mt-5 space-y-4">
                  <p className="text-xs leading-relaxed text-stone-600">
                    Park USDT privately in{" "}
                    <span className="font-mono font-medium text-teal-800">
                      ppUSDT
                    </span>{" "}
                    (Aave-backed yield shares). Route only the accrued yield to{" "}
                    {campaign.recipientLabel} and withdraw your principal
                    anytime.
                  </p>

                  <div>
                    <label
                      htmlFor="principal-input"
                      className="block text-xs font-medium text-stone-700"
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
                      className="mt-1.5 w-full rounded-md border border-stone-200 px-3 py-2 font-mono text-sm text-stone-900 focus:border-teal-600 focus:outline-none tabular-nums"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-stone-700">
                      Projection window
                    </label>
                    <div className="mt-1.5 grid grid-cols-3 gap-2">
                      {([30, 90, 365] as const).map((days) => (
                        <button
                          key={days}
                          type="button"
                          onClick={() => setYieldHorizonDays(days)}
                          className={`rounded-md border py-1.5 text-xs font-medium ${
                            yieldHorizonDays === days
                              ? "border-teal-700 bg-teal-50 text-teal-900"
                              : "border-stone-200 text-stone-600 hover:bg-[#f7f6f4]"
                          }`}
                        >
                          {days === 365 ? "1 year" : `${days} days`}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-lg border border-teal-200 bg-teal-50/60 p-3.5">
                    <div className="flex items-baseline justify-between">
                      <span className="text-xs text-teal-900">
                        Estimated routed yield
                      </span>
                      <span className="font-mono text-lg font-semibold text-teal-900 tabular-nums">
                        <NumberTicker
                          value={Number(projectedYield)}
                          decimals={2}
                          prefix="+$"
                        />
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] text-teal-800/80">
                      Principal stays {formatUsd(principalNumber)} USDT.
                      Illustrative ~{(ESTIMATED_AAVE_APY * 100).toFixed(1)}% APY.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleYieldPledge}
                    className="w-full rounded-md bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-teal-800"
                  >
                    Stake {principalNumber || 0} USDT into ppUSDT
                  </button>
                </div>
              )}

              {actionNotice && (
                <div className="mt-4 flex items-start gap-2 rounded-lg border border-stone-200 bg-[#f7f6f4] p-3 text-xs text-stone-700">
                  <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-stone-500" />
                  <span>{actionNotice}</span>
                </div>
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
