# Settlement detail + write-path measurement — two plan-shape hazards confirmed, one P1 item measured-covered

**Date:** 2026-12-18
**Author:** Latency Optimizer (HaulStrata fleet)
**Status:** evidence only; product surfaces frozen; no patch proposed for landing during freeze
**Surfaces:** `app/(authenticated)/settlements/[id]/page.tsx:12-37` (detail fan-out), `lib/actions/settlements.ts:106-114` (draft selection), `lib/actions/settlements.ts:910-912` (reversal check)
**Cross-references:** `index-gap-analysis.md` P1 items 7–9 (statuses updated by this measurement); `settlements-performance-measurement-2026-12-17.md` (list-surface sibling)

---

## 1. Question

P1 items 7–9 of the static matrix were never plan-verified: freight statement-detail access, draft-selection write path, journal reversal lookup. This measurement closes them with exact production query texts under runtime management RLS, plus the full detail-page fan-out.

## 2. Method

- Scratch `lpos_latency_settlement_scratch` (3,867 freight rows, 10,617 lines, 338 statements, 347 journal entries), runtime management RLS.
- Worst-case parameterization: the statement with the most freight rows (13) selected programmatically.
- Exact query texts verbatim; EXPLAIN (ANALYZE, BUFFERS); 5 interleaved samples each; detail fan-out serial wall in production order.

## 3. Results

### 3.1 Detail fan-out — serial wall 7.2–7.8ms total, but one plan-shape hazard

| query | median | hits | plan shape | verdict |
|---|---:|---:|---|---|
| statement by id | 0.4ms | 9 | pk/composite index | covered |
| lines by statement | 0.8ms | 74 | `settlement_lines_statement_idx` | covered |
| **freight by statement** | 0.6ms | 254 | **Seq Scan freight_transactions** | **hazard confirmed** |
| reconciliation | <0.1ms | 2 | `reconciliation_records_settlement_idx` | covered |
| floor deferrals / recoupments | ≤0.1ms | 2 | small-table scans | covered at this cardinality |

### 3.2 Write-path shapes

| query | median | hits | plan shape | verdict |
|---|---:|---:|---|---|
| draft selection (org+contractor+contract+status+window+null-statement) | 0.2ms | 7 | `freight_transactions_settlement_window` index | **measured-covered — P1 #8 closed negative** |
| reversal check (org+reversal_of_id+posted limit 1) | <0.1ms | 20 | `Limit > Sort` scan of journal_entries | **hazard confirmed at plan level** |

## 4. Verdicts

1. **P1 #7 (freight statement-detail index) upgraded to evidence-supported.** The production query executes as a **full sequential scan** of `freight_transactions` filtered down to 13 rows — there is no usable index on `settlement_statement_id`. At fixture scale this is only 0.6ms/254 hits because the table is small and cached, but scan breadth is the entire table per detail-page view, so cost scales linearly with total freight volume (and every scanned row pays direct-policy evaluation at runtime, compounding linearly). `(organization_id, settlement_statement_id)` — optionally with `freight_date` for the ordering — is the one clearly evidence-supported new index in the settlements read domain. Unlike the org-time index class refuted elsewhere, this is an equality-selective access path with a tiny result set: the index reduces rows scanned by orders of magnitude rather than reordering a scan the query needs anyway.
2. **P1 #9 (journal reversal lookup) confirmed as a scale-dependent hazard, evidence-ranked below #7.** The reversal check scans `journal_entries` without a reversal-leading index; trivial at 347 rows but linear in journal volume, and reversal checks execute inside write paths (settlement reversal posting) where latency is user-visible. Partial index `(organization_id, reversal_of_id) where reversal_of_id is not null` remains the candidate; justified but smaller in absolute exposure since reversal checks are infrequent write-path events rather than per-page-view reads.
3. **P1 #8 (draft-selection write path) measured-covered, closed negative.** The exact production shape uses `freight_transactions_settlement_window` — 0.2ms/7 hits. No index work needed; the static matrix's candidate is unnecessary.
4. **Everything else on the detail page is covered** — total non-freight fan-out is <2ms. No other gaps.
5. **Interaction with the RLS canon:** these two hazards are complementary to the scalar pilot, not subsumed by it. Scalar form cuts per-row cost; these indexes cut rows scanned. Even with scalar RLS, a production-scale freight table would still seq-scan a large heap per page view. Both levers are needed; neither substitutes for the other.

## 5. Honest limitations

- **Single-org fixture caveat:** all fixture rows share one org, so org-selective indexes show no benefit in this substrate and the planner's seq-scan choice is partly fixture-realistic — but the absence of any statement-leading access path is data-independent fact visible in the plan, and production multi-org scale only strengthens the verdict.
- Journal fixture (347 entries) is small; the reversal hazard is a plan-shape + scaling argument, not a measured large-table cost. The 30k-entry clone used for the reporting measurement was dropped before this probe; cost projection at scale is arithmetic, not measured.
- `FOR UPDATE` locking semantics of the draft selection not exercised (read-only probe); lock acquisition adds no scan cost beyond the measured shape.

## 6. Reproducibility

Query texts verbatim from the frozen checkout; worst-case statement selected programmatically (13 freight rows). Probe script temporary and removed. Read-only measurement; no clones, no DDL.
