import { describe, expect, it } from 'vitest';
import {
  recomputeControlTotals,
  reconcileBatch,
  reconcileBatchSeries,
  type ExtractionRecord,
  type BatchReceipt
} from '@/lib/integrations/reconciliation/control-totals';

function record(overrides: Partial<ExtractionRecord> = {}): ExtractionRecord {
  return {
    recordId: 'r-1',
    batchId: 'b-1',
    amountMinor: 1000,
    quantity: 2,
    ...overrides
  };
}

function receipt(overrides: Partial<BatchReceipt> = {}): BatchReceipt {
  return {
    batchId: 'b-1',
    recordedTotalMinor: 3000,
    recordedCount: 3,
    recordedQuantityTotal: 6,
    contentHash: 'deadbeef',
    ...overrides
  };
}

function batchRecords(batchId = 'b-1', count = 3, amountEach = 1000, qtyEach = 2): ExtractionRecord[] {
  return Array.from({ length: count }, (_, i) => record({ recordId: `r-${i + 1}`, batchId, amountMinor: amountEach, quantity: qtyEach }));
}

describe('recomputeControlTotals — pure aggregation, fail-closed', () => {
  it('sums only records of the target batch from a mixed stream', () => {
    const mixed = [...batchRecords('b-1', 3), ...batchRecords('b-2', 2)];
    const result = recomputeControlTotals(mixed, 'b-1');
    expect(result).toEqual({ totalMinor: 3000, count: 3, quantityTotal: 6 });
  });

  it('returns null on invalid records — a malformed stream must not produce plausible totals', () => {
    const bad = [record(), { ...record({ recordId: 'r-x' }), amountMinor: 1.5 }];
    expect(recomputeControlTotals(bad, 'b-1')).toBeNull();
  });

  it('rejects float amounts — binary floating point has no place in control totals', () => {
    const floaty = [record({ amountMinor: 1000.5 })];
    expect(recomputeControlTotals(floaty, 'b-1')).toBeNull();
  });

  it('duplicate record ids corrupt the stream — null, never silent dedup', () => {
    const dup = [record({ recordId: 'r-1' }), record({ recordId: 'r-1' })];
    expect(recomputeControlTotals(dup, 'b-1')).toBeNull();
  });

  it('returns zero-shape for empty-but-valid streams — recomputation of nothing is nothing', () => {
    expect(recomputeControlTotals([], 'b-1')).toEqual({ totalMinor: 0, count: 0, quantityTotal: 0 });
  });
});

describe('reconcileBatch — the control verdict', () => {
  it('exact agreement across totals, count, and quantity yields match', () => {
    const verdict = reconcileBatch(batchRecords(), receipt());
    expect(verdict.status).toBe('match');
  });

  it('total divergence is detected even when count agrees', () => {
    const records = batchRecords('b-1', 3, 999);
    const verdict = reconcileBatch(records, receipt());
    expect(verdict.status).toBe('divergence');
    if (verdict.status === 'divergence') {
      expect(verdict.divergences).toContain('total-mismatch');
    }
  });

  it('missing records detected when extraction stream is short — partial absence included', () => {
    const verdict = reconcileBatch(batchRecords('b-1', 2), receipt());
    expect(verdict.status).toBe('divergence');
    if (verdict.status === 'divergence') {
      expect(verdict.divergences).toContain('missing-records');
      expect(verdict.divergences).toContain('count-mismatch');
    }
  });

  it('entirely absent extraction stream with nonzero receipt is missing-records', () => {
    const verdict = reconcileBatch([], receipt());
    expect(verdict.status).toBe('divergence');
    if (verdict.status === 'divergence') {
      expect(verdict.divergences).toContain('missing-records');
    }
  });

  it('extra records beyond the receipt classify unexpected-records', () => {
    const verdict = reconcileBatch(batchRecords('b-1', 4), receipt({ recordedCount: 3 }));
    expect(verdict.status).toBe('divergence');
    if (verdict.status === 'divergence') {
      expect(verdict.divergences).toContain('unexpected-records');
    }
  });

  it('quantity divergence detected independently of amount totals', () => {
    const records = batchRecords('b-1', 3, 1000, 3);
    const verdict = reconcileBatch(records, receipt());
    expect(verdict.status).toBe('divergence');
    if (verdict.status === 'divergence') {
      expect(verdict.divergences).toContain('quantity-mismatch');
    }
  });

  it('malformed receipt diverges — never throws, never matches', () => {
    const bad = { ...receipt(), contentHash: '' };
    const verdict = reconcileBatch(batchRecords(), bad);
    expect(verdict.status).toBe('divergence');
    if (verdict.status === 'divergence') {
      expect(verdict.divergences).toContain('malformed-input');
    }
  });

  it('corrupt record stream diverges malformed-input — no plausible-looking output', () => {
    const corrupt = [record({ recordId: 'r-1' }), record({ recordId: 'r-1' })];
    const verdict = reconcileBatch(corrupt, receipt({ recordedCount: 2, recordedTotalMinor: 2000, recordedQuantityTotal: 4 }));
    expect(verdict.status).toBe('divergence');
    if (verdict.status === 'divergence') {
      expect(verdict.divergences).toContain('malformed-input');
    }
  });

  it('empty-batch boundary: zero-count receipt with empty stream diverges as empty-batch — registered boundary', () => {
    const verdict = reconcileBatch([], receipt({ recordedCount: 0, recordedTotalMinor: 0, recordedQuantityTotal: 0 }));
    expect(verdict.status).toBe('divergence');
    if (verdict.status === 'divergence') {
      expect(verdict.divergences).toContain('empty-batch');
    }
  });
});

describe('reconcileBatchSeries — gate-consumable aggregation', () => {
  it('all-matching series passes', () => {
    const verdicts = reconcileBatchSeries(batchRecords(), [receipt()]);
    expect(verdicts.seriesPasses).toBe(true);
    expect(verdicts.vacuous).toBe(false);
  });

  it('any divergence anywhere fails the series', () => {
    const good = receipt();
    const bad = receipt({ batchId: 'b-2', recordedCount: 5 });
    const result = reconcileBatchSeries(batchRecords(), [good, bad]);
    expect(result.seriesPasses).toBe(false);
    expect(result.divergenceBatchCount).toBe(1);
  });

  it('zero receipts is vacuous — NOT a pass: no evidence is not evidence of no divergence', () => {
    const result = reconcileBatchSeries(batchRecords(), []);
    expect(result.seriesPasses).toBe(false);
    expect(result.vacuous).toBe(true);
  });
});
