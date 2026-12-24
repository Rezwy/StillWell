import { isStandardPrivacyTier } from "./tokens";

export type RiskSeverity = "low" | "medium" | "high";

export interface PrivacyGuardInput {
  amountUsd: number;
  /** Minutes elapsed since the most recent shielded deposit */
  minutesSinceDeposit: number | null;
  /** Address receiving the withdrawal */
  recipientAddress: string;
  /** Connected patron/depositor address (if available) */
  depositorAddress?: string;
  /** Whether payout is routed through PrivacyPoolRelay to a fresh wallet */
  useRelayer: boolean;
  /** Whether user acknowledged network-level IP/RPC metadata disclosure */
  batchClaim?: boolean;
}

export interface PrivacyGuardCheck {
  id: "amount" | "timing" | "address" | "relayer" | "network";
  label: string;
  severity: RiskSeverity;
  detail: string;
  mitigation: string;
}

export interface PrivacyGuardResult {
  /** 0 (weakest) to 100 (strongest practical privacy) */
  score: number;
  level: "Strong" | "Moderate" | "Weak" | "Pending";
  isIncomplete: boolean;
  checks: PrivacyGuardCheck[];
}

export function evaluatePrivacyGuard(
  input: PrivacyGuardInput,
): PrivacyGuardResult {
  const checks: PrivacyGuardCheck[] = [];
  let score = 100;
  let isIncomplete = false;

  // 1. Amount correlation check
  if (input.amountUsd > 0 && isStandardPrivacyTier(input.amountUsd)) {
    checks.push({
      id: "amount",
      label: "Standard privacy tier",
      severity: "low",
      detail: `$${input.amountUsd} matches a common denomination tier.`,
      mitigation: "Shared tier blends into a larger anonymity set.",
    });
  } else if (input.amountUsd > 0) {
    const isExactCents = !Number.isInteger(input.amountUsd);
    score -= isExactCents ? 30 : 18;
    checks.push({
      id: "amount",
      label: isExactCents
        ? "Unique decimal amount risk"
        : "Non-standard amount",
      severity: isExactCents ? "high" : "medium",
      detail: isExactCents
        ? `$${input.amountUsd} has distinctive decimals that can correlate deposit and withdrawal on BscScan.`
        : `$${input.amountUsd} is outside StillWell's standard tiers ($10, $25, $50, $100, $250).`,
      mitigation:
        "Use a standard tier or withdraw only a partial/batched amount.",
    });
  } else {
    isIncomplete = true;
    score -= 20;
    checks.push({
      id: "amount",
      label: "Amount not selected",
      severity: "medium",
      detail: "Choose a standard tier ($10, $25, $50, $100, $250).",
      mitigation: "Standard tiers reduce amount-correlation exposure.",
    });
  }

  // 2. Timing correlation check
  if (input.minutesSinceDeposit === null) {
    score -= 15;
    checks.push({
      id: "timing",
      label: "Timing window unknown",
      severity: "medium",
      detail: "No recent local deposit timestamp recorded in this session.",
      mitigation:
        "Wait for additional pool deposits before claiming if privacy-sensitive.",
    });
  } else if (input.minutesSinceDeposit < 30) {
    score -= 25;
    checks.push({
      id: "timing",
      label: "Too soon after deposit",
      severity: "high",
      detail: `Only ${Math.max(1, Math.floor(input.minutesSinceDeposit))} min elapsed since deposit.`,
      mitigation:
        "Wait longer (ideally hours/days or weekly batch) so other deposits enter the pool.",
    });
  } else if (input.minutesSinceDeposit < 24 * 60) {
    score -= 10;
    checks.push({
      id: "timing",
      label: "Short delay window",
      severity: "medium",
      detail: `${Math.floor(input.minutesSinceDeposit / 60)}h elapsed since deposit.`,
      mitigation:
        "Acceptable for routine demos; longer delays strengthen anonymity set.",
    });
  } else {
    checks.push({
      id: "timing",
      label: "Healthy delay window",
      severity: "low",
      detail: `${Math.floor(input.minutesSinceDeposit / (60 * 24))}d+ elapsed since deposit.`,
      mitigation: "Time gap significantly reduces deposit-to-claim correlation.",
    });
  }

  // 3. Address reuse check
  const normalizedRecipient = input.recipientAddress.trim().toLowerCase();
  const normalizedDepositor = input.depositorAddress?.trim().toLowerCase();
  if (
    normalizedRecipient &&
    normalizedDepositor &&
    normalizedRecipient === normalizedDepositor
  ) {
    score -= 35;
    checks.push({
      id: "address",
      label: "Address reuse detected",
      severity: "high",
      detail:
        "Withdrawal address matches the connected patron wallet, breaking unlinkability.",
      mitigation: "Use a brand-new recipient address with 0 BNB history.",
    });
  } else if (normalizedRecipient && normalizedRecipient.length === 42) {
    checks.push({
      id: "address",
      label: "Fresh / distinct recipient",
      severity: "low",
      detail: "Recipient address differs from the connected wallet.",
      mitigation:
        "Avoid funding gas into this address from any doxxed personal wallet.",
    });
  } else {
    isIncomplete = true;
    score -= 20;
    checks.push({
      id: "address",
      label: "Recipient address pending",
      severity: "medium",
      detail: "Enter a valid 42-character fresh destination address for payout.",
      mitigation: "Generate a clean wallet solely for receiving clean grants.",
    });
  }

  // 4. Relayer usage check
  if (input.useRelayer) {
    checks.push({
      id: "relayer",
      label: "PrivacyPoolRelay enabled",
      severity: "low",
      detail:
        "Relayer pays BNB gas so a 0 BNB fresh wallet can claim cleanly.",
      mitigation: "Prevents gas-funding link from a personal wallet.",
    });
  } else {
    score -= 20;
    checks.push({
      id: "relayer",
      label: "Self-submitted withdrawal",
      severity: "medium",
      detail:
        "Paying gas directly requires BNB in the claim wallet, which may leak source identity.",
      mitigation: "Enable PrivacyPoolRelay for zero-gas fresh wallet claims.",
    });
  }

  // 5. Honest network metadata disclosure (always deducts while IP/RPC proxy isn't built in)
  score -= 8;
  checks.push({
    id: "network",
    label: "Network metadata (IP / RPC)",
    severity: "medium",
    detail:
      "Public RPC nodes and relayers can observe the browser's IP address.",
    mitigation:
      "Use a VPN/Tor for sensitive grants; RPC privacy proxies are on StillWell's roadmap.",
  });

  const clamped = Math.max(0, Math.min(100, score));
  const level: PrivacyGuardResult["level"] =
    isIncomplete && clamped >= 50
      ? "Pending"
      : clamped >= 80
        ? "Strong"
        : clamped >= 50
          ? "Moderate"
          : "Weak";

  return { score: clamped, level, isIncomplete, checks };
}
