"use client";

import { useState } from "react";
import Link from "next/link";
import { useAccount } from "wagmi";
import type { Address } from "viem";
import {
  ShieldCheck,
  Plus,
  ArrowUpRight,
  Send,
  ChevronDown,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { PrivacyLeakageGuard } from "@/components/PrivacyLeakageGuard";
import { ZkProofStepper } from "@/components/ZkProofStepper";
import { SlidingTabs } from "@/components/ui/SlidingTabs";
import { Switch } from "@/components/ui/Switch";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Callout } from "@/components/ui/Callout";
import { usePoolSession } from "@/hooks/usePoolSession";
import { useCampaigns } from "@/hooks/useCampaigns";
import { usePrivacyGuard } from "@/hooks/usePrivacyGuard";
import type { CampaignCategory } from "@/lib/campaigns";
import {
  STANDARD_PRIVACY_TIERS,
  type SupportedTokenSymbol,
} from "@/lib/tokens";

const CATEGORIES: CampaignCategory[] = [
  "Open Source",
  "Security",
  "Research",
  "Public Goods",
];

export default function RecipientDeskPage() {
  const { address } = useAccount();
  const pool = usePoolSession();
  const { createCampaign } = useCampaigns();

  const [tab, setTab] = useState<"claim" | "create">("claim");

  // Relayed withdrawal state
  const [withdrawAmount, setWithdrawAmount] = useState<string>("25");
  const [tokenSymbol, setTokenSymbol] = useState<SupportedTokenSymbol>("USDT");
  const [freshAddress, setFreshAddress] = useState<string>("");
  const [useRelayer, setUseRelayer] = useState<boolean>(true);
  const [extraGas, setExtraGas] = useState<boolean>(false);
  const [claimNotice, setClaimNotice] = useState<string | null>(null);

  // Create campaign state
  const [title, setTitle] = useState("");
  const [recipientLabel, setRecipientLabel] = useState("");
  const [category, setCategory] = useState<CampaignCategory>("Open Source");
  const [summary, setSummary] = useState("");
  const [description, setDescription] = useState("");
  const [campaignAddress, setCampaignAddress] = useState("");
  const [targetUsd, setTargetUsd] = useState("2500");
  const [createdSlug, setCreatedSlug] = useState<string | null>(null);

  const privacyResult = usePrivacyGuard({
    amountUsd: Number(withdrawAmount) || 0,
    minutesSinceDeposit: pool.minutesSinceDeposit,
    recipientAddress: freshAddress,
    depositorAddress: address,
    useRelayer,
  });

  const handlePrepareClaim = async (e: React.FormEvent) => {
    e.preventDefault();
    setClaimNotice(null);

    if (!freshAddress.trim().startsWith("0x") || freshAddress.trim().length !== 42) {
      setClaimNotice("Enter a valid 42-character BNB Chain destination address.");
      return;
    }

    if (!pool.readiness.ready) {
      setClaimNotice(
        `Live relayed withdrawal requires ${pool.readiness.missing.join(", ")} in frontend/.env.local. Privacy Leakage Guard is live above.`,
      );
      return;
    }

    if (!pool.initialized || pool.notesSummary.active.length === 0) {
      setClaimNotice(
        "Initialize your Shielded Well and sync at least one ASP-approved ACTIVE note before claiming.",
      );
      return;
    }

    try {
      const firstActive = pool.notesSummary.active[0];
      await pool.prepareRelayedWithdraw({
        inputCommitments: [firstActive.commitment],
        tokenSymbol,
        amount: withdrawAmount,
        recipientAddress: freshAddress.trim() as Address,
        extraGas,
      });
    } catch (err) {
      setClaimNotice(err instanceof Error ? err.message : String(err));
    }
  };

  const handleCreateCampaign = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !summary.trim() || !recipientLabel.trim()) return;
    const validAddr = (
      campaignAddress.trim().startsWith("0x") &&
      campaignAddress.trim().length === 42
        ? campaignAddress.trim()
        : address || "0x70997970C51812dc3A010C7d01b50e0d17dc79C8"
    ) as `0x${string}`;

    const created = createCampaign({
      title,
      summary,
      description,
      category,
      recipientLabel,
      recipientAddress: validAddr,
      targetUsd: Number(targetUsd) > 0 ? Number(targetUsd) : undefined,
    });
    setCreatedSlug(created.slug);
    setTitle("");
    setSummary("");
    setDescription("");
    setRecipientLabel("");
    setCampaignAddress("");
  };

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Navbar />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight text-stone-900 sm:text-4xl">
              Recipient Desk
            </h1>
            <p className="mt-1.5 text-sm text-stone-600 sm:text-base">
              Claim ASP-verified clean funds to a fresh 0 BNB wallet or publish
              a new campaign.
            </p>
          </div>

          <SlidingTabs
            layoutId="recipient-desk-tab"
            value={tab}
            onChange={setTab}
            options={[
              { value: "claim", label: "Relayed claim" },
              {
                value: "create",
                label: "Create campaign",
                icon: <Plus className="h-3.5 w-3.5" />,
              },
            ]}
          />
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            {tab === "claim" ? (
              <form
                onSubmit={handlePrepareClaim}
                className="space-y-5 rounded-2xl bg-white p-6 ring-1 ring-stone-950/[0.08] shadow-[0_1px_3px_rgba(28,25,23,0.04)]"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-semibold text-stone-900">
                      Relayed withdrawal via PrivacyPoolRelay
                    </h2>
                    <p className="mt-0.5 text-[13px] text-stone-600">
                      Only ASP-approved notes can exit. Claiming to a fresh 0
                      BNB address avoids linking gas from your personal wallet.
                    </p>
                  </div>
                  <StatusBadge
                    tone={
                      pool.notesSummary.active.length > 0
                        ? "verified"
                        : "neutral"
                    }
                    dot
                    pulse={pool.notesSummary.active.length > 0}
                    count={pool.notesSummary.active.length}
                  >
                    Active notes
                  </StatusBadge>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="claim-token"
                      className="block text-[13px] font-medium text-stone-700"
                    >
                      Asset
                    </label>
                    <div className="relative mt-1.5">
                      <select
                        id="claim-token"
                        value={tokenSymbol}
                        onChange={(e) =>
                          setTokenSymbol(e.target.value as SupportedTokenSymbol)
                        }
                        className="select-clean w-full appearance-none rounded-lg border border-stone-200 bg-white py-2 pl-3 pr-9 text-[15px] font-medium text-stone-900 shadow-2xs focus:border-[#c2410c] focus:outline-none focus:ring-2 focus:ring-orange-700/15"
                      >
                        <option value="USDT">USDT (Tether USD)</option>
                        <option value="FDUSD">FDUSD (First Digital)</option>
                        <option value="BNB">BNB (Native)</option>
                      </select>
                      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="claim-amount"
                      className="block text-[13px] font-medium text-stone-700"
                    >
                      Amount (USD equivalent)
                    </label>
                    <div className="relative mt-1.5">
                      <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 font-mono text-[13px] text-stone-400">
                        $
                      </span>
                      <input
                        id="claim-amount"
                        type="number"
                        min="1"
                        step="any"
                        value={withdrawAmount}
                        onChange={(e) => setWithdrawAmount(e.target.value)}
                        className="w-full rounded-md border border-stone-200 py-2 pl-7 pr-14 font-mono text-[15px] text-stone-900 focus:border-[#c2410c] focus:outline-none focus:ring-2 focus:ring-orange-700/15 tabular-nums"
                      />
                      <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 font-mono text-xs font-medium text-stone-400">
                        USD
                      </span>
                    </div>
                    <div className="mt-1.5 flex flex-wrap gap-1">
                      {STANDARD_PRIVACY_TIERS.map((tier) => (
                        <button
                          key={tier}
                          type="button"
                          onClick={() => setWithdrawAmount(String(tier))}
                          className="rounded border border-stone-200 px-2 py-0.5 font-mono text-xs text-stone-600 hover:bg-[#f7f6f4] tabular-nums"
                        >
                          ${tier}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="fresh-address"
                    className="block text-[13px] font-medium text-stone-700"
                  >
                    Fresh recipient wallet address (0 BNB recommended)
                  </label>
                  <input
                    id="fresh-address"
                    type="text"
                    value={freshAddress}
                    onChange={(e) => setFreshAddress(e.target.value)}
                    placeholder="0x..."
                    className="mt-1.5 w-full rounded-md border border-stone-200 px-3 py-2 font-mono text-[15px] text-stone-900 placeholder:text-stone-400 focus:border-[#c2410c] focus:outline-none"
                  />
                </div>

                <div className="space-y-3.5 rounded-lg border border-stone-200 bg-[#f7f6f4] p-4 text-[13px]">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <label
                        htmlFor="switch-relayer"
                        className="cursor-pointer font-semibold text-stone-900"
                      >
                        Use PrivacyPoolRelay (recommended)
                      </label>
                      <p className="mt-0.5 text-stone-600">
                        Relayer submits the claim and covers BNB gas so you can
                        withdraw to a brand-new address.
                      </p>
                    </div>
                    <Switch
                      id="switch-relayer"
                      checked={useRelayer}
                      onCheckedChange={setUseRelayer}
                      ariaLabel="Use PrivacyPoolRelay"
                    />
                  </div>

                  <div className="flex items-start justify-between gap-4 border-t border-stone-200/70 pt-3">
                    <div>
                      <label
                        htmlFor="switch-extra-gas"
                        className="cursor-pointer font-semibold text-stone-900"
                      >
                        Request small BNB gas top-up
                      </label>
                      <p className="mt-0.5 text-stone-600">
                        Optional relayer top-up priced into the quote fee so the
                        fresh wallet can move ERC-20 tokens afterwards.
                      </p>
                    </div>
                    <Switch
                      id="switch-extra-gas"
                      checked={extraGas}
                      onCheckedChange={setExtraGas}
                      disabled={!useRelayer}
                      ariaLabel="Request small BNB gas top-up"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#c2410c] px-4 py-2.5 text-[15px] font-semibold text-white shadow-[0_1px_2px_rgba(194,65,12,0.28),inset_0_1px_0_rgba(255,255,255,0.2)] transition-all hover:bg-[#9a3412] active:scale-[0.99]"
                >
                  <Send className="h-4 w-4" />
                  Prepare clean-funds claim
                </button>

                {claimNotice && <Callout tone="info">{claimNotice}</Callout>}

                <ZkProofStepper progress={pool.proofProgress} />
              </form>
            ) : (
              <form
                onSubmit={handleCreateCampaign}
                className="space-y-4 rounded-2xl bg-white p-6 ring-1 ring-stone-950/[0.08] shadow-[0_1px_3px_rgba(28,25,23,0.04)]"
              >
                <h2 className="text-lg font-semibold text-stone-900">
                  Publish a StillWell campaign
                </h2>
                <p className="text-[13px] text-stone-600">
                  Metadata is stored locally in this MVP browser store so you
                  can immediately preview and fund campaigns end to end.
                </p>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="camp-title"
                      className="block text-[13px] font-medium text-stone-700"
                    >
                      Campaign title
                    </label>
                    <input
                      id="camp-title"
                      required
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="e.g. Open BNB RPC Health Monitor"
                      className="mt-1.5 w-full rounded-md border border-stone-200 px-3 py-2 text-[15px] text-stone-900 focus:border-[#c2410c] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="camp-label"
                      className="block text-[13px] font-medium text-stone-700"
                    >
                      Recipient team or name
                    </label>
                    <input
                      id="camp-label"
                      required
                      value={recipientLabel}
                      onChange={(e) => setRecipientLabel(e.target.value)}
                      placeholder="e.g. Node Watchers"
                      className="mt-1.5 w-full rounded-md border border-stone-200 px-3 py-2 text-[15px] text-stone-900 focus:border-[#c2410c] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="camp-category"
                      className="block text-[13px] font-medium text-stone-700"
                    >
                      Category
                    </label>
                    <div className="relative mt-1.5">
                      <select
                        id="camp-category"
                        value={category}
                        onChange={(e) =>
                          setCategory(e.target.value as CampaignCategory)
                        }
                        className="select-clean w-full appearance-none rounded-lg border border-stone-200 bg-white py-2 pl-3 pr-9 text-[15px] font-medium text-stone-900 shadow-2xs focus:border-[#c2410c] focus:outline-none focus:ring-2 focus:ring-orange-700/15"
                      >
                        {CATEGORIES.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
                    </div>
                  </div>
                  <div>
                    <label
                      htmlFor="camp-target"
                      className="block text-[13px] font-medium text-stone-700"
                    >
                      Optional target (USD)
                    </label>
                    <input
                      id="camp-target"
                      type="number"
                      min="10"
                      value={targetUsd}
                      onChange={(e) => setTargetUsd(e.target.value)}
                      className="mt-1.5 w-full rounded-md border border-stone-200 px-3 py-2 font-mono text-[15px] text-stone-900 focus:border-[#c2410c] focus:outline-none tabular-nums"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="camp-addr"
                    className="block text-[13px] font-medium text-stone-700"
                  >
                    Recipient address (optional; defaults to connected wallet)
                  </label>
                  <input
                    id="camp-addr"
                    value={campaignAddress}
                    onChange={(e) => setCampaignAddress(e.target.value)}
                    placeholder="0x..."
                    className="mt-1.5 w-full rounded-md border border-stone-200 px-3 py-2 font-mono text-[15px] text-stone-900 placeholder:text-stone-400 focus:border-[#c2410c] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="camp-summary"
                    className="block text-[13px] font-medium text-stone-700"
                  >
                    One-line summary
                  </label>
                  <input
                    id="camp-summary"
                    required
                    value={summary}
                    onChange={(e) => setSummary(e.target.value)}
                    placeholder="Explain what clean patronage will sustain."
                    className="mt-1.5 w-full rounded-md border border-stone-200 px-3 py-2 text-[15px] text-stone-900 focus:border-[#c2410c] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="camp-desc"
                    className="block text-[13px] font-medium text-stone-700"
                  >
                    Full description (optional)
                  </label>
                  <textarea
                    id="camp-desc"
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Share milestones, deliverables, or grant terms."
                    className="mt-1.5 w-full rounded-md border border-stone-200 px-3 py-2 text-[15px] text-stone-900 focus:border-[#c2410c] focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full rounded-xl bg-[#1c1917] px-4 py-2.5 text-[15px] font-semibold text-white shadow-[0_1px_2px_rgba(0,0,0,0.14),inset_0_1px_0_rgba(255,255,255,0.14)] transition-all hover:bg-stone-800 active:scale-[0.99]"
                >
                  Publish campaign
                </button>

                {createdSlug && (
                  <Callout
                    tone="success"
                    title="Campaign published to catalog"
                    action={
                      <Link
                        href={`/campaign/${createdSlug}`}
                        className="inline-flex items-center gap-1 rounded-full bg-teal-700 px-3 py-1 text-xs font-semibold text-white transition-colors hover:bg-teal-800"
                      >
                        Open campaign
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </Link>
                    }
                  >
                    Your campaign is now live in the StillWell Explore catalog.
                  </Callout>
                )}
              </form>
            )}
          </div>

          {/* Right: Live Privacy Leakage Guard */}
          <aside className="space-y-5 lg:col-span-5">
            <PrivacyLeakageGuard result={privacyResult} />

            <div className="rounded-2xl bg-[#f7f6f4] p-5 text-[13px] text-stone-600 ring-1 ring-inset ring-stone-950/[0.06]">
              <h3 className="flex items-center gap-1.5 text-sm font-semibold text-stone-900">
                <ShieldCheck className="h-4 w-4 text-teal-700" />
                Why ASP clean-funds matter for grantees
              </h3>
              <p className="mt-2 leading-relaxed">
                Non-compliant mixers force nonprofits and open-source
                maintainers to reject donations over exchange-freeze and
                regulatory concerns. Privacy Pools v2 keeps donors private while
                proving every note comes from 0xbow&apos;s screened association
                set.
              </p>
            </div>
          </aside>
        </div>
      </main>

      <Footer />
    </div>
  );
}
