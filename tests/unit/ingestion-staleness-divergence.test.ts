import { describe, expect, it } from 'vitest';
import {
  aggregateStalenessBySourceSystem,
  classifyIngestionDivergences,
  type DivergenceReceiptProjection,
  type IngestionExpectation,
  type IngestionReceiptProjection
} from '../../lib/integrations/reconciliation/staleness-divergence';

/**
 * Round-6 ingestion reconciliation depth pins — software-factory.
 * Pure-analytics surface: no database required, no clock, no I/O.
 */

const HOUR = 3_600_000;
const DAY = 24 * HOUR;
const NOW = 1_800_000_000_000; // fixed evaluation instant — purity means the clock is an input

function receipt(overrides: Partial<IngestionReceiptProjection> & { receiptId: string }): IngestionReceiptProjection {
  return {
    sourceSystem: 'tms-alpha',
    adapterScope: 'shipments',
    extractionOccurredAtMs: NOW - HOUR,
    ...overrides
  };
}

function divergenceReceipt(overrides: Partial<DivergenceReceiptProjection> & { receiptId: string }): DivergenceReceiptProjection {
  return { contentHash: 'abc123hash', ...receipt(overrides), ...overrides } as DivergenceReceiptProjection;
}

describe('aggregateStalenessBySourceSystem', () => {
  it('classifies fresh inside the threshold and stale beyond it per source system', () => {
    const rows = aggregateStalenessBySourceSystem(
      [
        receipt({ receiptId: 'r1', sourceSystem: 'eld-beta', extractionOccurredAtMs: NOW - 30 * 60 * 1000 }),
        receipt({ receiptId: 'r2', sourceSystem: 'tms-alpha', extractionOccurredAtMs: NOW - 2 * DAY })
      ],
      NOW,
      { defaultMs: HOUR }
    )!;
    expect(rows).toHaveLength(2);
    // ascending-by-stable-identity ordering (ADJ-7)
    expect(rows[0]!.sourceSystem).toBe('eld-beta');
    expect(rows[1]!.sourceSystem).toBe('tms-alpha');
    expect(rows[0]!.state).toBe('fresh');
    expect(rows[0]!.ageMs).toBe(30 * 60 * 1000);
    expect(rows[1]!.state).toBe('stale');
    expect(rows[1]!.ageMs).toBe(2 * DAY);
  });

  it('never represents absent data as fresh — zero receipts means unknown, and empty input means empty report', () => {
    expect(aggregateStalenessBySourceSystem([], NOW, { defaultMs: HOUR })).toEqual([]);
    const rows = aggregateStalenessBySourceSystem(
      [receipt({ receiptId: 'r1', extractionOccurredAtMs: NOW + HOUR })], // future-dated only
      NOW,
      { defaultMs: HOUR }
    )!;
    expect(rows[0]!.state).toBe('unknown');
    expect(rows[0]!.ageMs).toBeNull();
    expect(rows[0]!.futureDatedReceiptCount).toBe(1);
  });

  it('excludes future-dated receipts from freshness but counts them loudly (anti-relabeling)', () => {
    const rows = aggregateStalenessBySourceSystem(
      [
        receipt({ receiptId: 'r-old', extractionOccurredAtMs: NOW - 3 * HOUR }),
        receipt({ receiptId: 'r-future', extractionOccurredAtMs: NOW + DAY })
      ],
      NOW,
      { defaultMs: HOUR }
    )!;
    expect(rows[0]!.state).toBe('stale'); // the future-dated receipt must NOT manufacture freshness
    expect(rows[0]!.ageMs).toBe(3 * HOUR);
    expect(rows[0]!.futureDatedReceiptCount).toBe(1);
    expect(rows[0]!.receiptCount).toBe(2);
  });

  it('honors per-source-system threshold overrides over the default', () => {
    const rows = aggregateStalenessBySourceSystem(
      [
        receipt({ receiptId: 'r1', sourceSystem: 'eld-beta', extractionOccurredAtMs: NOW - 2 * HOUR }),
        receipt({ receiptId: 'r2', sourceSystem: 'tms-alpha', extractionOccurredAtMs: NOW - 2 * HOUR })
      ],
      NOW,
      { defaultMs: HOUR, perSourceSystemMs: { 'eld-beta': 3 * HOUR } }
    )!;
    expect(rows.find((r) => r.sourceSystem === 'eld-beta')!.state).toBe('fresh');
    expect(rows.find((r) => r.sourceSystem === 'tms-alpha')!.state).toBe('stale');
  });

  it('ADJ-7 permutation-invariance: input order never affects output bytes', () => {
    const input = [
      receipt({ receiptId: 'r3', sourceSystem: 'fuel-gamma', extractionOccurredAtMs: NOW - 10 * 60 * 1000 }),
      receipt({ receiptId: 'r1', sourceSystem: 'eld-beta', extractionOccurredAtMs: NOW - 20 * 60 * 1000 }),
      receipt({ receiptId: 'r2', sourceSystem: 'tms-alpha', extractionOccurredAtMs: NOW - 5 * 60 * 1000 }),
      receipt({ receiptId: 'r4', sourceSystem: 'eld-beta', extractionOccurredAtMs: NOW - 15 * 60 * 1000 })
    ];
    const forward = JSON.stringify(aggregateStalenessBySourceSystem(input, NOW, { defaultMs: HOUR }));
    const reversed = JSON.stringify(aggregateStalenessBySourceSystem([...input].reverse(), NOW, { defaultMs: HOUR }));
    const rotated = JSON.stringify(aggregateStalenessBySourceSystem([input[2]!, input[0]!, input[3]!, input[1]!], NOW, { defaultMs: HOUR }));
    expect(forward).toBe(reversed);
    expect(forward).toBe(rotated);
  });

  it('refuses invalid input fail-closed — floats, negatives, duplicates, malformed records all null', () => {
    expect(aggregateStalenessBySourceSystem([receipt({ receiptId: 'r1', extractionOccurredAtMs: 1.5 })], NOW, { defaultMs: HOUR })).toBeNull();
    expect(aggregateStalenessBySourceSystem([receipt({ receiptId: 'r1', extractionOccurredAtMs: -5 })], NOW, { defaultMs: HOUR })).toBeNull();
    expect(aggregateStalenessBySourceSystem([receipt({ receiptId: 'r1' }), receipt({ receiptId: 'r1' })], NOW, { defaultMs: HOUR })).toBeNull();
    expect(aggregateStalenessBySourceSystem([receipt({ receiptId: 'r1', sourceSystem: '' })], NOW, { defaultMs: HOUR })).toBeNull();
    expect(aggregateStalenessBySourceSystem([], NOW, { defaultMs: 0 })).toBeNull();
    expect(aggregateStalenessBySourceSystem([], 1.5, { defaultMs: HOUR })).toBeNull();
  });

  it('newest trustworthy wins across multiple receipts; scopes aggregate distinctly', () => {
    const rows = aggregateStalenessBySourceSystem(
      [
        receipt({ receiptId: 'r1', adapterScope: 'shipments', extractionOccurredAtMs: NOW - 3 * HOUR }),
        receipt({ receiptId: 'r2', adapterScope: 'invoices', extractionOccurredAtMs: NOW - 30 * 60 * 1000 }),
        receipt({ receiptId: 'r3', adapterScope: 'shipments', extractionOccurredAtMs: NOW - 2 * HOUR })
      ],
      NOW,
      { defaultMs: HOUR }
    )!;
    expect(rows).toHaveLength(1);
    expect(rows[0]!.ageMs).toBe(30 * 60 * 1000);
    expect(rows[0]!.scopeCount).toBe(2);
    expect(rows[0]!.state).toBe('fresh');
  });
});

describe('classifyIngestionDivergences', () => {
  function expectation(overrides: Partial<IngestionExpectation> & { expectationId: string }): IngestionExpectation {
    return {
      sourceSystem: 'tms-alpha',
      adapterScope: 'shipments',
      dueAtMs: NOW - HOUR,
      ...overrides
    };
  }

  it('classifies missing when no receipt exists for the pair', () => {
    const report = classifyIngestionDivergences([expectation({ expectationId: 'e1' })], [], NOW)!;
    expect(report.verdicts[0]!.classification).toBe('missing');
    expect(report.counts).toEqual({ satisfied: 0, missing: 1, conflicting: 0, late: 0 });
  });

  it('classifies satisfied when timely and content-conformant', () => {
    const report = classifyIngestionDivergences(
      [expectation({ expectationId: 'e1', expectedContentHash: 'abc123hash' })],
      [divergenceReceipt({ receiptId: 'r1', extractionOccurredAtMs: NOW - 2 * HOUR })],
      NOW
    )!;
    expect(report.verdicts[0]!.classification).toBe('satisfied');
    expect(report.unexpectedReceipts).toEqual([]);
  });

  it('classifies conflicting on content-hash divergence — outranking timing even when late too', () => {
    const report = classifyIngestionDivergences(
      [expectation({ expectationId: 'e1', expectedContentHash: 'expected-hash' })],
      [divergenceReceipt({ receiptId: 'r1', contentHash: 'different-hash', extractionOccurredAtMs: NOW - 30 * 60 * 1000 })],
      NOW
    )!;
    // extraction was after due (NOW-30min > due NOW-1h) AND hash wrong — conflicting must outrank late
    expect(report.verdicts[0]!.classification).toBe('conflicting');
    expect(report.counts.late).toBe(0);
  });

  it('classifies late when content-conformant but extraction past due', () => {
    const report = classifyIngestionDivergences(
      [expectation({ expectationId: 'e1' })],
      [divergenceReceipt({ receiptId: 'r1', extractionOccurredAtMs: NOW - 30 * 60 * 1000 })],
      NOW
    )!;
    expect(report.verdicts[0]!.classification).toBe('late');
    expect(report.verdicts[0]!.detail).toContain('1800000ms');
  });

  it('classifies conflicting when only future-dated receipts exist — corruption never satisfies', () => {
    const report = classifyIngestionDivergences(
      [expectation({ expectationId: 'e1' })],
      [divergenceReceipt({ receiptId: 'r1', extractionOccurredAtMs: NOW + HOUR })],
      NOW
    )!;
    expect(report.verdicts[0]!.classification).toBe('conflicting');
    expect(report.verdicts[0]!.detail).toContain('future-dated');
  });

  it('future-dated sibling alongside a valid receipt still classifies conflicting', () => {
    const report = classifyIngestionDivergences(
      [expectation({ expectationId: 'e1' })],
      [
        divergenceReceipt({ receiptId: 'r1', extractionOccurredAtMs: NOW - 2 * HOUR }),
        divergenceReceipt({ receiptId: 'r2', extractionOccurredAtMs: NOW + DAY })
      ],
      NOW
    )!;
    expect(report.verdicts[0]!.classification).toBe('conflicting');
  });

  it('reports unexpected receipts orthogonally — never silent about uninvited ingestion', () => {
    const report = classifyIngestionDivergences(
      [expectation({ expectationId: 'e1' })],
      [
        divergenceReceipt({ receiptId: 'r1', extractionOccurredAtMs: NOW - 2 * HOUR }),
        divergenceReceipt({ receiptId: 'r2', sourceSystem: 'unknown-feed', extractionOccurredAtMs: NOW - HOUR })
      ],
      NOW
    )!;
    expect(report.unexpectedReceipts).toHaveLength(1);
    expect(report.unexpectedReceipts[0]!.receiptId).toBe('r2');
  });

  it('ADJ-7 permutation-invariance: output bytes identical under input permutation', () => {
    const expectations = [
      expectation({ expectationId: 'e2', sourceSystem: 'eld-beta', adapterScope: 'locations' }),
      expectation({ expectationId: 'e1' }),
      expectation({ expectationId: 'e3', sourceSystem: 'fuel-gamma', adapterScope: 'transactions' })
    ];
    const receipts = [
      divergenceReceipt({ receiptId: 'r2', sourceSystem: 'eld-beta', adapterScope: 'locations', extractionOccurredAtMs: NOW - 30 * 60 * 1000 }),
      divergenceReceipt({ receiptId: 'r1', extractionOccurredAtMs: NOW - 2 * HOUR })
    ];
    const forward = JSON.stringify(classifyIngestionDivergences(expectations, receipts, NOW));
    const permuted = JSON.stringify(classifyIngestionDivergences(
      [expectations[2]!, expectations[0]!, expectations[1]!],
      [receipts[1]!, receipts[0]!],
      NOW
    ));
    expect(forward).toBe(permuted);
    // verdicts ascending by expectationId
    const report = classifyIngestionDivergences(expectations, receipts, NOW)!;
    expect(report.verdicts.map((v) => v.expectationId)).toEqual(['e1', 'e2', 'e3']);
  });

  it('refuses invalid inputs fail-closed', () => {
    expect(classifyIngestionDivergences([expectation({ expectationId: 'e1' }), expectation({ expectationId: 'e1' })], [], NOW)).toBeNull();
    expect(classifyIngestionDivergences([expectation({ expectationId: 'e1', dueAtMs: -1 })], [], NOW)).toBeNull();
    expect(classifyIngestionDivergences([], [divergenceReceipt({ receiptId: 'r1', contentHash: '' })], NOW)).toBeNull();
    expect(classifyIngestionDivergences([], [], 2.5)).toBeNull();
  });

  it('multi-expectation matrix resolves each classification independently with exact counts', () => {
    const report = classifyIngestionDivergences(
      [
        expectation({ expectationId: 'e-missing', sourceSystem: 'never-arrived', adapterScope: 'x' }),
        expectation({ expectationId: 'e-late', sourceSystem: 'tms-alpha', adapterScope: 'shipments' }),
        expectation({ expectationId: 'e-conflict', sourceSystem: 'eld-beta', adapterScope: 'locations', expectedContentHash: 'wanted' }),
        expectation({ expectationId: 'e-satisfied', sourceSystem: 'fuel-gamma', adapterScope: 'transactions' })
      ],
      [
        divergenceReceipt({ receiptId: 'r1', sourceSystem: 'tms-alpha', adapterScope: 'shipments', extractionOccurredAtMs: NOW - 10 * 60 * 1000 }),
        divergenceReceipt({ receiptId: 'r2', sourceSystem: 'eld-beta', adapterScope: 'locations', contentHash: 'unwanted', extractionOccurredAtMs: NOW - 2 * HOUR }),
        divergenceReceipt({ receiptId: 'r3', sourceSystem: 'fuel-gamma', adapterScope: 'transactions', extractionOccurredAtMs: NOW - 2 * HOUR })
      ],
      NOW
    )!;
    expect(report.counts).toEqual({ satisfied: 1, missing: 1, conflicting: 1, late: 1 });
    const byId = Object.fromEntries(report.verdicts.map((v) => [v.expectationId, v.classification]));
    expect(byId).toEqual({ 'e-missing': 'missing', 'e-late': 'late', 'e-conflict': 'conflicting', 'e-satisfied': 'satisfied' });
  });
});
