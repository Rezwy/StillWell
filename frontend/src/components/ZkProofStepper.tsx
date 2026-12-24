"use client";

import { useState } from "react";
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  Loader2,
  AlertCircle,
  ExternalLink,
} from "@/components/icons";
import type { ProofProgress, ProofStage } from "@/hooks/usePoolSession";
import { BNB_DEPLOYMENT, BNB_EXTRA_CONTRACTS } from "@/lib/privacy-pools";
import { SDK_PACKAGE_LABEL } from "@/lib/constants";
import { truncateAddress } from "@/lib/tokens";
import { BorderBeam } from "@/components/ui/BorderBeam";

const STAGES: { key: Exclude<ProofStage, "idle" | "error" | "confirmed">; label: string }[] = [
  { key: "generating_proof", label: "Generating Groth16 proof (local)" },
  { key: "checking_asp", label: "Checking ASP approved root" },
  { key: "confirming_chain", label: "Confirmed on BNB Chain" },
];

function stageIndex(stage: ProofStage): number {
  if (stage === "generating_proof") return 0;
  if (stage === "checking_asp") return 1;
  if (stage === "confirming_chain") return 2;
  if (stage === "confirmed") return 3;
  return -1;
}

export function ZkProofStepper({
  progress,
  compact = false,
}: {
  progress: ProofProgress;
  compact?: boolean;
}) {
  const [drawerOpen, setDrawerOpen] = useState(false);

  if (progress.stage === "idle" && !compact) {
    return (
      <div className="w-full min-w-0 overflow-hidden rounded-lg border border-stone-200 bg-[#f7f6f4] px-3.5 py-2.5">
        <button
          type="button"
          onClick={() => setDrawerOpen((v) => !v)}
          className="flex w-full items-center justify-between text-left text-[13px] font-medium text-stone-700"
        >
          <span>Technical proof details</span>
          {drawerOpen ? (
            <ChevronUp className="h-3.5 w-3.5 text-stone-500" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5 text-stone-500" />
          )}
        </button>
        {drawerOpen && <TechnicalProofDrawerContent progress={progress} />}
      </div>
    );
  }

  if (progress.stage === "idle") return null;

  const activeIdx = stageIndex(progress.stage);
  const isWorking =
    progress.stage === "generating_proof" ||
    progress.stage === "checking_asp" ||
    progress.stage === "confirming_chain";

  return (
    <div
      className={`relative w-full min-w-0 overflow-hidden rounded-xl bg-white p-4 shadow-[0_1px_3px_rgba(28,25,23,0.04)] ring-1 ${
        progress.stage === "error"
          ? "ring-red-500/25"
          : progress.stage === "confirmed"
            ? "ring-[#6b9980]/35"
            : "ring-stone-950/[0.08]"
      }`}
    >
      <BorderBeam active={isWorking} />
      {progress.stage === "error" && (
        <span
          aria-hidden="true"
          className="absolute inset-y-3 left-0 w-[3px] rounded-r-full bg-red-600"
        />
      )}
      {progress.stage === "confirmed" && (
        <span
          aria-hidden="true"
          className="absolute inset-y-3 left-0 w-[3px] rounded-r-full bg-[#6b9980]"
        />
      )}

      <div className="relative z-10">
        <div className="flex items-center justify-between gap-2">
          <p className="text-sm font-semibold text-stone-900">
            {progress.operation || "Privacy operation"}
          </p>
          <span className="text-xs font-medium text-stone-500">
            {progress.stage === "confirmed"
              ? "Complete"
              : progress.stage === "error"
                ? "Action halted"
                : "In progress"}
          </span>
        </div>

        <ol className="mt-3 space-y-2">
          {STAGES.map((step, idx) => {
            const done = progress.stage === "confirmed" || activeIdx > idx;
            const current = progress.stage !== "error" && activeIdx === idx;
            return (
              <li key={step.key} className="flex items-center gap-2 text-[13px]">
                {done ? (
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#6b9980]" />
                ) : current ? (
                  <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin text-[#c2410c]" />
                ) : (
                  <Circle className="h-3.5 w-3.5 shrink-0 text-stone-300" />
                )}
                <span
                  className={
                    done
                      ? "font-medium text-stone-900"
                      : current
                        ? "animate-text-shimmer font-semibold"
                        : "text-stone-500"
                  }
                >
                  {idx + 1}. {step.label}
                </span>
              </li>
            );
          })}
        </ol>

        {progress.message && (
          <p
            className={`mt-2.5 flex items-start gap-1.5 text-[13px] leading-relaxed ${
              progress.stage === "error" ? "text-red-800" : "text-stone-600"
            }`}
          >
            {progress.stage === "error" && (
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            )}
            <span>{progress.message}</span>
          </p>
        )}

        {progress.txHash && (
          <a
            href={`https://bscscan.com/tx/${progress.txHash}`}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 inline-flex items-center gap-1 font-mono text-xs font-medium text-[#c2410c] hover:underline"
          >
            View on BscScan
            <ExternalLink className="h-3 w-3" />
          </a>
        )}

        <div className="mt-3 border-t border-stone-200/80 pt-2">
          <button
            type="button"
            onClick={() => setDrawerOpen((v) => !v)}
            className="flex w-full items-center justify-between text-left text-xs font-medium text-stone-600 hover:text-stone-900"
          >
            <span>Technical proof details</span>
            {drawerOpen ? (
              <ChevronUp className="h-3 w-3" />
            ) : (
              <ChevronDown className="h-3 w-3" />
            )}
          </button>
          {drawerOpen && <TechnicalProofDrawerContent progress={progress} />}
        </div>
      </div>
    </div>
  );
}

function TechnicalProofDrawerContent({ progress }: { progress: ProofProgress }) {
  return (
    <dl className="mt-2.5 space-y-2 font-mono text-xs text-stone-600 tabular-nums sm:space-y-1.5">
      <div className="flex flex-col gap-0.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
        <dt className="shrink-0 text-stone-500">SDK</dt>
        <dd className="min-w-0 break-all text-stone-800 sm:truncate">
          {SDK_PACKAGE_LABEL}
        </dd>
      </div>
      <div className="flex flex-col gap-0.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
        <dt className="shrink-0 text-stone-500">Proving</dt>
        <dd className="min-w-0 text-stone-800 sm:truncate">
          Groth16 (ppv2-ceremony)
        </dd>
      </div>
      <div className="flex flex-col gap-0.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
        <dt className="shrink-0 text-stone-500">Artifacts</dt>
        <dd className="min-w-0 text-stone-800 sm:truncate">
          /circuits (SHA-256 verified)
        </dd>
      </div>
      <div className="flex flex-col gap-0.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
        <dt className="shrink-0 text-stone-500">PoolVault</dt>
        <dd className="min-w-0 text-stone-800" title={BNB_DEPLOYMENT.poolAddress}>
          {truncateAddress(BNB_DEPLOYMENT.poolAddress, 8, 6)}
        </dd>
      </div>
      <div className="flex flex-col gap-0.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
        <dt className="shrink-0 text-stone-500">ASPRegistry</dt>
        <dd
          className="min-w-0 text-stone-800"
          title={BNB_DEPLOYMENT.aspRegistryAddress}
        >
          {truncateAddress(BNB_DEPLOYMENT.aspRegistryAddress, 8, 6)}
        </dd>
      </div>
      <div className="flex flex-col gap-0.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
        <dt className="shrink-0 text-stone-500">PrivacyPoolRelay</dt>
        <dd
          className="min-w-0 text-stone-800"
          title={BNB_EXTRA_CONTRACTS.privacyPoolRelay}
        >
          {truncateAddress(BNB_EXTRA_CONTRACTS.privacyPoolRelay, 8, 6)}
        </dd>
      </div>
      {progress.txHash && (
        <div className="flex flex-col gap-0.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
          <dt className="shrink-0 text-stone-500">Tx Hash</dt>
          <dd className="min-w-0 text-stone-800" title={progress.txHash}>
            {truncateAddress(progress.txHash, 8, 6)}
          </dd>
        </div>
      )}
    </dl>
  );
}
