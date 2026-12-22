"use client";

import { useState } from "react";
import Link from "next/link";
import { useAccount } from "wagmi";
import type { Address } from "viem";
import { ShieldCheck, Plus, ArrowUpRight, Send } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { PrivacyLeakageGuard } from "@/components/PrivacyLeakageGuard";
import { ZkProofStepper } from "@/components/ZkProofStepper";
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
            <h1 className="text-3xl font-bold tracking-tight text-stone-900">
              Recipient Desk
            </h1>
            <p className="mt-1 text-sm text-stone-600">
              Claim ASP-verified clean funds to a fresh 0 BNB wallet or publish
              a new campaign.
            </p>
          </div>

          <div className="inline-flex w-fit rounded-lg border border-stone-200 bg-[#f7f6f4] p-0.5">
            <button
              type="button"
              onClick={() => setTab("claim")}
              className={`rounded-md px-3.5 py-2 text-xs font-semibold ${
                tab === "claim"
                  ? "bg-white text-stone-900 shadow-xs"
                  : "text-stone-600 hover:text-stone-900"
              }`}
            >
              Relayed claim
            </button>
            <button
              type="button"
              onClick={() => setTab("create")}
              className={`inline-flex items-center gap-1 rounded-md px-3.5 py-2 text-xs font-semibold ${
                tab === "create"
                  ? "bg-white text-stone-900 shadow-xs"
                  : "text-stone-600 hover:text-stone-900"
              }`}
            >
              <Plus className="h-3.5 w-3.5" />
              Create campaign
            </button>
          </div>
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            {tab === "claim" ? (
              <form
                onSubmit={handlePrepareClaim}
                className="space-y-5 rounded-xl border border-stone-200 bg-white p-6"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-base font-semibold text-stone-900">
                      Relayed withdrawal via PrivacyPoolRelay
                    </h2>
                    <p className="mt-0.5 text-xs text-stone-600">
                      Only ASP-approved notes can exit. Claiming to a fresh 0
                      BNB address avoids linking gas from your personal wallet.
                    </p>
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-1 rounded bg-teal-50 px-2 py-0.5 text-xs font-medium text-teal-800">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    {pool.notesSummary.active.length} active
                  </span>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="claim-token"
                      className="block text-xs font-medium text-stone-700"
                    >
                      Asset
                    </label>
                    <select
                      id="claim-token"
                      value={tokenSymbol}
                      onChange={(e) =>
                        setTokenSymbol(e.target.value as SupportedTokenSymbol)
                      }
                      className="mt-1.5 w-full rounded-md border border-stone-200 bg-white px-3 py-2 text-sm text-stone-900 focus:border-[#c2410c] focus:outline-none"
                    >
                      <option value="USDT">USDT</option>
                      <option value="FDUSD">FDUSD</option>
                      <option value="BNB">BNB</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="claim-amount"
                      className="block text-xs font-medium text-stone-700"
                    >
                      Amount (USD equivalent)
                    </label>
                    <input
                      id="claim-amount"
                      type="number"
                      min="1"
                      step="any"
                      value={withdrawAmount}
                      onChange={(e) => setWithdrawAmount(e.target.value)}
                      className="mt-1.5 w-full rounded-md border border-stone-200 px-3 py-2 font-mono text-sm text-stone-900 focus:border-[#c2410c] focus:outline-none tabular-nums"
                    />
                    <div className="mt-1.5 flex flex-wrap gap-1">
                      {STANDARD_PRIVACY_TIERS.map((tier) => (
                        <button
                          key={tier}
                          type="button"
                          onClick={() => setWithdrawAmount(String(tier))}
                          className="rounded border border-stone-200 px-2 py-0.5 font-mono text-[11px] text-stone-600 hover:bg-[#f7f6f4] tabular-nums"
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
                    className="block text-xs font-medium text-stone-700"
                  >
                    Fresh recipient wallet address (0 BNB recommended)
                  </label>
                  <input
                    id="fresh-address"
                    type="text"
                    value={freshAddress}
                    onChange={(e) => setFreshAddress(e.target.value)}
                    placeholder="0x..."
                    className="mt-1.5 w-full rounded-md border border-stone-200 px-3 py-2 font-mono text-sm text-stone-900 placeholder:text-stone-400 focus:border-[#c2410c] focus:outline-none"
                  />
                </div>

                <div className="space-y-2.5 rounded-lg border border-stone-200 bg-[#f7f6f4] p-3.5 text-xs">
                  <label className="flex items-start gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={useRelayer}
                      onChange={(e) => setUseRelayer(e.target.checked)}
                      className="mt-0.5 accent-teal-700"
                    />
                    <span>
                      <strong className="text-stone-900">
                        Use PrivacyPoolRelay (recommended)
                      </strong>
                      <span className="block text-stone-600">
                        Relayer submits the claim and covers BNB gas so you can
                        withdraw to a brand-new address.
                      </span>
                    </span>
                  </label>

                  <label className="flex items-start gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={extraGas}
                      onChange={(e) => setExtraGas(e.target.checked)}
                      disabled={!useRelayer}
                      className="mt-0.5 accent-teal-700"
                    />
                    <span>
                      <strong className="text-stone-900">
                        Request small BNB gas top-up
                      </strong>
                      <span className="block text-stone-600">
                        Optional relayer top-up priced into the quote fee so the
                        fresh wallet can move ERC-20 tokens afterwards.
                      </span>
                    </span>
                  </label>
                </div>

                <button
                  type="submit"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#c2410c] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#9a3412]"
                >
                  <Send className="h-4 w-4" />
                  Prepare clean-funds claim
                </button>

                {claimNotice && (
                  <p className="text-xs text-stone-600">{claimNotice}</p>
                )}

                <ZkProofStepper progress={pool.proofProgress} />
              </form>
            ) : (
              <form
                onSubmit={handleCreateCampaign}
                className="space-y-4 rounded-xl border border-stone-200 bg-white p-6"
              >
                <h2 className="text-base font-semibold text-stone-900">
                  Publish a StillWell campaign
                </h2>
                <p className="text-xs text-stone-600">
                  Metadata is stored locally in this MVP browser store so you
                  can immediately preview and fund campaigns end to end.
                </p>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="camp-title"
                      className="block text-xs font-medium text-stone-700"
                    >
                      Campaign title
                    </label>
                    <input
                      id="camp-title"
                      required
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="e.g. Open BNB RPC Health Monitor"
                      className="mt-1.5 w-full rounded-md border border-stone-200 px-3 py-2 text-sm text-stone-900 focus:border-[#c2410c] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="camp-label"
                      className="block text-xs font-medium text-stone-700"
                    >
                      Recipient team or name
                    </label>
                    <input
                      id="camp-label"
                      required
                      value={recipientLabel}
                      onChange={(e) => setRecipientLabel(e.target.value)}
                      placeholder="e.g. Node Watchers"
                      className="mt-1.5 w-full rounded-md border border-stone-200 px-3 py-2 text-sm text-stone-900 focus:border-[#c2410c] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="camp-category"
                      className="block text-xs font-medium text-stone-700"
                    >
                      Category
                    </label>
                    <select
                      id="camp-category"
                      value={category}
                      onChange={(e) =>
                        setCategory(e.target.value as CampaignCategory)
                      }
                      className="mt-1.5 w-full rounded-md border border-stone-200 bg-white px-3 py-2 text-sm text-stone-900 focus:border-[#c2410c] focus:outline-none"
                    >
                      {CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label
                      htmlFor="camp-target"
                      className="block text-xs font-medium text-stone-700"
                    >
                      Optional target (USD)
                    </label>
                    <input
                      id="camp-target"
                      type="number"
                      min="10"
                      value={targetUsd}
                      onChange={(e) => setTargetUsd(e.target.value)}
                      className="mt-1.5 w-full rounded-md border border-stone-200 px-3 py-2 font-mono text-sm text-stone-900 focus:border-[#c2410c] focus:outline-none tabular-nums"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="camp-addr"
                    className="block text-xs font-medium text-stone-700"
                  >
                    Recipient address (optional; defaults to connected wallet)
                  </label>
                  <input
                    id="camp-addr"
                    value={campaignAddress}
                    onChange={(e) => setCampaignAddress(e.target.value)}
                    placeholder="0x..."
                    className="mt-1.5 w-full rounded-md border border-stone-200 px-3 py-2 font-mono text-sm text-stone-900 placeholder:text-stone-400 focus:border-[#c2410c] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="camp-summary"
                    className="block text-xs font-medium text-stone-700"
                  >
                    One-line summary
                  </label>
                  <input
                    id="camp-summary"
                    required
                    value={summary}
                    onChange={(e) => setSummary(e.target.value)}
                    placeholder="Explain what clean patronage will sustain."
                    className="mt-1.5 w-full rounded-md border border-stone-200 px-3 py-2 text-sm text-stone-900 focus:border-[#c2410c] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="camp-desc"
                    className="block text-xs font-medium text-stone-700"
                  >
                    Full description (optional)
                  </label>
                  <textarea
                    id="camp-desc"
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Share milestones, deliverables, or grant terms."
                    className="mt-1.5 w-full rounded-md border border-stone-200 px-3 py-2 text-sm text-stone-900 focus:border-[#c2410c] focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full rounded-md bg-stone-900 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-stone-800"
                >
                  Publish campaign
                </button>

                {createdSlug && (
                  <div className="flex items-center justify-between rounded-lg border border-teal-200 bg-teal-50 p-3 text-xs text-teal-900">
                    <span>Campaign published to catalog.</span>
                    <Link
                      href={`/campaign/${createdSlug}`}
                      className="inline-flex items-center gap-1 font-semibold hover:underline"
                    >
                      Open campaign
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                )}
              </form>
            )}
          </div>

          {/* Right: Live Privacy Leakage Guard */}
          <aside className="space-y-5 lg:col-span-5">
            <PrivacyLeakageGuard result={privacyResult} />

            <div className="rounded-xl border border-stone-200 bg-[#f7f6f4] p-5 text-xs text-stone-600">
              <h3 className="flex items-center gap-1.5 font-semibold text-stone-900">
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
