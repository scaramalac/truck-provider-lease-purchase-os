/**
 * Ingestion reconciliation analytics — control-total recomputation
 * (CTO retasking round-5, data-analyst lane, assignment 5 follow-on).
 *
 * Independent recomputation of batch totals vs the ingestion ledger's recorded
 * totals, with divergence detection. The control philosophy: the ledger
 * (software-factory, PR168) records what it extracted; this module recomputes
 * what the totals SHOULD be from the extraction records themselves, and any
 * divergence between recorded and recomputed is a signal — never silently
 * absorbed. Reconciliation that cannot detect divergence is not a control.
 *
 * Design doctrine (binding):
 * 1. FAIL-CLOSED COMPARISON — anything not positively matching classifies as
 *    divergence, never as match. Malformed inputs, missing records, shape
 *    invalidity: all diverge. Match is the narrow positive outcome and must be
 *    earned by exact arithmetic.
 * 2. PURITY — recomputation and comparison are pure functions. No I/O, no
 *    clock, no database. The analytics core is locally testable in full; the
 *    ledger-reading integration is a thin provisioning of inputs, registered
 *    as residue in this header (integration test coverage when the ledger
 *    lands in canon).
 * 3. EXACTNESS BY DEFAULT — monetary and count comparisons are exact integer
 *    arithmetic. Float inputs are rejected (fail-closed): binary floating
 *    point has no place in control totals. Quantities are integers in the
 *    smallest documented unit (cents, milliseconds, units).
 * 4. INDEPENDENCE — this module never imports from the ledger implementation.
 *    The types here are the reconciliation-plane projection of the ledger
 *    contract as documented in PR168 evidence; duplication of shape is
 *    deliberate: independent recomputation that shares the implementation
 *    under test is not independent.
 *
 * Surface coordination (per directive): lib/integrations/reconciliation/ is
 * disjoint by construction; the ledger contract consumed is the documented
 * PR168 shape — append-only receipts keyed (organization, scope, content_hash)
 * with per-batch recorded totals. Registered in canon before writing.
 */

// ---------------------------------------------------------------------------
// Reconciliation-plane projection types (deliberately independent of the
// ledger implementation — see doctrine 4)
// ---------------------------------------------------------------------------

/** One extraction record as projected for recomputation. */
export type ExtractionRecord = {
  recordId: string;
  batchId: string;
  /** integer amount in the smallest documented unit — never float */
  amountMinor: number;
  quantity: number;
};

/** The ledger's recorded batch receipt — what the ingestion plane asserts. */
export type BatchReceipt = {
  batchId: string;
  recordedTotalMinor: number;
  recordedCount: number;
  recordedQuantityTotal: number;
  contentHash: string;
};

export type DivergenceKind =
  | 'total-mismatch'
  | 'count-mismatch'
  | 'quantity-mismatch'
  | 'missing-records'
  | 'unexpected-records'
  | 'malformed-input'
  | 'empty-batch';

export type ReconciliationVerdict =
  | { status: 'match'; batchId: string; recomputedTotalMinor: number; recomputedCount: number }
  | {
      status: 'divergence';
      batchId: string;
      divergences: DivergenceKind[];
      recordedTotalMinor: number;
      recomputedTotalMinor: number;
      recordedCount: number;
      recomputedCount: number;
      detail: string;
    };

function isNonNegativeInteger(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0;
}

function extractionRecordValid(record: ExtractionRecord): boolean {
  if (!record || typeof record !== 'object') return false;
  if (typeof record.recordId !== 'string' || record.recordId.length === 0) return false;
  if (typeof record.batchId !== 'string' || record.batchId.length === 0) return false;
  if (!isNonNegativeInteger(record.amountMinor)) return false;
  if (!isNonNegativeInteger(record.quantity)) return false;
  return true;
}

function batchReceiptValid(receipt: BatchReceipt): boolean {
  if (!receipt || typeof receipt !== 'object') return false;
  if (typeof receipt.batchId !== 'string' || receipt.batchId.length === 0) return false;
  if (!isNonNegativeInteger(receipt.recordedTotalMinor)) return false;
  if (!isNonNegativeInteger(receipt.recordedCount)) return false;
  if (!isNonNegativeInteger(receipt.recordedQuantityTotal)) return false;
  if (typeof receipt.contentHash !== 'string' || receipt.contentHash.length === 0) return false;
  return true;
}

/**
 * recomputeControlTotals — pure aggregation over extraction records for one
 * batch. Records belonging to other batches are ignored (callers may pass a
 * mixed stream; the batch projection is this function's responsibility).
 * Returns null on any invalid record — fail-closed: a malformed input stream
 * must not produce a plausible-looking total.
 */
export function recomputeControlTotals(
  records: readonly ExtractionRecord[],
  batchId: string
): { totalMinor: number; count: number; quantityTotal: number } | null {
  if (typeof batchId !== 'string' || batchId.length === 0) return null;
  if (!Array.isArray(records)) return null;
  let totalMinor = 0;
  let count = 0;
  let quantityTotal = 0;
  const seen = new Set<string>();
  for (const record of records) {
    if (!extractionRecordValid(record)) return null;
    if (record.batchId !== batchId) continue;
    if (seen.has(record.recordId)) return null; // duplicate record id — input stream corrupt
    seen.add(record.recordId);
    totalMinor += record.amountMinor;
    quantityTotal += record.quantity;
    count += 1;
  }
  return { totalMinor, count, quantityTotal };
}

/**
 * reconcileBatch — the control verdict. Pure, total, fail-closed. 'match'
 * requires: valid inputs, exact equality of totals AND count AND quantity,
 * recorded count nonzero-consistent (an empty batch receipt carrying count
 * zero with empty extraction stream is a match ONLY if the receipt itself
 * asserts zero — registered boundary), and no record-stream corruption.
 * Every other shape diverges with enumerated kinds. Never throws.
 */
export function reconcileBatch(
  records: readonly ExtractionRecord[],
  receipt: BatchReceipt
): ReconciliationVerdict {
  try {
    if (!batchReceiptValid(receipt)) {
      return {
        status: 'divergence',
        batchId: typeof receipt?.batchId === 'string' ? receipt.batchId : '[invalid]',
        divergences: ['malformed-input'],
        recordedTotalMinor: 0,
        recomputedTotalMinor: 0,
        recordedCount: 0,
        recomputedCount: 0,
        detail: 'receipt fails shape validation — cannot reconcile against invalid assertion'
      };
    }
    const recomputed = recomputeControlTotals(records, receipt.batchId);
    if (recomputed === null) {
      return {
        status: 'divergence',
        batchId: receipt.batchId,
        divergences: ['malformed-input'],
        recordedTotalMinor: receipt.recordedTotalMinor,
        recomputedTotalMinor: 0,
        recordedCount: receipt.recordedCount,
        recomputedCount: 0,
        detail: 'extraction record stream invalid or corrupt — recomputation refused'
      };
    }
    const divergences: DivergenceKind[] = [];
    if (recomputed.count < receipt.recordedCount) {
      divergences.push('missing-records');
    }
    if (recomputed.count === 0 && receipt.recordedCount === 0) {
      divergences.push('empty-batch');
    }
    if (recomputed.count > receipt.recordedCount) {
      divergences.push('unexpected-records');
    }
    if (recomputed.totalMinor !== receipt.recordedTotalMinor) {
      divergences.push('total-mismatch');
    }
    if (recomputed.count !== receipt.recordedCount) {
      divergences.push('count-mismatch');
    }
    if (recomputed.quantityTotal !== receipt.recordedQuantityTotal) {
      divergences.push('quantity-mismatch');
    }
    if (divergences.length > 0) {
      return {
        status: 'divergence',
        batchId: receipt.batchId,
        divergences,
        recordedTotalMinor: receipt.recordedTotalMinor,
        recomputedTotalMinor: recomputed.totalMinor,
        recordedCount: receipt.recordedCount,
        recomputedCount: recomputed.count,
        detail: `divergence kinds: ${divergences.join(',')}`
      };
    }
    return {
      status: 'match',
      batchId: receipt.batchId,
      recomputedTotalMinor: recomputed.totalMinor,
      recomputedCount: recomputed.count
    };
  } catch {
    return {
      status: 'divergence',
      batchId: '[exception]',
      divergences: ['malformed-input'],
      recordedTotalMinor: 0,
      recomputedTotalMinor: 0,
      recordedCount: 0,
      recomputedCount: 0,
      detail: 'reconciliation arithmetic raised — fail-closed divergence'
    };
  }
}

/**
 * reconcileBatchSeries — batch-level aggregation over many receipts. Returns
 * per-batch verdicts plus the series-level summary a gate harness consumes:
 * any divergence anywhere fails the series. A series with zero receipts is
 * NOT a pass — vacuity fail-closed: no evidence is not evidence of no
 * divergence.
 */
export function reconcileBatchSeries(
  records: readonly ExtractionRecord[],
  receipts: readonly BatchReceipt[]
): { verdicts: ReconciliationVerdict[]; seriesPasses: boolean; divergenceBatchCount: number; vacuous: boolean } {
  const verdicts = receipts.map((receipt) => reconcileBatch(records, receipt));
  const divergenceBatchCount = verdicts.filter((v) => v.status === 'divergence').length;
  const vacuous = receipts.length === 0;
  return {
    verdicts,
    seriesPasses: !vacuous && divergenceBatchCount === 0,
    divergenceBatchCount,
    vacuous
  };
}
