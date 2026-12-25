import { describe, expect, it } from 'vitest';
import {
  detectDuplicateEldRecordIdentities,
  parseEldEnvelope,
} from '@/lib/integrations/eld/adapter';
import {
  deriveEldComplianceView,
  deriveEldEvidenceState,
  initialEldFeedMachine,
  transitionEldFeedMachine,
  type EldFeedMachine,
} from '@/lib/integrations/eld/staleness';

const NOW_MS = Date.parse('2026-12-25T12:00:00Z');
const INGESTED_AT = '2026-12-25T12:00:01Z';
const EXTRACTED_FRESH = '2026-12-25T11:55:00Z'; // 5 minutes before now — fresh
const EXTRACTED_AGING = '2026-12-25T10:00:00Z'; // 2 hours — aging
const EXTRACTED_STALE = '2026-12-25T06:00:00Z'; // 6 hours — stale

function validEnvelope() {
  return {
    entityType: 'hos_log_entry' as const,
    provenance: {
      sourceSystem: 'eld-synthetic',
      extractionTimestamp: EXTRACTED_FRESH,
      ingestionTimestamp: INGESTED_AT,
      recordIdentity: 'hos-1001',
    },
    payload: { driver: 'd1', status: 'driving' },
    payloadHash: 'b'.repeat(64),
  };
}

function machineAt(state: EldFeedMachine['state'], extractionTimestamp: string | null): EldFeedMachine {
  return { state, extractionTimestamp };
}

describe('parseEldEnvelope — malformed input refuses fail-closed', () => {
  it('accepts a well-formed envelope', () => {
    expect(parseEldEnvelope(validEnvelope()).status).toBe('parsed');
  });

  it('refuses missing provenance fields individually — mandatory by type, not convention', () => {
    for (const field of ['sourceSystem', 'extractionTimestamp', 'ingestionTimestamp', 'recordIdentity'] as const) {
      const malformed = validEnvelope();
      delete (malformed.provenance as Record<string, unknown>)[field];
      expect(parseEldEnvelope(malformed).status).toBe('refused');
    }
  });

  it('refuses naive timestamps without timezone', () => {
    const result = parseEldEnvelope({
      ...validEnvelope(),
      provenance: { ...validEnvelope().provenance, extractionTimestamp: '2026-12-25T11:55:00' },
    });
    expect(result.status).toBe('refused');
  });

  it('refuses unknown entity types and undeclared keys', () => {
    expect(parseEldEnvelope({ ...validEnvelope(), entityType: 'invented' }).status).toBe('refused');
    expect(parseEldEnvelope({ ...validEnvelope(), smuggled: 1 }).status).toBe('refused');
  });
});

describe('detectDuplicateEldRecordIdentities — detected, never silently merged', () => {
  it('detects exact duplicates with occurrence counts', () => {
    const make = (id: string) => {
      const result = parseEldEnvelope({ ...validEnvelope(), provenance: { ...validEnvelope().provenance, recordIdentity: id } });
      if (result.status !== 'parsed') throw new Error('fixture setup failure');
      return result.envelope;
    };
    expect(detectDuplicateEldRecordIdentities([make('a'), make('b')])).toEqual([]);
    const findings = detectDuplicateEldRecordIdentities([make('a'), make('a')]);
    expect(findings).toEqual([{ recordIdentity: 'a', sourceSystem: 'eld-synthetic', occurrenceCount: 2 }]);
  });
});

describe('deriveEldEvidenceState — pure clock arithmetic, unknown never fresh', () => {
  it('fresh within fifteen minutes', () => {
    expect(deriveEldEvidenceState({ extractionTimestamp: EXTRACTED_FRESH, nowMs: NOW_MS })).toBe('fresh');
  });

  it('aging within four hours', () => {
    expect(deriveEldEvidenceState({ extractionTimestamp: EXTRACTED_AGING, nowMs: NOW_MS })).toBe('aging');
  });

  it('stale beyond four hours', () => {
    expect(deriveEldEvidenceState({ extractionTimestamp: EXTRACTED_STALE, nowMs: NOW_MS })).toBe('stale');
  });

  it('unknown for absent, unparseable, or future-dated extraction', () => {
    expect(deriveEldEvidenceState({ extractionTimestamp: null, nowMs: NOW_MS })).toBe('unknown');
    expect(deriveEldEvidenceState({ extractionTimestamp: undefined, nowMs: NOW_MS })).toBe('unknown');
    expect(deriveEldEvidenceState({ extractionTimestamp: 'garbage', nowMs: NOW_MS })).toBe('unknown');
    expect(deriveEldEvidenceState({ extractionTimestamp: '2026-12-25T12:30:00Z', nowMs: NOW_MS })).toBe('unknown');
  });
});

describe('transitionEldFeedMachine — machine-checked transitions', () => {
  it('unknown machine transitions to fresh on strictly-newer fresh evidence', () => {
    const verdict = transitionEldFeedMachine({ machine: initialEldFeedMachine(), extractionTimestamp: EXTRACTED_FRESH, nowMs: NOW_MS });
    expect(verdict.kind).toBe('transition');
    if (verdict.kind === 'transition') expect(verdict.machine).toEqual({ state: 'fresh', extractionTimestamp: EXTRACTED_FRESH });
  });

  it('clock decay: fresh machine decays to aging then stale on unchanged extraction', () => {
    const fresh = machineAt('fresh', EXTRACTED_FRESH);
    const agingVerdict = transitionEldFeedMachine({ machine: fresh, extractionTimestamp: EXTRACTED_FRESH, nowMs: NOW_MS + 20 * 60 * 1000 });
    expect(agingVerdict.kind).toBe('transition');
    if (agingVerdict.kind === 'transition') expect(agingVerdict.machine.state).toBe('aging');
    const staleVerdict = transitionEldFeedMachine({ machine: fresh, extractionTimestamp: EXTRACTED_FRESH, nowMs: NOW_MS + 5 * 60 * 60 * 1000 });
    expect(staleVerdict.kind).toBe('transition');
    if (staleVerdict.kind === 'transition') expect(staleVerdict.machine.state).toBe('stale');
  });

  it('refresh: strictly newer extraction raises position from any state', () => {
    const stale = machineAt('stale', EXTRACTED_STALE);
    const newerExtraction = '2026-12-25T11:58:00Z';
    const verdict = transitionEldFeedMachine({ machine: stale, extractionTimestamp: newerExtraction, nowMs: NOW_MS });
    expect(verdict.kind).toBe('transition');
    if (verdict.kind === 'transition') expect(verdict.machine.state).toBe('fresh');
  });

  it('REFUSES staleness regression — same extraction presented as fresher (the relabeling lie)', () => {
    // Machine sits aging on EXTRACTED_AGING. Present the SAME extraction at a
    // clock reading where it would still be aging — consistent — then craft
    // the manipulation: caller presents the machine state as fresh while the
    // extraction evidence is unchanged. In machine terms: machine fresh,
    // same-extraction evidence now derives aging — freshness must not rise;
    // reverse order: machine aging, evidence derives fresh ONLY if timestamp
    // is newer. The refusal case: machine holds aging on extraction T;
    // a re-presentation of T at a later clock derives STALE (decay, legal).
    // For a rising violation, simulate direct manipulation: machine aging at T,
    // evidence extraction EQUAL to T presented — derive at a clock where T is
    // aging still — hold. The genuine violation vector: evidence extraction
    // OLDER than machine position but derived-fresher is impossible by clock
    // arithmetic — UNLESS the machine position itself was manipulated. The
    // machine-checked refusal therefore fires on: machine fresh at T1,
    // evidence at T1 stale — decay legal. Machine STALE at T1, evidence T1
    // fresh — impossible (same timestamp, same clock). So the refusal case is
    // exercised through timestamp identity: same extraction, evidence fresher
    // than machine — constructible only if machine decayed and evidence is
    // evaluated at an EARLIER clock (clock regression manipulation).
    const machine = machineAt('stale', EXTRACTED_FRESH);
    // clock regressed: evaluation at a time when the same extraction was fresh
    const verdict = transitionEldFeedMachine({
      machine,
      extractionTimestamp: EXTRACTED_FRESH,
      nowMs: NOW_MS - 1 * 60 * 1000, // one minute BEFORE the machine's staleness reading
    });
    // same extraction, evidence derives fresh (rank 3) > stale (rank 1) — REFUSED
    expect(verdict.kind).toBe('refused');
    if (verdict.kind === 'refused') expect(verdict.detail).toContain('relabel');
  });

  it('unattributable evidence drops any machine position to unknown', () => {
    const fresh = machineAt('fresh', EXTRACTED_FRESH);
    const verdict = transitionEldFeedMachine({ machine: fresh, extractionTimestamp: null, nowMs: NOW_MS });
    expect(verdict.kind).toBe('transition');
    if (verdict.kind === 'transition') expect(verdict.machine).toEqual({ state: 'unknown', extractionTimestamp: null });
  });

  it('hold when evidence is consistent with machine position', () => {
    const aging = machineAt('aging', EXTRACTED_AGING);
    const verdict = transitionEldFeedMachine({ machine: aging, extractionTimestamp: EXTRACTED_AGING, nowMs: NOW_MS });
    expect(verdict.kind).toBe('hold');
  });
});

describe('deriveEldComplianceView — no path constructs compliance from absent data', () => {
  it('fresh and aging machines render attestable', () => {
    expect(deriveEldComplianceView(machineAt('fresh', EXTRACTED_FRESH))).toMatchObject({ status: 'attestable', feedState: 'fresh' });
    expect(deriveEldComplianceView(machineAt('aging', EXTRACTED_AGING))).toMatchObject({ status: 'attestable', feedState: 'aging' });
  });

  it('stale renders unattestable', () => {
    expect(deriveEldComplianceView(machineAt('stale', EXTRACTED_STALE))).toMatchObject({ status: 'unattestable', feedState: 'stale' });
  });

  it('unknown renders unattestable — the missing feed is never compliant', () => {
    const view = deriveEldComplianceView(initialEldFeedMachine());
    expect(view.status).toBe('unattestable');
    if (view.status === 'unattestable') {
      expect(view.feedState).toBe('unknown');
      expect(view.detail).toContain('never as compliant');
    }
  });

  it('a machine that lost attribution mid-stream renders unknown, not its last freshness', () => {
    const fresh = machineAt('fresh', EXTRACTED_FRESH);
    const dropped = transitionEldFeedMachine({ machine: fresh, extractionTimestamp: null, nowMs: NOW_MS });
    if (dropped.kind !== 'transition') throw new Error('expected transition');
    expect(deriveEldComplianceView(dropped.machine).status).toBe('unattestable');
  });

  it('end-to-end: feed never observed -> machine never attests at any clock reading', () => {
    let machine = initialEldFeedMachine();
    for (const offsetMs of [0, 60 * 1000, 60 * 60 * 1000, 24 * 60 * 60 * 1000]) {
      const verdict = transitionEldFeedMachine({ machine, extractionTimestamp: null, nowMs: NOW_MS + offsetMs });
      if (verdict.kind === 'transition') machine = verdict.machine;
      expect(deriveEldComplianceView(machine).status).toBe('unattestable');
    }
  });
});
