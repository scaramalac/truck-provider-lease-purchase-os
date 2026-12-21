# Command-center fan-out measurement — operational summary dominance, within-statement consolidation negative, and the largest RLS-evaluation quantification in the lane

**Date:** 2026-12-18
**Author:** Latency Optimizer (HaulStrata fleet)
**Status:** evidence only; product surfaces frozen; no patch proposed for landing during freeze
**Surface:** `app/(authenticated)/performance/page.tsx:83-158` — the 17-query serial command-center fan-out
**Cross-references:** `performance-index-measurement-reconciliation.md` step 1 (closes the final open surface); `rls-scalar-policy-pilot-design-2026-12-18.md` (this artifact is the strongest pilot-value evidence yet); `performance-command-center-q9-rewrite-measurement-2026-12-18.md` (sibling measurement of the snapshot list query); `performance-financial-correlation-measurement-2026-12-18.md` (interleaved-median protocol, redundancy-diagnosis corrections)

---

## 1. Question

Reconciliation ladder step 1 listed the command-center list and full operational summary as the final unmeasured read surfaces. Q9 (the snapshot list query at `page.tsx:86-93`) was already measured in the correlated-subquery artifact; this measurement covers the **entire remaining fan-out** — 17 serial queries in one `withDbContext` callback — with exact production query texts, and isolates the cost structure of the dominant operational-summary query.

## 2. Method and environment

- Scratch database `lpos_latency_settlement_scratch` (PostgreSQL 15, localhost), migration inventory previously verified 244/244 hash-exact.
- Synthetic fixture: org `80b51c08-1993-4d7c-87ff-dd8698b8eea4`, 38 contractors, 16,896 metric observations, 30 command-center snapshot rows at periodEnd `2026-11-30`, periodType `rolling_90`. Fixture-relevant small-table sizes measured during this probe: canonical events **10**, equipment incidents **2**, violations 105, roadside inspections 350.
- **Runtime management RLS** throughout (`lpos_runtime_management` + `app.organization_id`); query texts copied verbatim from the frozen checkout; EXPLAIN (ANALYZE, BUFFERS, FORMAT JSON); round-robin interleaved medians within single sessions.
- Scalar-policy probe per established lane protocol: owner-level policy swap DDL, row-equivalence verified across forms, baseline qual hash-verified, original direct policy restored byte-identical (verified against `pg_policies`).

## 3. Fan-out decomposition — serial wall ~783–920ms

Per-query interleaved medians (5 samples each), sorted by cost:

| query | median exec | root hits | notes |
|---|---:|---:|---|
| **operational** (7-subquery summary) | **579.1ms** | 17,292 | 62% of fan-out |
| **metricRates** (12-month observation window) | **144.2ms** | 6,520 | same observation window as operational's contractor_months |
| snapshots (Q9 list) | 46.2ms | 950 | already measured separately; preaggregation rewrite validated in sibling artifact |
| categoryRows | 43.1ms | 1,657 | multi-snapshot aggregation |
| movement | 27.2ms | 1,136 | lag() window over all snapshot history |
| latestPeriod | 25.4ms | 777 | max(period_end) scan |
| periods | 24.9ms | 777 | distinct period_end scan |
| trend | 24.0ms | 1,136 | 24-period aggregate |
| violationBreakdown | 16.6ms | 739 | violations⋈inspections window |
| ratedDrivers / safetyAlerts / safetyFrequency / equipmentAnalysis / coaching / coachingStatuses / ingestion / disputes | 0.1–3.7ms | 2–133 | cheap |

Sum of medians 939.3ms ≈ measured serial wall (3 reps: 920/800/783ms) — the fan-out is purely additive; there is no overlap to hide. Production pays this serially per page render.

## 4. Operational-summary anatomy — one subquery is 91% of it

Per-node buffer attribution on the exact operational query (total 527ms / 17,420 hits in the attribution session):

| subquery | time | hits | scan shape |
|---|---:|---:|---|
| **contractor_months** (count distinct over 12-month observation window) | **481.5ms** | **15,898** | index-only scan of 7,920 rows via `performance_metric_observations_subject_period_idx` |
| clean_inspections | 26.1ms | 749 | seq scan 326 rows |
| violation_count | 15.5ms | 739 | violations seq + inspections pk probes |
| unverified/preventable incidents, equipment count/sum | 0.0–1.7ms each | 2–20 | tiny at fixture scale |

**One subquery of one query is over half the entire command-center serial wall.**

## 5. Within-statement consolidation — exact but worthless (honest negative)

Hypothesis: the 7 scalar subqueries scan the same 12-month windows of the same tables repeatedly (canonical events twice, equipment incidents twice), so filtered-aggregation consolidation should pay. Result: consolidated form is **byte-exact row-equivalent** but median 512.0ms/17,286 hits vs current 543.5ms/17,292 — **ratio 1.1×, hits unchanged**. Refuted at this scale: the shared-window scans are of trivially small tables (canonical events 10 rows, equipment incidents 2), while the dominant observation scan is not shared within the statement. Consistent with the financial-correlation diagnostic canon: structural similarity is not evidence of redundant work — measure per-scan cost first.

## 6. The actual cost mechanism — RLS evaluation, quantified two ways

### 6.1 Owner-vs-runtime isolation on the exact contractor_months query

| actor | median exec | median hits |
|---|---:|---:|
| owner (postgres, no RLS) | 22.7ms | **17** |
| runtime management, direct policy | 411–828ms | **15,857** |

RLS policy evaluation alone multiplies cost roughly **20–36×** in time and **~933×** in buffer hits. The hit multiplier is the mechanism tell: 15,857 hits / 7,920 rows ≈ **2 page touches per row** — the direct-form per-row invocations of `app_actor_type()` / `app_current_organization_id()` are not free expressions; they probe pages on every row.

### 6.2 Scalar-initplan probe on the exact query (decisive)

Interleaved factorial (D,S,D,S,D,S,D,S after warmup), policy swap verified byte-exact before/after, row-equivalence exact across forms (count = 360 both):

| policy form | median exec | median hits |
|---|---:|---:|
| direct (production form) | 411.4ms | 15,857 |
| scalar initplan | **18.9ms** | **19** |

**21.8× faster, 835× fewer buffer hits** — scalar form returns the query to owner-level cost (18.9ms vs 22.7ms owner; difference is noise). For this read shape essentially **100% of production runtime cost is RLS evaluation overhead**, and the scalar form eliminates all of it.

## 7. Verdicts

1. **Scalar-RLS pilot thesis: strongest evidence yet, now on a production read path.** Prior factorials measured system-actor calculation/write paths; this is the management-actor command-center read path — the exact class the pilot targets first. The pilot design's expected-value section should cite this measurement: one hot subquery's cost is ~95–97% policy evaluation, recoverable to owner-level by the scalar form alone, with no query or schema change.
2. **Cross-query observation-window duplication is real but second-order.** metricRates (144ms) and operational.contractor_months scan the same 7,920-row window; deduplicating across queries is worth at most ~15% of fan-out — and both scans collapse to noise under the scalar form anyway. Sequence matters: RLS pilot first, geometry second.
3. **Within-statement consolidation of the operational query: rejected** (exact but 1.1×).
4. **Snapshots-family queries** (latestPeriod/periods/trend/movement, ~24–27ms each, overlapping snapshot slices) are plausible smaller instances of the same RLS mechanism; individually minor, collectively ~100ms — worth re-measuring under the scalar pilot rather than rewriting.
5. **No index gaps identified** on this surface; access is already index-driven where it matters. Nothing here supports new indexes.

## 8. Honest limitations

- Fixture small-table sizes (canonical events 10, equipment incidents 2) mean the non-observation subqueries are trivially cheap; at production scale their absolute cost grows, but so does the dominance of the observation scan — the ordinal conclusions are scale-robust, the exact ratios are not.
- The fixture's 12-month observation span means the 12-month windows are full-table breadth by construction; production orgs with longer history scan proportionally more, strengthening every conclusion here.
- Inter-session variance remains 2–3× (contractor_months direct medians ranged 411–828ms across sessions); ratios within sessions are the evidence, absolute numbers are indicative.
- The scalar probe is scratch-only; pilot deployment requires the Security review and cloud A/B protocol already specified in `rls-scalar-policy-pilot-design-2026-12-18.md`.

## 9. Reproducibility

Query texts copied verbatim from `app/(authenticated)/performance/page.tsx:83-158` at the integration checkout; categoryRows parameterization resolved dynamically from the actual snapshot id set (30 rows) exactly as the page does. Probe scripts were temporary and removed. Policy swap was scratch-only with byte-exact restoration verified; no source rows mutated; no clone needed (read-only plus policy DDL on disposable lane substrate).
