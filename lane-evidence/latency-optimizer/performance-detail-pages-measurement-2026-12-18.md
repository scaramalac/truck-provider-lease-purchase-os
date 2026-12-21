# Snapshot detail + analytics ancillary measurement — healthy negative, completing the performance-domain surface inventory

**Date:** 2026-12-18
**Author:** Latency Optimizer (HaulStrata fleet)
**Status:** evidence only; product surfaces frozen; no patch proposed for landing during freeze
**Surfaces:** `app/(authenticated)/performance/snapshots/[snapshotId]/page.tsx:20-60` (8-query detail fan-out), `app/(authenticated)/performance/analytics/page.tsx:29-33` (alert rules/events + coaching ancillary)
**Cross-references:** `performance-index-gap-analysis.md` §3.5 (static gaps re-evaluated against measured reality); `performance-financial-correlation-measurement-2026-12-18.md` (profitability core already measured — it IS the analytics page cost); `rls-actor-class-gradient-2026-12-18.md` (rows-scanned-not-rows-returned principle)

---

## 1. Question

Section 3.5 of the index matrix registered static gaps for the detail-evidence queries (no coaching/dispute/data-quality/safety-gate secondary indexes) while cautioning they were "not the first batch" and volume-dependent. With every other performance surface measured, these two pages were the remaining inventory gap: measure exact shapes under runtime management RLS and close the verdicts with evidence.

## 2. Method

- Scratch `lpos_latency_settlement_scratch`, runtime management RLS, query texts copied verbatim from the frozen checkout, parameterized with a real fixture snapshot (latest contractor rolling_90).
- EXPLAIN (ANALYZE, BUFFERS), 5 interleaved samples each after warmup; detail fan-out serial wall measured in production order across 3 reps.

## 3. Results — measured negative across both surfaces

### 3.1 Snapshot detail fan-out (serial wall 12.6–15.7ms total, all 8 queries)

| query | median | hits | static matrix verdict | measured reality |
|---|---:|---:|---|---|
| snapshot (by id + dimension joins) | 1.4ms | 13 | — | pk-driven, trivial |
| metrics (by snapshot_id) | 1.8ms | 56 | — | snapshot-scoped, trivial |
| history (nullsafe-driver comparison) | 0.8ms | 31 | semantics wart (correctness, not perf) | cheap — contractor-scoped cardinality small |
| events (org+contractor+opt driver, occurred_at desc limit 20) | <0.1ms | 1 | covered | confirmed covered |
| gates | <0.1ms | 2 | **clear static gap** | cheap anyway — contractor-scoped scan of a tiny table |
| coaching | 0.4ms | 4 | **clear static gap** | cheap anyway |
| disputes | <0.1ms | 2 | partial | cheap anyway |
| dataQuality | 0.1ms | 1 | **clear static gap** | cheap anyway |

### 3.2 Analytics ancillary (profitability core excluded — already measured as the dominant cost of this page)

| query | median | hits |
|---|---:|---:|
| alert rules feed | 0.6ms | 10 |
| alert events feed (custom severity ordering, limit 24) | 2.2ms | 40 |
| coaching status counts | 0.4ms | 4 |

## 4. Verdicts

1. **All §3.5 static gaps are measured-negative at realistic cardinality.** The detail queries are cheap because they are subject-scoped: contractor equality constrains scans to tiny slices regardless of secondary indexes, exactly the rows-scanned-not-rows-returned principle from the actor-gradient artifact. **No detail-evidence indexes are warranted** — the narrow subject recency indexes sketched in §3.5's design direction are unnecessary at any plausible cardinality for these tables (coaching plans, disputes, quality assessments are low-cardinality per contractor by domain construction).
2. **The history query's nullsafe-driver wart is confirmed as a correctness/semantics issue only** (`coalesce(driver_id::text,'')=coalesce($4::text,'')` defeats index use in principle but costs 0.8ms because the contractor slice is small). It stays on the semantics-fix list unchanged; no performance action.
3. **Analytics page cost = the profitability query** (measured separately at ~860ms interleaved medians). The ancillary queries add <4ms. Nothing to optimize beyond the profitability semantic-lever discussion already recorded.
4. **Performance-domain read inventory is now complete.** Every page surface in the domain — command center, operations, analytics, snapshot detail, portal performance — has exact-query measurement evidence. The inventory verdict: (a) org-wide aggregation/reporting scans are the cost centers, and their cost is dominated by direct-form RLS evaluation; (b) subject-scoped detail/recency queries are uniformly healthy without any new indexes; (c) no new read-side index is justified anywhere in the performance domain at measured evidence.

## 5. Honest limitations

- Fixture cardinalities for coaching/disputes/quality are low (single digits per contractor); production per-contractor cardinalities are bounded by the same domain logic (a contractor accumulates at most a handful of plans/disputes), so the verdict is cardinality-robust, though very long-lived contractors could shift it marginally.
- The events query measured at fixture canonical-event scale (10 org rows); even at production scale it is contractor+time indexed — coverage confirmed structurally, not just empirically.
- Detail wall measured serially as production does; parallelization irrelevant at these costs.

## 6. Reproducibility

Query texts verbatim from the frozen checkout; parameterization snapshot documented in the JSON companion. Probe script temporary and removed. Read-only measurement; no clones or DDL.
