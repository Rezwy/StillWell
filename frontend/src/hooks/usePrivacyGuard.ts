"use client";

import { useMemo } from "react";
import {
  evaluatePrivacyGuard,
  type PrivacyGuardInput,
  type PrivacyGuardResult,
} from "@/lib/privacy-guard";

export function usePrivacyGuard(input: PrivacyGuardInput): PrivacyGuardResult {
  return useMemo(
    () =>
      evaluatePrivacyGuard({
        amountUsd: input.amountUsd,
        minutesSinceDeposit: input.minutesSinceDeposit,
        recipientAddress: input.recipientAddress,
        depositorAddress: input.depositorAddress,
        useRelayer: input.useRelayer,
        batchClaim: input.batchClaim,
      }),
    [
      input.amountUsd,
      input.minutesSinceDeposit,
      input.recipientAddress,
      input.depositorAddress,
      input.useRelayer,
      input.batchClaim,
    ],
  );
}
