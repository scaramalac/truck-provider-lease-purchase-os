// Finance-feed freshness bindings — the shared staleness state machine from
// lib/integrations/eld/staleness.ts parameter-bound with finance-specific
// thresholds. CO21-A: the machine itself is NOT duplicated here — the round-5
// machine was extended with threshold pass-through precisely so feed kinds
// bind their decay regime rather than parallel-building. The relabeling threat
// is identical across feed kinds; one machine carries the security invariant.

import {
  deriveEldComplianceView,
  deriveEldEvidenceState,
  initialEldFeedMachine,
  transitionEldFeedMachine,
  type EldComplianceView,
  type EldFeedMachine,
  type EldFeedState,
  type EldTransitionVerdict,
} from '@/lib/integrations/eld/staleness';

// Factoring positions settle on banking-day cadence. Fresh within twelve
// hours; aging to two days; beyond stale.
export const FINANCE_STALENESS_THRESHOLDS_MS = {
  freshWithinMs: 12 * 60 * 60 * 1000,
  agingWithinMs: 2 * 24 * 60 * 60 * 1000,
} as const;

export type FinanceFeedState = EldFeedState;
export type FinanceFeedMachine = EldFeedMachine;
export type FinanceComplianceView = EldComplianceView;
export type FinanceTransitionVerdict = EldTransitionVerdict;

export function initialFinanceFeedMachine(): FinanceFeedMachine {
  return initialEldFeedMachine();
}

export function deriveFinanceEvidenceState(input: {
  extractionTimestamp: string | null | undefined;
  nowMs: number;
}): FinanceFeedState {
  return deriveEldEvidenceState({
    extractionTimestamp: input.extractionTimestamp,
    nowMs: input.nowMs,
    freshWithinMs: FINANCE_STALENESS_THRESHOLDS_MS.freshWithinMs,
    agingWithinMs: FINANCE_STALENESS_THRESHOLDS_MS.agingWithinMs,
  });
}

export function transitionFinanceFeedMachine(input: {
  machine: FinanceFeedMachine;
  extractionTimestamp: string | null | undefined;
  nowMs: number;
}): FinanceTransitionVerdict {
  return transitionEldFeedMachine({
    machine: input.machine,
    extractionTimestamp: input.extractionTimestamp,
    nowMs: input.nowMs,
    freshWithinMs: FINANCE_STALENESS_THRESHOLDS_MS.freshWithinMs,
    agingWithinMs: FINANCE_STALENESS_THRESHOLDS_MS.agingWithinMs,
  });
}

export function deriveFinanceComplianceView(machine: FinanceFeedMachine): FinanceComplianceView {
  return deriveEldComplianceView(machine);
}
