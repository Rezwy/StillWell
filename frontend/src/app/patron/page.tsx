"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useAccount } from "wagmi";
import type { SealedEnvelope } from "@0xbow/privacy-pools-v2-sdk";
import {
  ShieldCheck,
  RefreshCw,
  Download,
  Upload,
  Droplets,
  ArrowRightLeft,
  KeyRound,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ZkProofStepper } from "@/components/ZkProofStepper";
import { SlidingTabs } from "@/components/ui/SlidingTabs";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Callout, CodeChip } from "@/components/ui/Callout";
import { usePoolSession } from "@/hooks/usePoolSession";
import { useCampaigns } from "@/hooks/useCampaigns";
import {
  SUPPORTED_TOKEN_LIST,
  STANDARD_PRIVACY_TIERS,
  truncateAddress,
  type SupportedTokenSymbol,
} from "@/lib/tokens";

export default function PatronWellPage() {
  const { address, isConnected } = useAccount();
  const pool = usePoolSession();
  const { records } = useCampaigns();

  const [actionTab, setActionTab] = useState<"deposit" | "swap">("deposit");
  const [token, setToken] = useState<SupportedTokenSymbol>("USDT");
  const [swapFromToken, setSwapFromToken] =
    useState<SupportedTokenSymbol>("BNB");
  const [amount, setAmount] = useState<string>("25");
  const [passphrase, setPassphrase] = useState<string>("");
  const [backupNotice, setBackupNotice] = useState<string | null>(null);
  const [actionNotice, setActionNotice] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleInit = async () => {
    setActionNotice(null);
    try {
      await pool.initSession();
    } catch (err) {
      setActionNotice(err instanceof Error ? err.message : String(err));
    }
  };

  const handleShieldAction = async () => {
    setActionNotice(null);
    if (!pool.initialized) {
      setActionNotice("Initialize your Shielded Well session first.");
      return;
    }
    try {
      if (actionTab === "deposit") {
        await pool.deposit(token, amount);
      } else {
        await pool.swapAndDeposit({
          inputToken: swapFromToken,
          depositToken: "USDT",
          depositAmount: amount,
        });
      }
    } catch (err) {
      setActionNotice(err instanceof Error ? err.message : String(err));
    }
  };

  const handleExportBackup = async () => {
    setBackupNotice(null);
    if (!pool.initialized) {
      setBackupNotice("Initialize your Shielded Well before exporting notes.");
      return;
    }
    try {
      const envelope = await pool.exportEncryptedBackup(passphrase);
      const blob = new Blob([JSON.stringify(envelope, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `stillwell-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      setBackupNotice(
        "Encrypted backup downloaded (XChaCha20-Poly1305 + scrypt). Store it safely with your passphrase.",
      );
    } catch (err) {
      setBackupNotice(err instanceof Error ? err.message : String(err));
    }
  };

  const handleImportBackup = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    setBackupNotice(null);
    const file = event.target.files?.[0];
    if (!file) return;
    if (!pool.initialized) {
      setBackupNotice("Initialize your Shielded Well before importing notes.");
      event.target.value = "";
      return;
    }
    try {
      const text = await file.text();
      const envelope = JSON.parse(text) as SealedEnvelope;
      const synced = await pool.importEncryptedBackup(envelope, passphrase);
      setBackupNotice(`Restored backup and synced ${synced.length} note(s).`);
    } catch (err) {
      setBackupNotice(err instanceof Error ? err.message : String(err));
    } finally {
      event.target.value = "";
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Navbar />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-8 pb-2 sm:px-6 sm:py-10">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight text-stone-900 sm:text-4xl">
              My Shielded Well
            </h1>
            <p className="mt-1.5 text-sm text-stone-600 sm:text-base">
              Manage shielded balances, ASP note status, RelaySwaps funding,
              and encrypted local backups.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {pool.initialized ? (
              <button
                type="button"
                onClick={() => pool.discoverNotes()}
                className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-[13px] font-semibold text-stone-800 ring-1 ring-stone-950/12 shadow-2xs transition-all hover:bg-[#f7f6f4]"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Sync ASP notes
              </button>
            ) : (
              <button
                type="button"
                onClick={handleInit}
                disabled={pool.initializing || !isConnected}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#c2410c] px-4 py-2 text-[13px] font-semibold text-white shadow-[0_1px_2px_rgba(194,65,12,0.28),inset_0_1px_0_rgba(255,255,255,0.2)] transition-all hover:bg-[#9a3412] disabled:cursor-not-allowed disabled:bg-stone-100 disabled:text-stone-500 disabled:shadow-none disabled:ring-1 disabled:ring-inset disabled:ring-stone-950/10"
              >
                <KeyRound className="h-3.5 w-3.5" />
                {pool.initializing
                  ? "Deriving keys…"
                  : isConnected
                    ? "Initialize Shielded Well"
                    : "Connect wallet first"}
              </button>
            )}
          </div>
        </div>

        {/* Structured Readiness Diagnostics Card (replaces flat yellow alert box) */}
        {!pool.readiness.ready && (
          <Callout
            tone="config"
            className="mt-6"
            title="Environment configuration required for live on-chain submission"
            badge={
              <StatusBadge tone="warning" dot>
                {pool.readiness.missing.length} env vars pending
              </StatusBadge>
            }
            action={
              <StatusBadge tone="verified" dot>
                Circuits ready (/circuits)
              </StatusBadge>
            }
          >
            Set{" "}
            {pool.readiness.missing.map((key, i) => (
              <span key={key}>
                {i > 0 && " and "}
                <CodeChip>{key}</CodeChip>
              </span>
            ))}{" "}
            inside <CodeChip>frontend/.env.local</CodeChip> to broadcast live
            Privacy Pools v2 transactions on BNB Chain (56).
          </Callout>
        )}

        {/* Balances Overview */}
        <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl bg-white p-5 ring-1 ring-stone-950/[0.08] shadow-[0_1px_3px_rgba(28,25,23,0.04)]">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[13px] font-medium text-stone-500">
                ASP active notes
              </p>
              <StatusBadge
                tone={
                  pool.notesSummary.active.length > 0 ? "verified" : "neutral"
                }
                dot
                pulse={pool.notesSummary.active.length > 0}
              >
                {pool.notesSummary.active.length > 0 ? "Ready" : "Idle"}
              </StatusBadge>
            </div>
            <p className="mt-2.5 font-mono text-3xl font-semibold text-teal-800 tabular-nums">
              {pool.notesSummary.active.length}
            </p>
            <p className="mt-1 text-[13px] text-stone-500">Ready for private gifts</p>
          </div>
          <div className="rounded-2xl bg-white p-5 ring-1 ring-stone-950/[0.08] shadow-[0_1px_3px_rgba(28,25,23,0.04)]">
            <p className="text-[13px] font-medium text-stone-500">
              Pending ASP review
            </p>
            <p className="mt-2.5 font-mono text-3xl font-semibold text-stone-900 tabular-nums">
              {pool.notesSummary.pending.length}
            </p>
            <p className="mt-1 text-[13px] text-stone-500">Waiting for root update</p>
          </div>
          <div className="rounded-2xl bg-white p-5 ring-1 ring-stone-950/[0.08] shadow-[0_1px_3px_rgba(28,25,23,0.04)]">
            <p className="text-[13px] font-medium text-stone-500">
              ppUSDT yield mode
            </p>
            <p className="mt-2.5 inline-flex items-center gap-1.5 text-[15px] font-semibold text-stone-900">
              <Droplets className="h-4 w-4 text-teal-600" />
              {pool.hasYieldSupport ? "Active on relayer" : "Awaiting relayer"}
            </p>
            <p className="mt-1 text-[13px] text-stone-500">Aave-backed shares</p>
          </div>
          <div className="rounded-2xl bg-white p-5 ring-1 ring-stone-950/[0.08] shadow-[0_1px_3px_rgba(28,25,23,0.04)]">
            <p className="text-[13px] font-medium text-stone-500">
              Connected wallet
            </p>
            <p className="mt-2.5 font-mono text-[15px] font-semibold text-stone-900 tabular-nums">
              {address ? truncateAddress(address) : "Not connected"}
            </p>
            <p className="mt-1 text-[13px] text-stone-500">
              Chain ID {pool.readiness.config.chainId}
            </p>
          </div>
        </section>

        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          {/* Left: Deposit / Swap Actions + Notes */}
          <div className="min-w-0 space-y-6 lg:col-span-7">
            <section className="rounded-2xl bg-white p-6 ring-1 ring-stone-950/[0.08] shadow-[0_1px_3px_rgba(28,25,23,0.04)]">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-lg font-semibold text-stone-900">
                  Add clean funds to your well
                </h2>
                <SlidingTabs
                  layoutId="patron-add-funds-mode"
                  value={actionTab}
                  onChange={setActionTab}
                  options={[
                    { value: "deposit", label: "Direct shield" },
                    {
                      value: "swap",
                      label: "RelaySwaps",
                      icon: <ArrowRightLeft className="h-3 w-3" />,
                    },
                  ]}
                />
              </div>

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                {actionTab === "deposit" ? (
                  <div>
                    <label className="block text-[13px] font-medium text-stone-700">
                      Asset to shield
                    </label>
                    <div className="mt-1.5 grid grid-cols-3 gap-1.5">
                      {SUPPORTED_TOKEN_LIST.map((t) => (
                        <button
                          key={t.symbol}
                          type="button"
                          onClick={() => setToken(t.symbol)}
                          className={`rounded-md border py-2 text-[13px] font-medium ${
                            token === t.symbol
                              ? "border-stone-900 bg-stone-900 text-white"
                              : "border-stone-200 text-stone-700 hover:bg-[#f7f6f4]"
                          }`}
                        >
                          {t.symbol}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div>
                    <label className="block text-[13px] font-medium text-stone-700">
                      Input asset → Shielded USDT
                    </label>
                    <div className="mt-1.5 grid grid-cols-2 gap-1.5">
                      {(["BNB", "FDUSD"] as const).map((t) => (
                        <button
                          key={t}
                          type="button"
                          onClick={() => setSwapFromToken(t)}
                          className={`rounded-md border py-2 text-[13px] font-medium ${
                            swapFromToken === t
                              ? "border-stone-900 bg-stone-900 text-white"
                              : "border-stone-200 text-stone-700 hover:bg-[#f7f6f4]"
                          }`}
                        >
                          {t} → USDT
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div>
                  <label
                    htmlFor="patron-amount"
                    className="block text-[13px] font-medium text-stone-700"
                  >
                    Amount (standard tiers recommended)
                  </label>
                  <input
                    id="patron-amount"
                    type="number"
                    min="0.01"
                    step="any"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="no-spinner mt-1.5 w-full rounded-md border border-stone-200 px-3 py-2 font-mono text-[15px] text-stone-900 focus:border-[#c2410c] focus:outline-none tabular-nums"
                  />
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {STANDARD_PRIVACY_TIERS.map((tier) => (
                      <button
                        key={tier}
                        type="button"
                        onClick={() => setAmount(String(tier))}
                        className="rounded border border-stone-200 px-2.5 py-1 font-mono text-xs text-stone-600 hover:bg-[#f7f6f4] tabular-nums"
                      >
                        ${tier}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={handleShieldAction}
                className="mt-5 w-full rounded-xl bg-[#c2410c] px-4 py-2.5 text-[15px] font-semibold text-white shadow-[0_1px_2px_rgba(194,65,12,0.28),inset_0_1px_0_rgba(255,255,255,0.2)] transition-all hover:bg-[#9a3412] active:scale-[0.99]"
              >
                {actionTab === "deposit"
                  ? `Shield ${amount} ${token}`
                  : `Swap ${swapFromToken} and shield ${amount} USDT`}
              </button>

              {actionNotice && (
                <Callout tone="info" className="mt-3.5">
                  {actionNotice}
                </Callout>
              )}

              <div className="mt-4">
                <ZkProofStepper progress={pool.proofProgress} />
              </div>
            </section>

            {/* Notes List */}
            <section className="rounded-2xl bg-white p-6 ring-1 ring-stone-950/[0.08] shadow-[0_1px_3px_rgba(28,25,23,0.04)]">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-lg font-semibold text-stone-900">
                  Shielded notes ledger
                </h2>
                <StatusBadge
                  tone={pool.notes.length > 0 ? "verified" : "neutral"}
                  dot
                  count={pool.notes.length}
                >
                  Synced
                </StatusBadge>
              </div>
              {pool.notes.length === 0 ? (
                <div className="mt-4 rounded-xl border border-dashed border-stone-300 bg-[#f7f6f4]/50 p-6 text-center">
                  <ShieldCheck className="mx-auto h-6 w-6 text-stone-400" />
                  <p className="mt-2 text-[15px] font-medium text-stone-700">
                    No synced notes yet
                  </p>
                  <p className="mt-1 text-[13px] text-stone-500">
                    Initialize your Shielded Well and deposit BNB, FDUSD, or
                    USDT to track ASP approval status here.
                  </p>
                </div>
              ) : (
                <ul className="mt-4 divide-y divide-stone-100">
                  {pool.notes.map((note, idx) => (
                    <li
                      key={`${String(note.commitment)}-${idx}`}
                      className="flex flex-wrap items-center justify-between gap-2 py-3 text-[13px]"
                    >
                      <div className="min-w-0">
                        <p className="font-mono font-medium text-stone-900 tabular-nums">
                          {truncateAddress(String(note.commitment), 10, 6)}
                        </p>
                        <p className="mt-0.5 font-mono text-stone-500 tabular-nums">
                          Token: {truncateAddress(String(note.tokenId))}
                        </p>
                      </div>
                      <StatusBadge
                        tone={
                          String(note.status) === "ACTIVE"
                            ? "verified"
                            : String(note.status) === "PENDING"
                              ? "warning"
                              : "neutral"
                        }
                        dot
                      >
                        {String(note.status)}
                      </StatusBadge>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>

          {/* Right: Encrypted Backup + Local Activity */}
          <div className="min-w-0 space-y-6 lg:col-span-5">
            <section className="rounded-2xl bg-[#f7f6f4] p-6 ring-1 ring-inset ring-stone-950/[0.06]">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-lg font-semibold text-stone-900">
                  Encrypted note backup
                </h2>
                <StatusBadge tone="neutral">AEAD</StatusBadge>
              </div>
              <p className="mt-1 text-[13px] leading-relaxed text-stone-600">
                Export or restore your shielded state locally using{" "}
                <CodeChip>XChaCha20-Poly1305</CodeChip> + scrypt from the
                Privacy Pools v2 SDK. Your passphrase never leaves your browser.
              </p>

              <div className="mt-4">
                <label
                  htmlFor="backup-pass"
                  className="block text-[13px] font-medium text-stone-700"
                >
                  Encryption passphrase (min. 8 chars)
                </label>
                <input
                  id="backup-pass"
                  type="password"
                  value={passphrase}
                  onChange={(e) => setPassphrase(e.target.value)}
                  placeholder="Enter a strong passphrase"
                  className="mt-1.5 w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-[15px] text-stone-900 focus:border-stone-900 focus:outline-none"
                />
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={handleExportBackup}
                  className="inline-flex items-center justify-center gap-1.5 rounded-md bg-stone-900 px-3 py-2 text-[13px] font-semibold text-white hover:bg-stone-800"
                >
                  <Download className="h-3.5 w-3.5" />
                  Export backup
                </button>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center justify-center gap-1.5 rounded-md border border-stone-300 bg-white px-3 py-2 text-[13px] font-semibold text-stone-800 hover:bg-stone-50"
                >
                  <Upload className="h-3.5 w-3.5" />
                  Import backup
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="application/json"
                  onChange={handleImportBackup}
                  className="hidden"
                />
              </div>

              {backupNotice && (
                <Callout tone="info" className="mt-3.5">
                  {backupNotice}
                </Callout>
              )}
            </section>

            <section className="rounded-2xl bg-white p-6 ring-1 ring-stone-950/[0.08] shadow-[0_1px_3px_rgba(28,25,23,0.04)]">
              <h2 className="text-lg font-semibold text-stone-900">
                Recent patronage log
              </h2>
              {records.length === 0 ? (
                <p className="mt-3 text-[13px] text-stone-500">
                  No local patronage records yet. Visit{" "}
                  <Link
                    href="/"
                    className="font-medium text-[#c2410c] hover:underline"
                  >
                    Explore campaigns
                  </Link>{" "}
                  to support a project.
                </p>
              ) : (
                <ul className="mt-3 divide-y divide-stone-100">
                  {records.slice(0, 8).map((rec) => (
                    <li key={rec.id} className="py-2.5 text-[13px]">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-medium text-stone-900">
                          {rec.campaignTitle}
                        </span>
                        <span className="font-mono text-teal-800 tabular-nums">
                          {rec.amountDisplay}
                        </span>
                      </div>
                      <p className="mt-0.5 text-stone-500">
                        {rec.mode} · {rec.status}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
