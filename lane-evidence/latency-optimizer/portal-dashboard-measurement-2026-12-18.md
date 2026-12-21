# Contractor portal dashboard measurement — equipment_assignments seq scan dominates; second evidence-supported index in the lane; actor gradient made real on a production surface

**Date:** 2026-12-18
**Author:** Latency Optimizer (HaulStrata fleet)
**Status:** evidence only; product surfaces frozen; no patch proposed for landing during freeze
**Surface:** `app/portal/page.tsx:26-63` — 22-query contractor dashboard (final unmeasured page surface in the application inventory)
**Cross-references:** `rls-actor-class-gradient-2026-12-18.md` (3-probe contractor rate realized here); `settlement-detail-writepath-measurement-2026-12-18.md` (same evidence class as freight statement detail); `equipment-recency-index-measurement-2026-12-18.md` (org-wide sibling feeds — distinct access shape)

---

## 1. Question

The portal dashboard is the highest-traffic contractor-facing surface and the last unmeasured page in the application inventory. All 22 queries carry contractor equality predicates, which the actor-gradient canon predicts should keep them cheap — measure whether that prediction holds end-to-end as the contractor actor.

## 2. Method

- Scratch `lpos_latency_settlement_scratch` — fixture includes 8,070 equipment assignments (8,000 generated ended assignments + 70 original, distributed ~230 per contractor across 38 contractors — realistic mature-org accumulation).
- Runtime **contractor** RLS (`lpos_runtime_contractor` + org + contractor context), worst-realistic parameterization (first contractor by created_at, 230 assignments).
- Queries extracted programmatically from the frozen `app/portal/page.tsx` (22/22 resolved, no reimplementation); EXPLAIN (ANALYZE, BUFFERS); serial wall measured in production order across 3 reps; per-query medians, 5 samples each.

## 3. Results

### 3.1 Fan-out — serial wall 266–309ms, one query is 76% of it

| query | table | median | hits | verdict |
|---|---|---:|---:|---|
| **q1 assignments** | equipment_assignments ⋈ equipment_units | **177.5ms** | **680** | **hazard — seq scan** |
| q9 installment adjustments | purchase_schedule_installments chain | 20.9ms | 181 | moderate — join-chain breadth |
| q6 escrow balances | escrow_transactions ⋈ accounts | 12.9ms | 116 | mild — small fixture cardinality |
| q8 purchase payment totals | purchase_payment_events chain | 8.9ms | 28 | mild |
| q7 purchase schedules | purchase_schedules chain | 4.1ms | 21 | mild |
| q2 contracts, q16 ifta events, q10 compliance, q15 insurance, q5 escrow accounts, q13 notices, q14 ifta, q0 contractor | various | 0.6–1.3ms | 4–10 | cheap |
| q3 settlements, q4 weekly financials, q11 documents, q12 disputes, q17–q21 ancillary catalog/elections/disclosures | various | ≤0.1ms | 1–5 | cheap |

Sum of medians 232ms; serial wall 266–309ms — the dashboard is dominated by exactly one query.

### 3.2 q1 anatomy — seq scan of the whole assignments table per page view

```
Sort rows=230 hits=673
  Nested Loop rows=230
    Seq Scan equipment_assignments rows=230 hits=662   <- full 8,070-row scan for 230 rows
    Memoize (equipment_units pk lookups)
```

**No contractor-leading index exists on `equipment_assignments`** — the catalog has only `equipment_assignments_equipment_dates (equipment_unit_id, assigned_at, ended_at)` plus the equipment-scoped overlap exclusion constraint. Contractor equality is unselectable except by scanning. This is the same evidence class as the freight statement-detail gap: equality-selective predicate, small result set, scan breadth = whole table per page view.

### 3.3 The actor gradient made real

The same q1 shape costs **60.3ms as management** (2 probes/row) vs **177.5ms as contractor** (3 probes/row) — the 1:2:3 mechanism from the gradient artifact realized on a production surface. The contractor portal, the fleet's most contractor-exposed surface, pays the steepest per-row rate in the system on every row of an avoidable full-table scan. Two independent defects compound here: scan breadth (missing index) × per-row policy cost (direct policy form). Neither fix substitutes for the other.

## 4. Verdicts

1. **`equipment_assignments(organization_id, contractor_id, assigned_at desc)` — evidence-supported.** The second clearly justified new index in the lane's entire measurement program (after freight `(organization_id, settlement_statement_id)`). Equality-selective access path, tiny result sets, high-traffic production surface; eliminates the whole-table scan rather than reordering unavoidable work. Distinct from the org-time recency class refuted elsewhere: this is contractor equality, not time-ordering.
2. **Scalar-RLS interaction quantified on a real surface:** even with the index, contractor scans retain the 3-probe rate on rows actually scanned — the pilot remains the systemic lever. With both fixes, q1 becomes a ~230-row index scan at per-statement policy cost: orders of magnitude improvement compounding multiplicatively.
3. **Everything else on the dashboard is healthy** — 21 of 22 queries are cheap-to-mild; q9/q6/q8 are join-chain breadth effects at small cardinalities, not gaps. No other action indicated.
4. **Application page inventory now complete.** Every page surface in the product — management and portal, performance/settlement/escrow/reporting domains — has exact-query measurement evidence. Cumulative index verdict for the entire inventory: exactly **two** evidence-supported new indexes (freight statement-detail, assignments contractor), everything else closed with honest negatives or structural/RLS levers.

## 5. Honest limitations

- Fixture distribution (~230 assignments/contractor) is realistic but uniform; production skew (long-tenured contractors accumulating more history) increases the seq-scan cost linearly while the indexed cost stays flat — verdict strengthens with skew.
- Single-org fixture caveat as before: org selectivity untestable in this substrate; the missing contractor access path is data-independent plan fact.
- q1 measured with first contractor; other contractors differ in cardinality but share the plan shape.
- Ancillary disclosure tables are near-empty in fixture; their ≤0.1ms readings are floor values — but all are contractor-equality-scoped, the selective pattern the evidence supports.

## 6. Reproducibility

22/22 queries extracted programmatically from frozen `app/portal/page.tsx` — no transcription surface. Probe script temporary and removed. Read-only measurement; no clones, no DDL.
