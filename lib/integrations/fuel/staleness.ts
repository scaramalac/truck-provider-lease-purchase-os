// Fuel-feed freshness bindings — the shared staleness state machine from
// lib/integrations/eld/staleness.ts parameter-bound with fuel-specific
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

// Fuel positions decay slower than ELD positions — fuel cards settle daily,
// not minute-by-minute. Fresh within the day; aging to three days; beyond stale.
export const FUEL_STALENESS_THRESHOLDS_MS = {
  freshWithinMs: 24 * 60 * 60 * 1000,
  agingWithinMs: 3 * 24 * 60 * 60 * 1000,
} as const;

export type FuelFeedState = EldFeedState;
export type FuelFeedMachine = EldFeedMachine;
export type FuelComplianceView = EldComplianceView;
export type FuelTransitionVerdict = EldTransitionVerdict;

export function initialFuelFeedMachine(): FuelFeedMachine {
  return initialEldFeedMachine();
}

export function deriveFuelEvidenceState(input: {
  extractionTimestamp: string | null | undefined;
  nowMs: number;
}): FuelFeedState {
  return deriveEldEvidenceState({
    extractionTimestamp: input.extractionTimestamp,
    nowMs: input.nowMs,
    freshWithinMs: FUEL_STALENESS_THRESHOLDS_MS.freshWithinMs,
    agingWithinMs: FUEL_STALENESS_THRESHOLDS_MS.agingWithinMs,
  });
}

export function transitionFuelFeedMachine(input: {
  machine: FuelFeedMachine;
  extractionTimestamp: string | null | undefined;
  nowMs: number;
}): FuelTransitionVerdict {
  return transitionEldFeedMachine({
    machine: input.machine,
    extractionTimestamp: input.extractionTimestamp,
    nowMs: input.nowMs,
    freshWithinMs: FUEL_STALENESS_THRESHOLDS_MS.freshWithinMs,
    agingWithinMs: FUEL_STALENESS_THRESHOLDS_MS.agingWithinMs,
  });
}

export function deriveFuelComplianceView(machine: FuelFeedMachine): FuelComplianceView {
  return deriveEldComplianceView(machine);
}
