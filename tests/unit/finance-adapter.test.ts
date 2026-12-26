import { describe, expect, it } from 'vitest';
import {
  detectDuplicateFinanceRecordIdentities,
  parseFinanceEnvelope,
  recomputeFinanceControlTotals,
} from '@/lib/integrations/finance/adapter';
import {
  deriveFinanceComplianceView,
  deriveFinanceEvidenceState,
  initialFinanceFeedMachine,
  transitionFinanceFeedMachine,
  type FinanceFeedMachine,
} from '@/lib/integrations/finance/staleness';
import {
  hashFinancePayload,
  parseSyntheticFinanceFixture,
  synthesizeFinanceFixture,
} from '@/lib/integrations/finance/fixture';

const NOW_MS = Date.parse('2026-12-26T12:00:00Z');
const INGESTED_AT = '2026-12-26T12:00:01Z';
const EXTRACTED_FRESH = '2026-12-26T06:00:00Z'; // 6 hours — fresh under finance regime
const EXTRACTED_AGING = '2026-12-24T12:00:00Z'; // 2 days — aging under finance regime
const EXTRACTED_STALE = '2026-12-20T12:00:00Z'; // 6 days — stale

function validEnvelope() {
  return {
    entityType: 'invoice_submission' as const,
    provenance: {
      sourceSystem: 'finance-synthetic',
      extractionTimestamp: EXTRACTED_FRESH,
      ingestionTimestamp: INGESTED_AT,
      recordIdentity: 'inv-1001',
    },
    payload: { invoiceAmountCents: 15250, invoiceRef: 42 },
    payloadHash: 'c'.repeat(64),
  };
}

function machineAt(state: FinanceFeedMachine['state'], extractionTimestamp: string | null): FinanceFeedMachine {
  return { state, extractionTimestamp };
}

describe('parseFinanceEnvelope — malformed input refuses fail-closed', () => {
  it('accepts a well-formed envelope', () => {
    expect(parseFinanceEnvelope(validEnvelope()).status).toBe('parsed');
  });

  it('refuses missing provenance fields individually — mandatory by type', () => {
    for (const field of ['sourceSystem', 'extractionTimestamp', 'ingestionTimestamp', 'recordIdentity'] as const) {
      const malformed = validEnvelope();
      delete (malformed.provenance as Record<string, unknown>)[field];
      expect(parseFinanceEnvelope(malformed).status).toBe('refused');
    }
  });

  it('refuses naive timestamps, unknown entity types, undeclared keys', () => {
    expect(parseFinanceEnvelope({ ...validEnvelope(), provenance: { ...validEnvelope().provenance, extractionTimestamp: '2026-12-26T06:00:00' } }).status).toBe('refused');
    expect(parseFinanceEnvelope({ ...validEnvelope(), entityType: 'invented' }).status).toBe('refused');
    expect(parseFinanceEnvelope({ ...validEnvelope(), smuggled: 1 }).status).toBe('refused');
  });
});

describe('detectDuplicateFinanceRecordIdentities — detected, never silently merged', () => {
  it('detects exact duplicates with occurrence counts; distinct ids clean', () => {
    const make = (id: string) => {
      const result = parseFinanceEnvelope({ ...validEnvelope(), provenance: { ...validEnvelope().provenance, recordIdentity: id } });
      if (result.status !== 'parsed') throw new Error('fixture setup failure');
      return result.envelope;
    };
    expect(detectDuplicateFinanceRecordIdentities([make('a'), make('b')])).toEqual([]);
    expect(detectDuplicateFinanceRecordIdentities([make('a'), make('a')])).toEqual([{ recordIdentity: 'a', sourceSystem: 'finance-synthetic', occurrenceCount: 2 }]);
  });
});

describe('recomputeFinanceControlTotals — integer-exact monetary aggregation', () => {
  it('sums invoiceAmountCents over invoice_submission records only', () => {
    const make = (id: string, cents: number, entityType: 'invoice_submission' | 'advance_disbursement' = 'invoice_submission') => {
      const result = parseFinanceEnvelope({ ...validEnvelope(), entityType, provenance: { ...validEnvelope().provenance, recordIdentity: id }, payload: { invoiceAmountCents: cents } });
      if (result.status !== 'parsed') throw new Error('fixture setup failure');
      return result.envelope;
    };
    const totals = recomputeFinanceControlTotals([make('a', 1000), make('b', 2500), make('c', 999, 'advance_disbursement')]);
    expect(totals).toEqual({ invoiceCount: 2, totalInvoiceAmountCents: 3500 });
  });

  it('refuses non-integer monetary payloads — totals cannot launder incompleteness', () => {
    const result = parseFinanceEnvelope({ ...validEnvelope(), payload: { invoiceAmountCents: 10.5 } });
    if (result.status !== 'parsed') throw new Error('fixture setup failure');
    expect(() => recomputeFinanceControlTotals([result.envelope])).toThrow(/refuses/);
  });
});

describe('finance freshness — machine-checked transitions under the finance regime', () => {
  it('finance regime differs from ELD regime: six-hour-old extraction is fresh, not aging', () => {
    expect(deriveFinanceEvidenceState({ extractionTimestamp: EXTRACTED_FRESH, nowMs: NOW_MS })).toBe('fresh');
  });

  it('REGIME DISCRIMINATION: twenty-hour extraction is aging under finance (12h fresh) though it would be fresh under fuel (24h)', () => {
    // Pin the finance-specific decay boundary — without this, the regime
    // binding is existential cover: tests would pass even if finance silently
    // inherited the fuel or ELD thresholds.
    expect(deriveFinanceEvidenceState({ extractionTimestamp: '2026-12-25T16:00:00Z', nowMs: NOW_MS })).toBe('aging');
  });

  it('two-day-old extraction is aging; six-day-old is stale', () => {
    expect(deriveFinanceEvidenceState({ extractionTimestamp: EXTRACTED_AGING, nowMs: NOW_MS })).toBe('aging');
    expect(deriveFinanceEvidenceState({ extractionTimestamp: EXTRACTED_STALE, nowMs: NOW_MS })).toBe('stale');
  });

  it('absent/unparseable/future-dated extraction is unknown — never fresh', () => {
    expect(deriveFinanceEvidenceState({ extractionTimestamp: null, nowMs: NOW_MS })).toBe('unknown');
    expect(deriveFinanceEvidenceState({ extractionTimestamp: 'garbage', nowMs: NOW_MS })).toBe('unknown');
    expect(deriveFinanceEvidenceState({ extractionTimestamp: '2026-12-27T12:00:00Z', nowMs: NOW_MS })).toBe('unknown');
  });

  it('unknown machine transitions to fresh on strictly-newer evidence', () => {
    const verdict = transitionFinanceFeedMachine({ machine: initialFinanceFeedMachine(), extractionTimestamp: EXTRACTED_FRESH, nowMs: NOW_MS });
    expect(verdict.kind).toBe('transition');
    if (verdict.kind === 'transition') expect(verdict.machine.state).toBe('fresh');
  });

  it('REFUSES staleness regression — the relabeling lie fails under finance regime too', () => {
    const machine = machineAt('stale', EXTRACTED_FRESH);
    const verdict = transitionFinanceFeedMachine({
      machine,
      extractionTimestamp: EXTRACTED_FRESH,
      nowMs: NOW_MS - 60 * 1000, // clock regression manipulation vector
    });
    expect(verdict.kind).toBe('refused');
    if (verdict.kind === 'refused') expect(verdict.detail).toContain('relabel');
  });

  it('unattributable evidence drops any position to unknown', () => {
    const verdict = transitionFinanceFeedMachine({ machine: machineAt('fresh', EXTRACTED_FRESH), extractionTimestamp: null, nowMs: NOW_MS });
    expect(verdict.kind).toBe('transition');
    if (verdict.kind === 'transition') expect(verdict.machine).toEqual({ state: 'unknown', extractionTimestamp: null });
  });

  it('compliance view: fresh/aging attestable; stale/unknown unattestable; missing feed never compliant', () => {
    expect(deriveFinanceComplianceView(machineAt('fresh', EXTRACTED_FRESH)).status).toBe('attestable');
    expect(deriveFinanceComplianceView(machineAt('aging', EXTRACTED_AGING)).status).toBe('attestable');
    expect(deriveFinanceComplianceView(machineAt('stale', EXTRACTED_STALE)).status).toBe('unattestable');
    const view = deriveFinanceComplianceView(initialFinanceFeedMachine());
    expect(view.status).toBe('unattestable');
    if (view.status === 'unattestable') expect(view.feedState).toBe('unknown');
  });
});

describe('synthetic finance fixture — ledger-composed ingestion path', () => {
  const fixtureText = synthesizeFinanceFixture({
    sourceSystem: 'finance-synthetic',
    extractionTimestamp: EXTRACTED_FRESH,
    records: [
      { entityType: 'invoice_submission', recordIdentity: 'inv-1', payload: { invoiceAmountCents: 10000, invoiceRef: 27 } },
      { entityType: 'invoice_submission', recordIdentity: 'inv-2', payload: { invoiceAmountCents: 5250, invoiceRef: 14 } },
      { entityType: 'advance_disbursement', recordIdentity: 'adv-1', payload: { advanceRef: 'c1', unit: 'u1' } },
    ],
  });

  it('round-trips with declared and recomputed control totals agreeing exactly', () => {
    const parsed = parseSyntheticFinanceFixture({ fixtureText, ingestionTimestamp: INGESTED_AT });
    expect(parsed.status).toBe('parsed');
    if (parsed.status !== 'parsed') return;
    expect(parsed.envelopes).toHaveLength(3);
    expect(parsed.declaredControlTotals).toEqual({ invoiceCount: 2, totalInvoiceAmountCents: 15250 });
    expect(parsed.actualControlTotals).toEqual(parsed.declaredControlTotals);
  });

  it('tampered payload refuses fail-closed at ingestion — hash binding enforced', () => {
    const tampered = fixtureText.replace('10000', '10001');
    const parsed = parseSyntheticFinanceFixture({ fixtureText: tampered, ingestionTimestamp: INGESTED_AT });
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
    const parsed = parseSyntheticFinanceFixture({ fixtureText: lines.join('\n'), ingestionTimestamp: INGESTED_AT });
    expect(parsed.status).toBe('parsed');
    if (parsed.status !== 'parsed') return;
    expect(parsed.declaredControlTotals['totalInvoiceAmountCents']).toBe(15251);
    expect(parsed.actualControlTotals['totalInvoiceAmountCents']).toBe(15250);
  });

  it('refuses batch without declared control totals — unattributable batches refuse', () => {
    const noTotals = fixtureText.replace(/,"declaredControlTotals":\{[^}]*\}/, '');
    expect(parseSyntheticFinanceFixture({ fixtureText: noTotals, ingestionTimestamp: INGESTED_AT }).status).toBe('refused');
  });

  it('payload hashing is canonical — key order does not change the hash', () => {
    expect(hashFinancePayload({ b: 1, a: 2 })).toBe(hashFinancePayload({ a: 2, b: 1 }));
  });
});
