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
} from "@/components/icons";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { PrivacyLeakageGuard } from "@/components/PrivacyLeakageGuard";
import { ZkProofStepper } from "@/components/ZkProofStepper";
import { SlidingTabs } from "@/components/ui/SlidingTabs";
import { Select } from "@/components/ui/Select";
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
    <div className="flex min-h-screen flex-col bg-[#faf9f7]">
      <Navbar />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-8 pb-2 sm:px-6 sm:py-12">
        <div className="flex flex-col gap-4 border-b border-stone-200/90 pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.22em] text-stone-500">
              Clean-Funds Exit
            </p>
            <h1 className="mt-2.5 text-3xl font-semibold tracking-[-0.02em] text-stone-950 sm:text-4xl lg:text-[44px]">
              Recipient <span className="text-[#c2410c]">Desk.</span>
            </h1>
            <p className="mt-2 text-sm text-stone-600 sm:text-[16px]">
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
          <div className="min-w-0 lg:col-span-7">
            {tab === "claim" ? (
              <form
                onSubmit={handlePrepareClaim}
                className="space-y-5 rounded-xl bg-white p-5 shadow-[0_2px_14px_rgba(28,25,23,0.04)] sm:p-6"
              >
                <div className="flex flex-col items-start gap-2.5 sm:flex-row sm:items-start sm:justify-between sm:gap-3">
                  <div>
                    <h2 className="font-sans text-[17px] font-semibold tracking-[-0.01em] text-stone-900">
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
                    <div className="mt-1.5">
                      <Select<SupportedTokenSymbol>
                        id="claim-token"
                        value={tokenSymbol}
                        onChange={setTokenSymbol}
                        options={[
                          { value: "USDT", label: "USDT (Tether USD)" },
                          { value: "FDUSD", label: "FDUSD (First Digital)" },
                          { value: "BNB", label: "BNB (Native)" },
                        ]}
                      />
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
                        className="no-spinner h-10 w-full rounded-lg bg-[#f4f2ee] pl-7 pr-12 font-mono text-[15px] text-stone-900 transition-colors focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#c2410c]/30 tabular-nums"
                      />
                      <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 font-mono text-xs font-medium text-stone-400">
                        USD
                      </span>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {STANDARD_PRIVACY_TIERS.map((tier) => (
                        <button
                          key={tier}
                          type="button"
                          onClick={() => setWithdrawAmount(String(tier))}
                          className={`rounded-lg px-2.5 py-1.5 font-mono text-xs font-semibold tabular-nums transition-colors ${
                            withdrawAmount === String(tier)
                              ? "bg-[#c2410c] text-white"
                              : "bg-[#f2f0ec] text-stone-700 hover:bg-[#e6e2db]"
                          }`}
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
                    className="mt-1.5 h-10 w-full rounded-lg bg-[#f4f2ee] px-3 font-mono text-[15px] text-stone-900 placeholder:text-stone-400 transition-colors focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#c2410c]/30"
                  />
                </div>

                <div className="divide-y divide-stone-100 border-t border-stone-100 pt-1 text-[13px]">
                  <div className="flex items-start justify-between gap-4 py-3.5">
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

                  <div className="flex items-start justify-between gap-4 py-3.5">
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
                  className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#c2410c] px-4 text-[14px] font-semibold tracking-[-0.01em] text-white transition-colors hover:bg-[#9a3412] active:scale-[0.99]"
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
                className="space-y-4 rounded-xl bg-white p-5 shadow-[0_2px_14px_rgba(28,25,23,0.04)] sm:p-6"
              >
                <h2 className="font-sans text-[17px] font-semibold tracking-[-0.01em] text-stone-900">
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
                      className="mt-1.5 h-10 w-full rounded-lg bg-[#f4f2ee] px-3 text-[14px] text-stone-900 transition-colors focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#c2410c]/30"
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
                      className="mt-1.5 h-10 w-full rounded-lg bg-[#f4f2ee] px-3 text-[14px] text-stone-900 transition-colors focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#c2410c]/30"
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
                    <div className="mt-1.5">
                      <Select<CampaignCategory>
                        id="camp-category"
                        value={category}
                        onChange={setCategory}
                        options={CATEGORIES.map((c) => ({ value: c, label: c }))}
                      />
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
                      className="no-spinner mt-1.5 h-10 w-full rounded-lg bg-[#f4f2ee] px-3 font-mono text-[15px] text-stone-900 transition-colors focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#c2410c]/30 tabular-nums"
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
                    className="mt-1.5 h-10 w-full rounded-lg bg-[#f4f2ee] px-3 font-mono text-[15px] text-stone-900 placeholder:text-stone-400 transition-colors focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#c2410c]/30"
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
                    className="mt-1.5 h-10 w-full rounded-lg bg-[#f4f2ee] px-3 text-[14px] text-stone-900 transition-colors focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#c2410c]/30"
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
                    className="mt-1.5 w-full rounded-lg bg-[#f4f2ee] px-3 py-2 text-[14px] text-stone-900 transition-colors focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#c2410c]/30"
                  />
                </div>

                <button
                  type="submit"
                  className="h-11 w-full rounded-lg bg-[#c2410c] px-4 text-[14px] font-semibold tracking-[-0.01em] text-white transition-colors hover:bg-[#9a3412] active:scale-[0.99]"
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
                        className="inline-flex h-9 items-center gap-1 rounded-lg bg-[#c2410c] px-3 text-[13px] font-semibold text-white transition-colors hover:bg-[#9a3412]"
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

          {/* Right: Contextual Sidebar (Withdrawal Guard vs Live Campaign Preview) */}
          <aside className="min-w-0 space-y-5 lg:col-span-5">
            {tab === "claim" ? (
              <PrivacyLeakageGuard result={privacyResult} />
            ) : (
              <div className="rounded-xl bg-white p-5 shadow-[0_2px_14px_rgba(28,25,23,0.04)]">
                <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-stone-500">
                  Live campaign preview
                </p>
                <div className="mt-4 flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-stone-500">
                    {category}
                  </span>
                  <StatusBadge tone="verified" dot>
                    ASP clean-funds
                  </StatusBadge>
                </div>
                <h3 className="mt-3 font-sans text-lg font-semibold tracking-[-0.01em] text-stone-950">
                  {title.trim() || "Your campaign title"}
                </h3>
                <p className="mt-1.5 text-[14px] leading-relaxed text-stone-600">
                  {summary.trim() ||
                    "Your one-line summary appears here so donors understand what clean patronage sustains."}
                </p>
                <div className="mt-5 border-t border-stone-100 pt-3.5 text-[13px]">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-mono font-medium text-stone-900 tabular-nums">
                      $0 direct
                    </span>
                    <span className="font-mono text-stone-500 tabular-nums">
                      {Number(targetUsd) > 0
                        ? `Target $${Number(targetUsd).toLocaleString()}`
                        : "Open goal"}
                    </span>
                  </div>
                  <p className="mt-2 font-medium text-stone-600">
                    {recipientLabel.trim() || "Recipient team"}
                  </p>
                </div>
              </div>
            )}

            <div className="rounded-xl bg-[#f7f6f4] p-5 sm:p-6">
              <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-stone-500">
                {tab === "claim" ? "Clean Origin" : "Listing Standards"}
              </p>
              <h3 className="mt-2 flex items-center gap-2 font-sans text-[15px] font-semibold tracking-[-0.01em] text-stone-900">
                <ShieldCheck className="h-4 w-4 shrink-0 text-[#6b9980]" />
                {tab === "claim"
                  ? "Why ASP clean-funds matter for grantees"
                  : "ASP listing rules for campaigns"}
              </h3>
              <p className="mt-2 text-[13.5px] leading-relaxed text-stone-600">
                {tab === "claim"
                  ? "Non-compliant mixers force nonprofits and open-source maintainers to reject donations over exchange-freeze and regulatory concerns. Privacy Pools v2 keeps donors private while proving every note comes from 0xbow's screened association set."
                  : "All campaigns receive funds exclusively through Privacy Pools v2 ASP-verified notes. Donors see your recipient label, category, and goal while staying unlinkable on BscScan. Use a fresh 0 BNB wallet when claiming payouts."}
              </p>
            </div>
          </aside>
        </div>
      </main>

      <Footer />
    </div>
  );
}
