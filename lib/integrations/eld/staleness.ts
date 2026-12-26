// ELD staleness state machine — typed freshness with machine-checked transitions.
//
// The feed-freshness position of an ELD extraction is a four-state machine:
// fresh -> aging -> stale monotonically with clock advancement; refresh toward
// fresh only on strictly-newer extraction evidence; unknown whenever the
// extraction position is unattributable. Transitions are machine-checked: the
// machine carries the extraction timestamp its position rests on, and any
// transition is validated against BOTH the clock arithmetic AND extraction
// monotonicity. The central anti-manipulation property: old data may not be
// relabeled newer — a transition that would raise the freshness position on
// evidence no newer than what the machine already holds REFUSES.

export type EldFeedState = 'fresh' | 'aging' | 'stale' | 'unknown';

export const ELD_STALENESS_THRESHOLDS_MS = {
  freshWithinMs: 15 * 60 * 1000, // ELD positions decay fast — fifteen minutes fresh
  agingWithinMs: 4 * 60 * 60 * 1000, // aging to four hours; beyond is stale
} as const;

// The machine position: the freshness state PLUS the extraction position it
// rests on. Machines for feeds that have never been observed carry null
// extraction — the unknown state.
export type EldFeedMachine = {
  state: EldFeedState;
  extractionTimestamp: string | null;
};

export function initialEldFeedMachine(): EldFeedMachine {
  return { state: 'unknown', extractionTimestamp: null };
}

// Derivation from raw evidence to the state the evidence supports at a clock
// reading. Pure clock arithmetic — no machine position involved. unknown covers
// absent, unparseable, and future-dated positions: unattributable is never fresh.
export function deriveEldEvidenceState(input: {
  extractionTimestamp: string | null | undefined;
  nowMs: number;
  freshWithinMs?: number | undefined;
  agingWithinMs?: number | undefined;
}): EldFeedState {
  if (input.extractionTimestamp === null || input.extractionTimestamp === undefined) return 'unknown';
  const extractionMs = Date.parse(input.extractionTimestamp);
  if (!Number.isFinite(extractionMs)) return 'unknown';
  const ageMs = input.nowMs - extractionMs;
  if (ageMs < 0) return 'unknown'; // future-dated extraction: unattributable clock state
  const freshWithin = input.freshWithinMs ?? ELD_STALENESS_THRESHOLDS_MS.freshWithinMs;
  const agingWithin = input.agingWithinMs ?? ELD_STALENESS_THRESHOLDS_MS.agingWithinMs;
  if (ageMs <= freshWithin) return 'fresh';
  if (ageMs <= agingWithin) return 'aging';
  return 'stale';
}

const FRESHNESS_RANK: Record<EldFeedState, number> = { unknown: 0, stale: 1, aging: 2, fresh: 3 };

export type EldTransitionVerdict =
  | { kind: 'transition'; machine: EldFeedMachine; detail: string }
  | { kind: 'hold'; machine: EldFeedMachine; detail: string }
  | { kind: 'refused'; machine: EldFeedMachine; detail: string };

// Machine-checked transition. The verdict is total: every (machine, evidence)
// pair produces exactly one verdict, and no verdict ever raises freshness on
// non-newer extraction evidence.
//
// Cases:
//  1. evidence unattributable (unknown): the machine falls to unknown —
//     freshness positions cannot be held on evidence that cannot be attributed.
//  2. evidence extraction strictly newer than the machine's position: refresh
//     or re-derivation is legal — the machine adopts the evidence-derived state.
//  3. evidence extraction identical or OLDER than the machine's position: only
//     decay is legal (the same evidence ages with the clock). Any verdict that
//     would RAISE freshness on non-newer extraction REFUSES — that is exactly
//     the relabeling lie.
export function transitionEldFeedMachine(input: {
  machine: EldFeedMachine;
  extractionTimestamp: string | null | undefined;
  nowMs: number;
  /** Feed-specific decay regime. Defaults to the ELD regime; other feed kinds
      bind their own thresholds through this parameter rather than duplicating
      the machine (CO21-A — one freshness engine, parameter-bound per feed). */
  freshWithinMs?: number | undefined;
  agingWithinMs?: number | undefined;
}): EldTransitionVerdict {
  const machine = input.machine;
  const evidenceState = deriveEldEvidenceState({
    extractionTimestamp: input.extractionTimestamp,
    nowMs: input.nowMs,
    freshWithinMs: input.freshWithinMs,
    agingWithinMs: input.agingWithinMs,
  });

  // Case 1: evidence unattributable.
  if (evidenceState === 'unknown') {
    if (machine.state === 'unknown') {
      return { kind: 'hold', machine, detail: 'machine already unknown — nothing to attest' };
    }
    return {
      kind: 'transition',
      machine: { state: 'unknown', extractionTimestamp: null },
      detail: `evidence position unattributable — machine falls to unknown from ${machine.state}; freshness is never held on unattributable evidence`,
    };
  }

  const evidenceExtractionMs = Date.parse(input.extractionTimestamp as string);
  const machineExtractionMs = machine.extractionTimestamp === null ? null : Date.parse(machine.extractionTimestamp);

  // Case 2: strictly newer extraction evidence — refresh legal from any state.
  if (machineExtractionMs === null || evidenceExtractionMs > machineExtractionMs) {
    return {
      kind: 'transition',
      machine: { state: evidenceState, extractionTimestamp: input.extractionTimestamp as string },
      detail: `strictly newer extraction evidence — machine adopts evidence-derived state '${evidenceState}'`,
    };
  }

  // Case 3: same or older extraction evidence. The only legal movement is decay
  // with the clock — freshness must never rise.
  if (FRESHNESS_RANK[evidenceState] > FRESHNESS_RANK[machine.state]) {
    return {
      kind: 'refused',
      machine,
      detail: `REFUSED staleness regression: evidence at extraction ${input.extractionTimestamp} is not newer than the machine's position at ${machine.extractionTimestamp}, yet its derived state '${evidenceState}' is fresher than machine state '${machine.state}' — old data may not be relabeled newer`,
    };
  }
  if (evidenceState === machine.state) {
    return { kind: 'hold', machine, detail: `evidence consistent with machine position '${machine.state}' — hold` };
  }
  return {
    kind: 'transition',
    machine: { state: evidenceState, extractionTimestamp: machine.extractionTimestamp },
    detail: `clock decay — machine position decays '${machine.state}' -> '${evidenceState}' on unchanged extraction evidence`,
  };
}

// --- compliance view model ----------------------------------------------------
// The compliance view consumes ONLY typed freshness. There is exactly one shape
// in which an attestation can exist: the machine holds fresh or aging. stale and
// unknown render as unattestable — and there is no constructor path from absent
// data to attestation, because the view derivation reads only the machine's
// typed state, never raw payload content.

export type EldComplianceView =
  | { status: 'attestable'; feedState: 'fresh' | 'aging'; detail: string }
  | { status: 'unattestable'; feedState: 'stale' | 'unknown'; detail: string };

export function deriveEldComplianceView(machine: EldFeedMachine): EldComplianceView {
  if (machine.state === 'fresh' || machine.state === 'aging') {
    return {
      status: 'attestable',
      feedState: machine.state,
      detail: `feed position attestable — state '${machine.state}' at extraction ${machine.extractionTimestamp}`,
    };
  }
  return {
    status: 'unattestable',
    feedState: machine.state,
    detail: machine.state === 'unknown'
      ? 'no attestable extraction position — a missing feed renders as unknown, never as compliant'
      : 'extraction position is stale — current compliance cannot be attested from aged data',
  };
}
