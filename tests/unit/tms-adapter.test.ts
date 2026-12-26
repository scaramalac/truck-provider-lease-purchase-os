import { describe, expect, it } from 'vitest';
import {
  detectDuplicateRecordIdentities,
  deriveTmsCompliancePosition,
  deriveTmsFeedStaleness,
  parseTmsEnvelope,
} from '@/lib/integrations/tms/adapter';
import {
  hashTmsPayload,
  parseSyntheticTmsFixture,
  synthesizeTmsFixture,
} from '@/lib/integrations/tms/synthetic-fixture';

const NOW_MS = Date.parse('2026-12-25T12:00:00Z');
const INGESTED_AT = '2026-12-25T12:00:01Z';
const EXTRACTED_AT = '2026-12-25T11:30:00Z';

function validEnvelope() {
  return {
    entityType: 'dispatch_order' as const,
    provenance: {
      sourceSystem: 'tms-synthetic',
      extractionTimestamp: EXTRACTED_AT,
      ingestionTimestamp: INGESTED_AT,
      recordIdentity: 'do-1001',
    },
    payload: { order: 1 },
    payloadHash: 'a'.repeat(64),
  };
}

function parsedEnvelope(recordIdentity: string) {
  const result = parseTmsEnvelope({ ...validEnvelope(), provenance: { ...validEnvelope().provenance, recordIdentity } });
  if (result.status !== 'parsed') throw new Error('fixture setup failure');
  return result.envelope;
}

describe('parseTmsEnvelope — malformed input refuses fail-closed', () => {
  it('accepts a well-formed envelope', () => {
    expect(parseTmsEnvelope(validEnvelope()).status).toBe('parsed');
  });

  it('refuses missing provenance fields individually — provenance is mandatory, not defaultable', () => {
    for (const field of ['sourceSystem', 'extractionTimestamp', 'ingestionTimestamp', 'recordIdentity'] as const) {
      const malformed = validEnvelope();
      delete (malformed.provenance as Record<string, unknown>)[field];
      const result = parseTmsEnvelope(malformed);
      expect(result.status).toBe('refused');
      if (result.status === 'refused') expect(result.detail).toContain('malformed');
    }
  });

  it('refuses empty record identity and empty source system', () => {
    for (const patch of [{ recordIdentity: '' }, { sourceSystem: '' }]) {
      const result = parseTmsEnvelope({ ...validEnvelope(), provenance: { ...validEnvelope().provenance, ...patch } });
      expect(result.status).toBe('refused');
    }
  });

  it('refuses non-ISO timestamps — shape validation at the boundary', () => {
    const result = parseTmsEnvelope({
      ...validEnvelope(),
      provenance: { ...validEnvelope().provenance, extractionTimestamp: 'December 25th' },
    });
    expect(result.status).toBe('refused');
  });

  it('refuses timestamps without explicit timezone — naive timestamps are unattributable', () => {
    const result = parseTmsEnvelope({
      ...validEnvelope(),
      provenance: { ...validEnvelope().provenance, extractionTimestamp: '2026-12-25T11:30:00' },
    });
    expect(result.status).toBe('refused');
  });

  it('refuses unknown entity types', () => {
    expect(parseTmsEnvelope({ ...validEnvelope(), entityType: 'invented_type' }).status).toBe('refused');
  });

  it('refuses non-hex or wrong-length payload hashes', () => {
    expect(parseTmsEnvelope({ ...validEnvelope(), payloadHash: 'not-hex' }).status).toBe('refused');
    expect(parseTmsEnvelope({ ...validEnvelope(), payloadHash: 'a'.repeat(63) }).status).toBe('refused');
  });

  it('refuses undeclared top-level keys — strict shape, no silent passthrough', () => {
    expect(parseTmsEnvelope({ ...validEnvelope(), smuggled: true }).status).toBe('refused');
  });
});

describe('detectDuplicateRecordIdentities — duplicates detected, never silently merged', () => {
  it('reports nothing when identities are distinct', () => {
    expect(detectDuplicateRecordIdentities([parsedEnvelope('a'), parsedEnvelope('b')])).toEqual([]);
  });

  it('detects a duplicated record identity within a batch', () => {
    const findings = detectDuplicateRecordIdentities([parsedEnvelope('a'), parsedEnvelope('a'), parsedEnvelope('b')]);
    expect(findings).toEqual([{ recordIdentity: 'a', sourceSystem: 'tms-synthetic', occurrenceCount: 2 }]);
  });

  it('counts occurrences exactly — three copies report three', () => {
    const findings = detectDuplicateRecordIdentities([parsedEnvelope('a'), parsedEnvelope('a'), parsedEnvelope('a')]);
    expect(findings[0]?.occurrenceCount).toBe(3);
  });

  it('distinguishes the same record identity across different source systems', () => {
    const a = parsedEnvelope('same-id');
    const b = { ...parsedEnvelope('same-id'), provenance: { ...parsedEnvelope('same-id').provenance, sourceSystem: 'other-system' } };
    expect(detectDuplicateRecordIdentities([a, b])).toEqual([]);
  });
});

describe('deriveTmsFeedStaleness — typed staleness derivation', () => {
  it('fresh within the freshness window', () => {
    expect(deriveTmsFeedStaleness({ extractionTimestamp: EXTRACTED_AT, nowMs: NOW_MS })).toBe('fresh');
  });

  it('aging beyond freshness but within the day', () => {
    expect(deriveTmsFeedStaleness({ extractionTimestamp: '2026-12-24T14:00:00Z', nowMs: NOW_MS })).toBe('aging');
  });

  it('stale beyond the aging window', () => {
    expect(deriveTmsFeedStaleness({ extractionTimestamp: '2026-12-23T12:00:00Z', nowMs: NOW_MS })).toBe('stale');
  });

  it('unknown when the extraction position is absent', () => {
    expect(deriveTmsFeedStaleness({ extractionTimestamp: null, nowMs: NOW_MS })).toBe('unknown');
    expect(deriveTmsFeedStaleness({ extractionTimestamp: undefined, nowMs: NOW_MS })).toBe('unknown');
  });

  it('unknown when the timestamp is unparseable or in the future — unattributable is never fresh', () => {
    expect(deriveTmsFeedStaleness({ extractionTimestamp: 'garbage', nowMs: NOW_MS })).toBe('unknown');
    expect(deriveTmsFeedStaleness({ extractionTimestamp: '2026-12-25T13:00:00Z', nowMs: NOW_MS })).toBe('unknown');
  });
});

describe('deriveTmsCompliancePosition — no path from absent data to compliant', () => {
  it('positions compliance only for fresh and aging feed states', () => {
    const fresh = deriveTmsCompliancePosition({ extractionTimestamp: EXTRACTED_AT, nowMs: NOW_MS });
    expect(fresh).toMatchObject({ status: 'positioned', feedStaleness: 'fresh' });
    const aging = deriveTmsCompliancePosition({ extractionTimestamp: '2026-12-24T14:00:00Z', nowMs: NOW_MS });
    expect(aging).toMatchObject({ status: 'positioned', feedStaleness: 'aging' });
  });

  it('stale data is unattestable — never carried as compliance', () => {
    const position = deriveTmsCompliancePosition({ extractionTimestamp: '2026-12-20T12:00:00Z', nowMs: NOW_MS });
    expect(position).toMatchObject({ status: 'unattestable', feedStaleness: 'stale' });
  });

  it('absent data is unattestable as unknown — the central invariant', () => {
    for (const missing of [null, undefined]) {
      const position = deriveTmsCompliancePosition({ extractionTimestamp: missing, nowMs: NOW_MS });
      expect(position.status).toBe('unattestable');
      if (position.status === 'unattestable') expect(position.feedStaleness).toBe('unknown');
    }
  });

  it('future-dated extraction is unattestable — clock lies cannot manufacture compliance', () => {
    expect(deriveTmsCompliancePosition({ extractionTimestamp: '2027-01-01T00:00:00Z', nowMs: NOW_MS }).status).toBe('unattestable');
  });
});

describe('synthetic fixture harness — reference implementation end-to-end', () => {
  const fixtureText = synthesizeTmsFixture({
    sourceSystem: 'tms-synthetic',
    extractionTimestamp: EXTRACTED_AT,
    records: [
      { entityType: 'dispatch_order', recordIdentity: 'do-1', payload: { order: 1 } },
      { entityType: 'load_tender', recordIdentity: 'lt-1', payload: { lane: 'AB' } },
    ],
  });

  it('round-trips a synthesized fixture into fully-provenanced envelopes', () => {
    const parsed = parseSyntheticTmsFixture({ fixtureText, ingestionTimestamp: INGESTED_AT });
    expect(parsed.status).toBe('parsed');
    if (parsed.status !== 'parsed') return;
    expect(parsed.envelopes).toHaveLength(2);
    expect(parsed.refusals).toEqual([]);
    for (const envelope of parsed.envelopes) {
      expect(envelope.provenance.sourceSystem).toBe('tms-synthetic');
      expect(envelope.provenance.extractionTimestamp).toBe(EXTRACTED_AT);
      expect(envelope.provenance.ingestionTimestamp).toBe(INGESTED_AT);
    }
  });

  it('payload hashing is canonical — fixture key order does not change the hash', () => {
    expect(hashTmsPayload({ b: 1, a: 2 })).toBe(hashTmsPayload({ a: 2, b: 1 }));
  });

  it('a tampered payload refuses fail-closed at ingestion — hash binding is enforced', () => {
    const tampered = fixtureText.replace('"order":1', '"order":2');
    const parsed = parseSyntheticTmsFixture({ fixtureText: tampered, ingestionTimestamp: INGESTED_AT });
    expect(parsed.status).toBe('parsed');
    if (parsed.status !== 'parsed') return;
    expect(parsed.envelopes).toHaveLength(1);
    expect(parsed.refusals).toHaveLength(1);
    expect(parsed.refusals[0]?.detail).toContain('hash mismatch');
  });

  it('refuses a batch whose header format is wrong or missing', () => {
    expect(parseSyntheticTmsFixture({ fixtureText: '', ingestionTimestamp: INGESTED_AT }).status).toBe('refused');
    const wrongFormat = fixtureText.replace('synthetic-tms/v1', 'synthetic-tms/v2');
    expect(parseSyntheticTmsFixture({ fixtureText: wrongFormat, ingestionTimestamp: INGESTED_AT }).status).toBe('refused');
  });

  it('refuses malformed record lines individually while honest records still parse', () => {
    const withGarbage = fixtureText + '\n{not json';
    const parsed = parseSyntheticTmsFixture({ fixtureText: withGarbage, ingestionTimestamp: INGESTED_AT });
    expect(parsed.status).toBe('parsed');
    if (parsed.status !== 'parsed') return;
    expect(parsed.envelopes).toHaveLength(2);
    expect(parsed.refusals).toHaveLength(1);
  });

  it('duplicate record identities within a fixture batch are detectable downstream', () => {
    const duplicated = synthesizeTmsFixture({
      sourceSystem: 'tms-synthetic',
      extractionTimestamp: EXTRACTED_AT,
      records: [
        { entityType: 'dispatch_order', recordIdentity: 'do-1', payload: { order: 1 } },
        { entityType: 'dispatch_order', recordIdentity: 'do-1', payload: { order: 1 } },
      ],
    });
    const parsed = parseSyntheticTmsFixture({ fixtureText: duplicated, ingestionTimestamp: INGESTED_AT });
    expect(parsed.status).toBe('parsed');
    if (parsed.status !== 'parsed') return;
    expect(detectDuplicateRecordIdentities(parsed.envelopes)).toHaveLength(1);
  });
});
