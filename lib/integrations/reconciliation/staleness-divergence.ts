/**
 * Ingestion reconciliation depth — per-source-system staleness aggregation and
 * divergence classification (CTO retasking round-6, software-factory lane,
 * assignment 3). Extension of the reconciliation plane established in
 * control-totals.ts (PR171, data-analyst) — this module adds the temporal and
 * expectation-comparison axes; it never recomputes control totals and never
 * duplicates that logic.
 *
 * Design doctrine (binding, carried from the reconciliation plane):
 * 1. PURITY — no I/O, no clock, no database. All temporal inputs arrive as
 *    integer milliseconds; evaluation time is an explicit parameter. The
 *    analytics are locally testable in full.
 * 2. EXACTNESS — integer-millisecond arithmetic throughout. Non-integer or
 *    negative inputs refuse (fail-closed), never coerce.
 * 3. FAIL-CLOSED CLASSIFICATION — freshness must be earned by evidence: a
 *    source system with zero receipts is 'unknown', never fresh. Future-dated
 *    extraction timestamps never substantiate freshness and never satisfy an
 *    expectation cleanly — receipt metadata contradicting temporal reality is
 *    evidence corruption, classified as conflicting.
 * 4. ADJ-7 CANONICAL ORDER — all outputs are ordered ascending by stable
 *    identity (source system name, expectation id). Input permutation must
 *    not affect output bytes; the permutation-invariance pin is part of the
 *    test surface. Aggregation never relies on input order.
 * 5. TRICHOTOMY HONESTY — divergence classification is exactly missing /
 *    conflicting / late, with precedence documented in-code: conflicting
 *    outranks late because content divergence is never benign while timing
 *    can be schedule variance. Receipts with no expectation are NOT silent —
 *    they surface in the orthogonal unexpectedReceipts field, outside the
 *    trichotomy by design.
 */

// ---------------------------------------------------------------------------
// Staleness aggregation
// ---------------------------------------------------------------------------

/** Projection of one ingestion receipt for staleness analysis. */
export type IngestionReceiptProjection = {
  receiptId: string;
  sourceSystem: string;
  adapterScope: string;
  /** integer epoch milliseconds when the extraction occurred at the source */
  extractionOccurredAtMs: number;
};

export type SourceSystemFreshnessState = 'fresh' | 'stale' | 'unknown';

export type SourceSystemStaleness = {
  sourceSystem: string;
  state: SourceSystemFreshnessState;
  /** integer ms age of the newest trustworthy extraction; null when unknown */
  ageMs: number | null;
  /** iso8601 of the newest trustworthy extraction; null when unknown */
  latestExtractionAt: string | null;
  receiptCount: number;
  /** distinct adapter scopes observed for this source system */
  scopeCount: number;
  /**
   * receipts whose extraction timestamp is future-dated relative to
   * evaluation — evidence corruption texture, counted loudly and excluded
   * from freshness determination (anti-relabeling: corruption cannot
   * manufacture freshness)
   */
  futureDatedReceiptCount: number;
};

export type StalenessThresholds = {
  /** default freshness window in integer ms for any source system */
  defaultMs: number;
  /** per-source-system override windows */
  perSourceSystemMs?: Record<string, number>;
};

function isNonNegativeIntegerMs(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0 && Number.isSafeInteger(value);
}

function receiptProjectionValid(receipt: unknown): receipt is IngestionReceiptProjection {
  if (!receipt || typeof receipt !== 'object') return false;
  const r = receipt as IngestionReceiptProjection;
  if (typeof r.receiptId !== 'string' || r.receiptId.length === 0) return false;
  if (typeof r.sourceSystem !== 'string' || r.sourceSystem.length === 0) return false;
  if (typeof r.adapterScope !== 'string' || r.adapterScope.length === 0) return false;
  if (!isNonNegativeIntegerMs(r.extractionOccurredAtMs)) return false;
  return true;
}

/**
 * aggregateStalenessBySourceSystem — per-source-system freshness aggregation.
 * Pure, total, deterministic. Returns null on any invalid input (fail-closed:
 * a corrupt input stream must not produce plausible-looking freshness).
 *
 * Trustworthy-latest selection is order-independent by construction: the
 * maximum timestamp is permutation-invariant; ties on identical timestamps
 * are equivalent for every output field. Output rows are ascending by source
 * system identity per ADJ-7.
 */
export function aggregateStalenessBySourceSystem(
  receipts: readonly IngestionReceiptProjection[],
  evaluatedAtMs: number,
  thresholds: StalenessThresholds
): SourceSystemStaleness[] | null {
  if (!isNonNegativeIntegerMs(evaluatedAtMs)) return null;
  if (!thresholds || typeof thresholds !== 'object') return null;
  if (!isNonNegativeIntegerMs(thresholds.defaultMs) || thresholds.defaultMs === 0) return null;
  if (thresholds.perSourceSystemMs !== undefined) {
    if (!thresholds.perSourceSystemMs || typeof thresholds.perSourceSystemMs !== 'object') return null;
    for (const value of Object.values(thresholds.perSourceSystemMs)) {
      if (!isNonNegativeIntegerMs(value) || value === 0) return null;
    }
  }
  if (!Array.isArray(receipts)) return null;
  const seenReceiptIds = new Set<string>();
  for (const receipt of receipts) {
    if (!receiptProjectionValid(receipt)) return null;
    if (seenReceiptIds.has(receipt.receiptId)) return null; // duplicate receipt identity — input stream corrupt
    seenReceiptIds.add(receipt.receiptId);
  }

  const bySourceSystem = new Map<string, {
    receiptCount: number;
    scopes: Set<string>;
    newestTrustworthyMs: number | null;
    futureDatedCount: number;
  }>();

  for (const receipt of receipts) {
    const entry = bySourceSystem.get(receipt.sourceSystem) ?? {
      receiptCount: 0,
      scopes: new Set<string>(),
      newestTrustworthyMs: null,
      futureDatedCount: 0
    };
    entry.receiptCount += 1;
    entry.scopes.add(receipt.adapterScope);
    if (receipt.extractionOccurredAtMs > evaluatedAtMs) {
      entry.futureDatedCount += 1;
    } else if (entry.newestTrustworthyMs === null || receipt.extractionOccurredAtMs > entry.newestTrustworthyMs) {
      entry.newestTrustworthyMs = receipt.extractionOccurredAtMs;
    }
    bySourceSystem.set(receipt.sourceSystem, entry);
  }

  const rows: SourceSystemStaleness[] = [];
  for (const [sourceSystem, entry] of bySourceSystem) {
    const thresholdMs = thresholds.perSourceSystemMs?.[sourceSystem] ?? thresholds.defaultMs;
    if (entry.newestTrustworthyMs === null) {
      rows.push({
        sourceSystem,
        state: 'unknown',
        ageMs: null,
        latestExtractionAt: null,
        receiptCount: entry.receiptCount,
        scopeCount: entry.scopes.size,
        futureDatedReceiptCount: entry.futureDatedCount
      });
      continue;
    }
    const ageMs = evaluatedAtMs - entry.newestTrustworthyMs;
    rows.push({
      sourceSystem,
      state: ageMs <= thresholdMs ? 'fresh' : 'stale',
      ageMs,
      latestExtractionAt: new Date(entry.newestTrustworthyMs).toISOString(),
      receiptCount: entry.receiptCount,
      scopeCount: entry.scopes.size,
      futureDatedReceiptCount: entry.futureDatedCount
    });
  }
  rows.sort((a, b) => (a.sourceSystem < b.sourceSystem ? -1 : a.sourceSystem > b.sourceSystem ? 1 : 0));
  return rows;
}

// ---------------------------------------------------------------------------
// Divergence classification — missing vs conflicting vs late
// ---------------------------------------------------------------------------

/** One expected ingestion — what the feed schedule asserts should exist. */
export type IngestionExpectation = {
  /** stable identity of the expectation, unique within the input stream */
  expectationId: string;
  sourceSystem: string;
  adapterScope: string;
  /**
   * the content hash the expectation asserts, when known — required for
   * conflicting classification; absent means the expectation carries no
   * content assertion (timing-only)
   */
  expectedContentHash?: string;
  /** integer epoch ms by which the ingestion was due */
  dueAtMs: number;
};

export type IngestionDivergenceClass = 'missing' | 'conflicting' | 'late';

export type ExpectationVerdict = {
  expectationId: string;
  sourceSystem: string;
  adapterScope: string;
  classification: IngestionDivergenceClass | 'satisfied';
  detail: string;
};

export type DivergenceReport = {
  verdicts: ExpectationVerdict[];
  /** receipts matching no expectation — outside the trichotomy, never silent */
  unexpectedReceipts: { receiptId: string; sourceSystem: string; adapterScope: string }[];
  counts: { satisfied: number; missing: number; conflicting: number; late: number };
};

function expectationValid(expectation: unknown): expectation is IngestionExpectation {
  if (!expectation || typeof expectation !== 'object') return false;
  const e = expectation as IngestionExpectation;
  if (typeof e.expectationId !== 'string' || e.expectationId.length === 0) return false;
  if (typeof e.sourceSystem !== 'string' || e.sourceSystem.length === 0) return false;
  if (typeof e.adapterScope !== 'string' || e.adapterScope.length === 0) return false;
  if (e.expectedContentHash !== undefined && (typeof e.expectedContentHash !== 'string' || e.expectedContentHash.length === 0)) return false;
  if (!isNonNegativeIntegerMs(e.dueAtMs)) return false;
  return true;
}

/** receipt projection extended with the content hash for expectation matching */
export type DivergenceReceiptProjection = IngestionReceiptProjection & {
  contentHash: string;
};

function divergenceReceiptValid(receipt: unknown): receipt is DivergenceReceiptProjection {
  if (!receiptProjectionValid(receipt)) return false;
  const r = receipt as DivergenceReceiptProjection;
  return typeof r.contentHash === 'string' && r.contentHash.length > 0;
}

/**
 * classifyIngestionDivergences — expectation-vs-actual reconciliation with the
 * missing/conflicting/late trichotomy. Pure, total, deterministic.
 *
 * Matching: an expectation matches the newest trustworthy receipt sharing its
 * (sourceSystem, adapterScope) pair. Classification precedence:
 *   1. no matching receipt at all → 'missing'
 *   2. receipt content hash diverges from the expectation's assertion, or
 *      future-dated metadata contradicts temporal reality → 'conflicting'
 *      (content/metadata divergence is never benign — outranks timing)
 *   3. extraction after the due time → 'late'
 *   4. otherwise → 'satisfied'
 * Returns null on invalid input. Verdicts ascending by expectationId per ADJ-7.
 */
export function classifyIngestionDivergences(
  expectations: readonly IngestionExpectation[],
  receipts: readonly DivergenceReceiptProjection[],
  evaluatedAtMs: number
): DivergenceReport | null {
  if (!isNonNegativeIntegerMs(evaluatedAtMs)) return null;
  if (!Array.isArray(expectations) || !Array.isArray(receipts)) return null;
  const seenExpectationIds = new Set<string>();
  for (const expectation of expectations) {
    if (!expectationValid(expectation)) return null;
    if (seenExpectationIds.has(expectation.expectationId)) return null;
    seenExpectationIds.add(expectation.expectationId);
  }
  const seenReceiptIds = new Set<string>();
  for (const receipt of receipts) {
    if (!divergenceReceiptValid(receipt)) return null;
    if (seenReceiptIds.has(receipt.receiptId)) return null;
    seenReceiptIds.add(receipt.receiptId);
  }

  const matchedReceiptIds = new Set<string>();
  const counts = { satisfied: 0, missing: 0, conflicting: 0, late: 0 };
  const verdicts: ExpectationVerdict[] = [];

  for (const expectation of expectations) {
    const pair = receipts.filter(
      (r) => r.sourceSystem === expectation.sourceSystem && r.adapterScope === expectation.adapterScope
    );
    const trustworthy = pair.filter((r) => r.extractionOccurredAtMs <= evaluatedAtMs);
    const futureDated = pair.filter((r) => r.extractionOccurredAtMs > evaluatedAtMs);
    // newest trustworthy; order-independent (max by timestamp, ties equivalent)
    let newest: DivergenceReceiptProjection | null = null;
    for (const candidate of trustworthy) {
      if (newest === null || candidate.extractionOccurredAtMs > newest.extractionOccurredAtMs) newest = candidate;
    }

    const base = {
      expectationId: expectation.expectationId,
      sourceSystem: expectation.sourceSystem,
      adapterScope: expectation.adapterScope
    };

    if (pair.length === 0) {
      counts.missing += 1;
      verdicts.push({ ...base, classification: 'missing', detail: 'no receipt exists for this source/scope pair — the expected ingestion never arrived' });
      continue;
    }
    for (const r of pair) matchedReceiptIds.add(r.receiptId);

    if (newest === null) {
      counts.conflicting += 1;
      verdicts.push({ ...base, classification: 'conflicting', detail: `only future-dated receipts exist (${futureDated.length}) — receipt metadata contradicts temporal reality; evidence corruption cannot satisfy the expectation` });
      continue;
    }
    if (futureDated.length > 0) {
      counts.conflicting += 1;
      verdicts.push({ ...base, classification: 'conflicting', detail: `${futureDated.length} future-dated sibling receipt(s) contradict temporal reality alongside the matching receipt — evidence corruption texture` });
      continue;
    }
    if (expectation.expectedContentHash !== undefined && newest.contentHash !== expectation.expectedContentHash) {
      counts.conflicting += 1;
      verdicts.push({ ...base, classification: 'conflicting', detail: `content hash diverges — expected ${expectation.expectedContentHash.slice(0, 16)}…, receipt carries ${newest.contentHash.slice(0, 16)}…; present but not what was asserted` });
      continue;
    }
    if (newest.extractionOccurredAtMs > expectation.dueAtMs) {
      counts.late += 1;
      verdicts.push({ ...base, classification: 'late', detail: `extraction ${newest.extractionOccurredAtMs - expectation.dueAtMs}ms after the due time — arrived, but outside the freshness commitment` });
      continue;
    }
    counts.satisfied += 1;
    verdicts.push({ ...base, classification: 'satisfied', detail: 'receipt present, timely, and content-conformant' });
  }

  const unexpectedReceipts = receipts
    .filter((r) => !matchedReceiptIds.has(r.receiptId))
    .map((r) => ({ receiptId: r.receiptId, sourceSystem: r.sourceSystem, adapterScope: r.adapterScope }))
    .sort((a, b) => (a.receiptId < b.receiptId ? -1 : a.receiptId > b.receiptId ? 1 : 0));

  verdicts.sort((a, b) => (a.expectationId < b.expectationId ? -1 : a.expectationId > b.expectationId ? 1 : 0));
  return { verdicts, unexpectedReceipts, counts };
}
