import { describe, expect, it } from 'vitest';
import {
  detectDuplicateFuelRecordIdentities,
  parseFuelEnvelope,
  recomputeFuelControlTotals,
} from '@/lib/integrations/fuel/adapter';
import {
  deriveFuelComplianceView,
  deriveFuelEvidenceState,
  initialFuelFeedMachine,
  transitionFuelFeedMachine,
  type FuelFeedMachine,
} from '@/lib/integrations/fuel/staleness';
import {
  hashFuelPayload,
  parseSyntheticFuelFixture,
  synthesizeFuelFixture,
} from '@/lib/integrations/fuel/fixture';

const NOW_MS = Date.parse('2026-12-26T12:00:00Z');
const INGESTED_AT = '2026-12-26T12:00:01Z';
const EXTRACTED_FRESH = '2026-12-26T06:00:00Z'; // 6 hours — fresh under fuel regime
const EXTRACTED_AGING = '2026-12-24T12:00:00Z'; // 2 days — aging under fuel regime
const EXTRACTED_STALE = '2026-12-20T12:00:00Z'; // 6 days — stale

function validEnvelope() {
  return {
    entityType: 'fuel_transaction' as const,
    provenance: {
      sourceSystem: 'fuel-synthetic',
      extractionTimestamp: EXTRACTED_FRESH,
      ingestionTimestamp: INGESTED_AT,
      recordIdentity: 'ft-1001',
    },
    payload: { amountCents: 15250, gallons: 41.2 },
    payloadHash: 'c'.repeat(64),
  };
}

function machineAt(state: FuelFeedMachine['state'], extractionTimestamp: string | null): FuelFeedMachine {
  return { state, extractionTimestamp };
}

describe('parseFuelEnvelope — malformed input refuses fail-closed', () => {
  it('accepts a well-formed envelope', () => {
    expect(parseFuelEnvelope(validEnvelope()).status).toBe('parsed');
  });

  it('refuses missing provenance fields individually — mandatory by type', () => {
    for (const field of ['sourceSystem', 'extractionTimestamp', 'ingestionTimestamp', 'recordIdentity'] as const) {
      const malformed = validEnvelope();
      delete (malformed.provenance as Record<string, unknown>)[field];
      expect(parseFuelEnvelope(malformed).status).toBe('refused');
    }
  });

  it('refuses naive timestamps, unknown entity types, undeclared keys', () => {
    expect(parseFuelEnvelope({ ...validEnvelope(), provenance: { ...validEnvelope().provenance, extractionTimestamp: '2026-12-26T06:00:00' } }).status).toBe('refused');
    expect(parseFuelEnvelope({ ...validEnvelope(), entityType: 'invented' }).status).toBe('refused');
    expect(parseFuelEnvelope({ ...validEnvelope(), smuggled: 1 }).status).toBe('refused');
  });
});

describe('detectDuplicateFuelRecordIdentities — detected, never silently merged', () => {
  it('detects exact duplicates with occurrence counts; distinct ids clean', () => {
    const make = (id: string) => {
      const result = parseFuelEnvelope({ ...validEnvelope(), provenance: { ...validEnvelope().provenance, recordIdentity: id } });
      if (result.status !== 'parsed') throw new Error('fixture setup failure');
      return result.envelope;
    };
    expect(detectDuplicateFuelRecordIdentities([make('a'), make('b')])).toEqual([]);
    expect(detectDuplicateFuelRecordIdentities([make('a'), make('a')])).toEqual([{ recordIdentity: 'a', sourceSystem: 'fuel-synthetic', occurrenceCount: 2 }]);
  });
});

describe('recomputeFuelControlTotals — integer-exact monetary aggregation', () => {
  it('sums amountCents over fuel_transaction records only', () => {
    const make = (id: string, cents: number, entityType: 'fuel_transaction' | 'card_unit_mapping' = 'fuel_transaction') => {
      const result = parseFuelEnvelope({ ...validEnvelope(), entityType, provenance: { ...validEnvelope().provenance, recordIdentity: id }, payload: { amountCents: cents } });
      if (result.status !== 'parsed') throw new Error('fixture setup failure');
      return result.envelope;
    };
    const totals = recomputeFuelControlTotals([make('a', 1000), make('b', 2500), make('c', 999, 'card_unit_mapping')]);
    expect(totals).toEqual({ fuelTransactionCount: 2, totalFuelAmountCents: 3500 });
  });

  it('refuses non-integer monetary payloads — totals cannot launder incompleteness', () => {
    const result = parseFuelEnvelope({ ...validEnvelope(), payload: { amountCents: 10.5 } });
    if (result.status !== 'parsed') throw new Error('fixture setup failure');
    expect(() => recomputeFuelControlTotals([result.envelope])).toThrow(/refuses/);
  });
});

describe('fuel freshness — machine-checked transitions under the fuel regime', () => {
  it('fuel regime differs from ELD regime: six-hour-old extraction is fresh, not aging', () => {
    expect(deriveFuelEvidenceState({ extractionTimestamp: EXTRACTED_FRESH, nowMs: NOW_MS })).toBe('fresh');
  });

  it('two-day-old extraction is aging; six-day-old is stale', () => {
    expect(deriveFuelEvidenceState({ extractionTimestamp: EXTRACTED_AGING, nowMs: NOW_MS })).toBe('aging');
    expect(deriveFuelEvidenceState({ extractionTimestamp: EXTRACTED_STALE, nowMs: NOW_MS })).toBe('stale');
  });

  it('absent/unparseable/future-dated extraction is unknown — never fresh', () => {
    expect(deriveFuelEvidenceState({ extractionTimestamp: null, nowMs: NOW_MS })).toBe('unknown');
    expect(deriveFuelEvidenceState({ extractionTimestamp: 'garbage', nowMs: NOW_MS })).toBe('unknown');
    expect(deriveFuelEvidenceState({ extractionTimestamp: '2026-12-27T12:00:00Z', nowMs: NOW_MS })).toBe('unknown');
  });

  it('unknown machine transitions to fresh on strictly-newer evidence', () => {
    const verdict = transitionFuelFeedMachine({ machine: initialFuelFeedMachine(), extractionTimestamp: EXTRACTED_FRESH, nowMs: NOW_MS });
    expect(verdict.kind).toBe('transition');
    if (verdict.kind === 'transition') expect(verdict.machine.state).toBe('fresh');
  });

  it('REFUSES staleness regression — the relabeling lie fails under fuel regime too', () => {
    const machine = machineAt('stale', EXTRACTED_FRESH);
    const verdict = transitionFuelFeedMachine({
      machine,
      extractionTimestamp: EXTRACTED_FRESH,
      nowMs: NOW_MS - 60 * 1000, // clock regression manipulation vector
    });
    expect(verdict.kind).toBe('refused');
    if (verdict.kind === 'refused') expect(verdict.detail).toContain('relabel');
  });

  it('unattributable evidence drops any position to unknown', () => {
    const verdict = transitionFuelFeedMachine({ machine: machineAt('fresh', EXTRACTED_FRESH), extractionTimestamp: null, nowMs: NOW_MS });
    expect(verdict.kind).toBe('transition');
    if (verdict.kind === 'transition') expect(verdict.machine).toEqual({ state: 'unknown', extractionTimestamp: null });
  });

  it('compliance view: fresh/aging attestable; stale/unknown unattestable; missing feed never compliant', () => {
    expect(deriveFuelComplianceView(machineAt('fresh', EXTRACTED_FRESH)).status).toBe('attestable');
    expect(deriveFuelComplianceView(machineAt('aging', EXTRACTED_AGING)).status).toBe('attestable');
    expect(deriveFuelComplianceView(machineAt('stale', EXTRACTED_STALE)).status).toBe('unattestable');
    const view = deriveFuelComplianceView(initialFuelFeedMachine());
    expect(view.status).toBe('unattestable');
    if (view.status === 'unattestable') expect(view.feedState).toBe('unknown');
  });
});

describe('synthetic fuel fixture — ledger-composed ingestion path', () => {
  const fixtureText = synthesizeFuelFixture({
    sourceSystem: 'fuel-synthetic',
    extractionTimestamp: EXTRACTED_FRESH,
    records: [
      { entityType: 'fuel_transaction', recordIdentity: 'ft-1', payload: { amountCents: 10000, gallons: 27 } },
      { entityType: 'fuel_transaction', recordIdentity: 'ft-2', payload: { amountCents: 5250, gallons: 14 } },
      { entityType: 'card_unit_mapping', recordIdentity: 'cm-1', payload: { card: 'c1', unit: 'u1' } },
    ],
  });

  it('round-trips with declared and recomputed control totals agreeing exactly', () => {
    const parsed = parseSyntheticFuelFixture({ fixtureText, ingestionTimestamp: INGESTED_AT });
    expect(parsed.status).toBe('parsed');
    if (parsed.status !== 'parsed') return;
    expect(parsed.envelopes).toHaveLength(3);
    expect(parsed.declaredControlTotals).toEqual({ fuelTransactionCount: 2, totalFuelAmountCents: 15250 });
    expect(parsed.actualControlTotals).toEqual(parsed.declaredControlTotals);
  });

  it('tampered payload refuses fail-closed at ingestion — hash binding enforced', () => {
    const tampered = fixtureText.replace('10000', '10001');
    const parsed = parseSyntheticFuelFixture({ fixtureText: tampered, ingestionTimestamp: INGESTED_AT });
    expect(parsed.status).toBe('parsed');
    if (parsed.status !== 'parsed') return;
    expect(parsed.envelopes).toHaveLength(2);
    expect(parsed.refusals.some((r) => r.detail.includes('hash mismatch'))).toBe(true);
  });

  it('recomputed totals expose a divergent declaration — the ledger mismatch input', () => {
    // Simulate a batch whose declared totals lie about content: records honest
    // but declaration tampered. The parse yields declared != actual, which is
    // exactly the input the ingestion ledger refuses on. Pin the divergence
    // shape here; the ledger refusal itself is software-factory's merged pin.
    const lines = fixtureText.split('\n');
    lines[0] = lines[0]!.replace('15250', '15251');
    const parsed = parseSyntheticFuelFixture({ fixtureText: lines.join('\n'), ingestionTimestamp: INGESTED_AT });
    expect(parsed.status).toBe('parsed');
    if (parsed.status !== 'parsed') return;
    expect(parsed.declaredControlTotals['totalFuelAmountCents']).toBe(15251);
    expect(parsed.actualControlTotals['totalFuelAmountCents']).toBe(15250);
  });

  it('refuses batch without declared control totals — unattributable batches refuse', () => {
    const noTotals = fixtureText.replace(/,"declaredControlTotals":\{[^}]*\}/, '');
    expect(parseSyntheticFuelFixture({ fixtureText: noTotals, ingestionTimestamp: INGESTED_AT }).status).toBe('refused');
  });

  it('payload hashing is canonical — key order does not change the hash', () => {
    expect(hashFuelPayload({ b: 1, a: 2 })).toBe(hashFuelPayload({ a: 2, b: 1 }));
  });
});
