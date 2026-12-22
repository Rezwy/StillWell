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
  AlertTriangle,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ZkProofStepper } from "@/components/ZkProofStepper";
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

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-stone-900">
              My Shielded Well
            </h1>
            <p className="mt-1 text-sm text-stone-600">
              Manage shielded balances, ASP note status, RelaySwaps funding,
              and encrypted local backups.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {pool.initialized ? (
              <button
                type="button"
                onClick={() => pool.discoverNotes()}
                className="inline-flex items-center gap-1.5 rounded-md border border-stone-300 bg-white px-3.5 py-2 text-xs font-medium text-stone-800 hover:bg-[#f7f6f4]"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Sync ASP notes
              </button>
            ) : (
              <button
                type="button"
                onClick={handleInit}
                disabled={pool.initializing || !isConnected}
                className="inline-flex items-center gap-1.5 rounded-md bg-[#c2410c] px-4 py-2 text-xs font-semibold text-white hover:bg-[#9a3412] disabled:opacity-50"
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

        {/* Readiness Banner */}
        {!pool.readiness.ready && (
          <div className="mt-6 flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <div>
              <p className="font-semibold">
                Live ASP / Relayer endpoints not yet configured
              </p>
              <p className="mt-1 text-amber-800">
                Add{" "}
                <span className="font-mono">
                  {pool.readiness.missing.join(", ")}
                </span>{" "}
                in <span className="font-mono">frontend/.env.local</span> to
                submit live Privacy Pools v2 transactions on BNB Chain (56).
                Verified ceremony circuits are already staged in{" "}
                <span className="font-mono">/circuits</span>.
              </p>
            </div>
          </div>
        )}

        {/* Balances Overview */}
        <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-stone-200 bg-white p-5">
            <p className="text-xs text-stone-500">ASP active notes</p>
            <p className="mt-2 font-mono text-2xl font-semibold text-teal-800 tabular-nums">
              {pool.notesSummary.active.length}
            </p>
            <p className="mt-1 text-xs text-stone-500">Ready for private gifts</p>
          </div>
          <div className="rounded-xl border border-stone-200 bg-white p-5">
            <p className="text-xs text-stone-500">Pending ASP review</p>
            <p className="mt-2 font-mono text-2xl font-semibold text-stone-900 tabular-nums">
              {pool.notesSummary.pending.length}
            </p>
            <p className="mt-1 text-xs text-stone-500">Waiting for root update</p>
          </div>
          <div className="rounded-xl border border-stone-200 bg-white p-5">
            <p className="text-xs text-stone-500">ppUSDT yield mode</p>
            <p className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-stone-900">
              <Droplets className="h-4 w-4 text-teal-600" />
              {pool.hasYieldSupport ? "Active on relayer" : "Awaiting relayer"}
            </p>
            <p className="mt-1 text-xs text-stone-500">Aave-backed shares</p>
          </div>
          <div className="rounded-xl border border-stone-200 bg-white p-5">
            <p className="text-xs text-stone-500">Connected wallet</p>
            <p className="mt-2 font-mono text-sm font-semibold text-stone-900 tabular-nums">
              {address ? truncateAddress(address) : "Not connected"}
            </p>
            <p className="mt-1 text-xs text-stone-500">
              Chain ID {pool.readiness.config.chainId}
            </p>
          </div>
        </section>

        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          {/* Left: Deposit / Swap Actions + Notes */}
          <div className="space-y-6 lg:col-span-7">
            <section className="rounded-xl border border-stone-200 bg-white p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-base font-semibold text-stone-900">
                  Add clean funds to your well
                </h2>
                <div className="inline-flex rounded-lg border border-stone-200 bg-[#f7f6f4] p-0.5">
                  <button
                    type="button"
                    onClick={() => setActionTab("deposit")}
                    className={`rounded-md px-3 py-1.5 text-xs font-medium ${
                      actionTab === "deposit"
                        ? "bg-white text-stone-900 shadow-xs"
                        : "text-stone-600"
                    }`}
                  >
                    Direct shield
                  </button>
                  <button
                    type="button"
                    onClick={() => setActionTab("swap")}
                    className={`inline-flex items-center gap-1 rounded-md px-3 py-1.5 text-xs font-medium ${
                      actionTab === "swap"
                        ? "bg-white text-stone-900 shadow-xs"
                        : "text-stone-600"
                    }`}
                  >
                    <ArrowRightLeft className="h-3 w-3" />
                    RelaySwaps
                  </button>
                </div>
              </div>

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                {actionTab === "deposit" ? (
                  <div>
                    <label className="block text-xs font-medium text-stone-700">
                      Asset to shield
                    </label>
                    <div className="mt-1.5 grid grid-cols-3 gap-1.5">
                      {SUPPORTED_TOKEN_LIST.map((t) => (
                        <button
                          key={t.symbol}
                          type="button"
                          onClick={() => setToken(t.symbol)}
                          className={`rounded-md border py-2 text-xs font-medium ${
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
                    <label className="block text-xs font-medium text-stone-700">
                      Input asset → Shielded USDT
                    </label>
                    <div className="mt-1.5 grid grid-cols-2 gap-1.5">
                      {(["BNB", "FDUSD"] as const).map((t) => (
                        <button
                          key={t}
                          type="button"
                          onClick={() => setSwapFromToken(t)}
                          className={`rounded-md border py-2 text-xs font-medium ${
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
                    className="block text-xs font-medium text-stone-700"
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
                    className="mt-1.5 w-full rounded-md border border-stone-200 px-3 py-2 font-mono text-sm text-stone-900 focus:border-[#c2410c] focus:outline-none tabular-nums"
                  />
                  <div className="mt-1.5 flex flex-wrap gap-1">
                    {STANDARD_PRIVACY_TIERS.map((tier) => (
                      <button
                        key={tier}
                        type="button"
                        onClick={() => setAmount(String(tier))}
                        className="rounded border border-stone-200 px-2 py-0.5 font-mono text-[11px] text-stone-600 hover:bg-[#f7f6f4] tabular-nums"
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
                className="mt-5 w-full rounded-md bg-[#c2410c] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#9a3412]"
              >
                {actionTab === "deposit"
                  ? `Shield ${amount} ${token}`
                  : `Swap ${swapFromToken} and shield ${amount} USDT`}
              </button>

              {actionNotice && (
                <p className="mt-3 text-xs text-stone-600">{actionNotice}</p>
              )}

              <div className="mt-4">
                <ZkProofStepper progress={pool.proofProgress} />
              </div>
            </section>

            {/* Notes List */}
            <section className="rounded-xl border border-stone-200 bg-white p-6">
              <h2 className="text-base font-semibold text-stone-900">
                Shielded notes ledger
              </h2>
              {pool.notes.length === 0 ? (
                <div className="mt-4 rounded-lg border border-dashed border-stone-300 bg-[#f7f6f4]/50 p-6 text-center">
                  <ShieldCheck className="mx-auto h-6 w-6 text-stone-400" />
                  <p className="mt-2 text-sm font-medium text-stone-700">
                    No synced notes yet
                  </p>
                  <p className="mt-1 text-xs text-stone-500">
                    Initialize your Shielded Well and deposit BNB, FDUSD, or
                    USDT to track ASP approval status here.
                  </p>
                </div>
              ) : (
                <ul className="mt-4 divide-y divide-stone-100">
                  {pool.notes.map((note, idx) => (
                    <li
                      key={`${String(note.commitment)}-${idx}`}
                      className="flex flex-wrap items-center justify-between gap-2 py-3 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="font-mono font-medium text-stone-900 tabular-nums">
                          {truncateAddress(String(note.commitment), 10, 6)}
                        </p>
                        <p className="mt-0.5 font-mono text-stone-500 tabular-nums">
                          Token: {truncateAddress(String(note.tokenId))}
                        </p>
                      </div>
                      <span
                        className={`rounded px-2 py-0.5 font-mono text-[11px] font-medium ${
                          String(note.status) === "ACTIVE"
                            ? "bg-teal-100 text-teal-900"
                            : String(note.status) === "PENDING"
                              ? "bg-amber-100 text-amber-900"
                              : "bg-stone-100 text-stone-700"
                        }`}
                      >
                        {String(note.status)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>

          {/* Right: Encrypted Backup + Local Activity */}
          <div className="space-y-6 lg:col-span-5">
            <section className="rounded-xl border border-stone-200 bg-[#f7f6f4] p-6">
              <h2 className="text-base font-semibold text-stone-900">
                Encrypted note backup
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-stone-600">
                Export or restore your shielded state locally using{" "}
                <span className="font-mono">XChaCha20-Poly1305</span> + scrypt
                from the Privacy Pools v2 SDK. Your passphrase never leaves your
                browser.
              </p>

              <div className="mt-4">
                <label
                  htmlFor="backup-pass"
                  className="block text-xs font-medium text-stone-700"
                >
                  Encryption passphrase (min. 8 chars)
                </label>
                <input
                  id="backup-pass"
                  type="password"
                  value={passphrase}
                  onChange={(e) => setPassphrase(e.target.value)}
                  placeholder="Enter a strong passphrase"
                  className="mt-1.5 w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 focus:border-stone-900 focus:outline-none"
                />
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={handleExportBackup}
                  className="inline-flex items-center justify-center gap-1.5 rounded-md bg-stone-900 px-3 py-2 text-xs font-semibold text-white hover:bg-stone-800"
                >
                  <Download className="h-3.5 w-3.5" />
                  Export backup
                </button>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center justify-center gap-1.5 rounded-md border border-stone-300 bg-white px-3 py-2 text-xs font-semibold text-stone-800 hover:bg-stone-50"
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
                <p className="mt-3 text-xs text-stone-700">{backupNotice}</p>
              )}
            </section>

            <section className="rounded-xl border border-stone-200 bg-white p-6">
              <h2 className="text-base font-semibold text-stone-900">
                Recent patronage log
              </h2>
              {records.length === 0 ? (
                <p className="mt-3 text-xs text-stone-500">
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
                    <li key={rec.id} className="py-2.5 text-xs">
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
