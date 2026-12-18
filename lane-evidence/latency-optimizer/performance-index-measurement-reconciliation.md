# Performance measurement/index reconciliation

**Date:** 2026-12-17
**Lane:** Latency Optimizer / `precious-durian`
**Purpose:** reconcile the static shape audit in `performance-index-gap-analysis.md` with the Metric lane's measured EXPLAIN and scale evidence before any post-freeze experiment is prioritized.
**Freeze posture:** design-only. This note does not authorize or propose any direct product, migration, workflow, script, or test landing during the CTO hard-freeze window.

## 1. Executive correction

The static audit correctly identified real schema/query-shape mismatches, but its initial priority ordering over-weighted index reshaping. The measured evidence changes the conclusion in three ways:

1. **The key measured plans already use the existing snapshot and observation btrees.** The static audit's phrase “uncovered” is too strong for those paths. PostgreSQL uses `performance_metric_observations_subject_period_idx` for the calculation observation scan (`lane-evidence/metric/explain-raw.txt:13-16`) and uses an index-only scan on the same btree for the command-center observation aggregate (`lane-evidence/metric/explain-raw.txt:234`). The exact-period command-center snapshot lookup uses the plain snapshot uniqueness btree with organization, subject, contractor, period type, and period end in the index condition (`lane-evidence/metric/explain-raw.txt:295-298`).
2. **The confirmed costs are primarily structural, not missing-index costs.** Metric lane's controlled rolling_365 recompute comparison is 525.6s pre-P1 versus 121.5s at tip, a 4.3× speedup with bit-identical output (`lane-evidence/metric/edge1-scale-remeasurement.md:9-16`). That improvement came from batching/hoisting/bounding structural work, not from a new index migration.
3. **Several measured query shapes are now stale.** The EXPLAIN corpus was generated against migrations through 0236 (`lane-evidence/metric/explain-evidence.md:3-7`) before P1/P2/P3/P4 landed. Metric lane's own fix ledger records those changes at `lane-evidence/metric/findings.md:19-38`. The evidence remains valuable as a baseline and as a warning about scaling shape, but exact current plans must be re-captured before choosing an index.

Revised ordering: preserve `/settlements` as P0 under CTO canon; within the performance domain, first instrument and reduce calculation write/round-trip structure, then rewrite measured join/fan-out and correlated-subquery patterns, and only then run narrowly scoped index-consolidation or index-shape experiments. Do **not** start post-freeze performance work with a broad additive index batch.

## 2. Evidence ledger and freshness

| Evidence | Coverage | Freshness / limitation |
|---|---|---|
| Metric EXPLAIN corpus, `lane-evidence/metric/explain-evidence.md` | Disposable PG16 database, table-owner role, migrations through 0236; 35 contractors, 34 drivers, 16,896 observations, 5,632 snapshots, 123,904 metric results (`lane-evidence/metric/explain-evidence.md:12-20`) | Useful floor, not production ceiling: owner role bypasses runtime RLS predicates (`lane-evidence/metric/explain-evidence.md:3-7`); queries are reconstructed SQL, and several predate P1/P3/P4. |
| Metric scale re-measurement, `lane-evidence/metric/edge1-scale-remeasurement.md` | Fresh isolated PG16 v2 dataset, migrations 0001→0248, 30 contractors / 34 drivers / 5,632 snapshots (`lane-evidence/metric/edge1-scale-remeasurement.md:3-5`) | Strong controlled pre/post comparison at tip for rolling_365. Absolute timings are instance-specific; the ratio is the portable evidence (`lane-evidence/metric/edge1-scale-remeasurement.md:21-24`). |
| Metric fix ledger, `lane-evidence/metric/findings.md` | Documents P1 calculation batching/bounding, P2 backtest gate hoisting, P3 window bound fixes, P4 bounded trend/history queries (`lane-evidence/metric/findings.md:19-31`) | Means Q1/Q6/Q7/Q8 evidence is partly or wholly superseded. |
| Latency Optimizer static audit, `performance-index-gap-analysis.md` | Integrated query/migration shape matrix at product surface `63947179` | Still valid as a static map of predicates and index columns, but not sufficient by itself to prove planner cost or selectivity. |

No `app/`, `lib/`, `db/`, `scripts/`, `tests/`, or `.github/` diff exists from `63947179` to the integration surface used for this reconciliation, so the file:line citations in the static audit still describe the current product surface.

## 3. What the measurements confirm

### 3.1 Structural batching is proven; write round trips are now the central calculation question

The controlled comparison shows 768 rolling_365 snapshots and 16,896 metric results recomputed in 121.5s at tip versus 525.6s pre-P1, with identical stable output hashes (`lane-evidence/metric/edge1-scale-remeasurement.md:9-16`). An idempotent no-op rerun is only 9.4–13.1s (`lane-evidence/metric/edge1-scale-remeasurement.md:18-19`), confirming that write/insert work dominates the full recompute difference rather than read-only grouping alone.

At current tip the pipeline still loops one snapshot group at a time (`lib/performance/calculation-service.ts:312`), issues one snapshot `insert ... on conflict do nothing` per group (`lib/performance/calculation-service.ts:368-374`), and then issues one multi-row metric-result insert per inserted snapshot (`lib/performance/calculation-service.ts:431-440`). For the measured 768-group rolling_365 run, the successful-insert path therefore performs at least **768 snapshot write statements + 768 metric-result write statements = 1,536 sequential write statements**, before counting the policy/definition reads, safety-gate prefetch, and observation scan. This is a statement-count lower bound, not a timed decomposition; exact phase timing is the first missing measurement.

Safety-gate lookup is already cached per distinct period (`lib/performance/calculation-service.ts:295-310`), and metric rows are batched within one snapshot. The next structural step is therefore cross-snapshot batching, not another per-snapshot micro-optimization. Any design must preserve conflict/idempotency semantics and correlate returned snapshot ids to the correct subject/period despite PostgreSQL not guaranteeing multi-row `returning` order.

### 3.2 Observation access is indexed; the measured defect is join fan-out and scan breadth

The pre-P1 calculation observation scan cost 1,384.8ms (`lane-evidence/metric/explain-evidence.md:31`). The plan already uses `performance_metric_observations_subject_period_idx` with `(organization_id, period_type)` in the index condition (`lane-evidence/metric/explain-raw.txt:13-16`). The dominant measured problem is the nested-loop left join materializing all organization drivers per observation and removing **417,384** joined rows (`lane-evidence/metric/explain-raw.txt:8-20`), followed by an incremental sort of 16,896 rows.

This refines the static audit:

- It is inaccurate to describe the calculation scan as simply “uncovered.” The existing btree is used.
- Because every fixture observation is calendar_month-shaped in practice, the period-type column has little or no measured selectivity in this dataset; the fixture has 16,896 total observations and Q1 returns 16,896 rows (`lane-evidence/metric/explain-evidence.md:16`, `lane-evidence/metric/explain-raw.txt:13-16`). A period-type-leading index cannot be justified from this fixture alone.
- The first optimization target is the join algorithm/query shape. Candidate designs include prefetching the organization's small driver dimension once and joining in application memory, or restructuring SQL so a hash/index join is chosen without per-row materialization. Exact current `EXPLAIN (ANALYZE,BUFFERS)` must compare those shapes.

There is still a real scan-breadth issue, but it is semantic rather than proof of a missing access index. When `periodEnd` is provided for rolling/quarter/YTD/lifetime calculations, the query applies only an upper bound (`lib/performance/calculation-service.ts:261-263`) and then collapses to that single requested end period (`lib/performance/calculation-service.ts:272-281`). Rolling windows are capped at 12 months (`lib/performance/calculation-service.ts:274-279`), so an unbounded `<= periodEnd` scan reads more history than a rolling calculation can use. Policy backtest repeats the same shape: it scans all calendar_month observations up to the selected end (`lib/performance/policy-backtest.ts:148-155`) and then combines only a capped rolling window (`lib/performance/policy-backtest.ts:157-160`). A lower-bound rewrite should be measured before or alongside any range-first index experiment.

Default seed/script invocations still omit `periodEnd` (`scripts/performance-seed.ts:1333-1337`, `scripts/calculate-performance-scores.ts:7-11`), so full-history scans remain expected in full-recompute mode. The lower-bound optimization is specifically for point-in-time/incremental calculation and backtest paths.

### 3.3 Exact-period snapshot lookup is not the measured bottleneck

The Q9 command-center snapshot-list plan is especially important because it contradicts the strongest static interpretation of the snapshot-index gap. The outer query uses `performance_score_snapshots_organization_id_subject_type_co_key` once per contractor, with index conditions covering organization, subject type, contractor, rolling_90 period type, and exact period end (`lane-evidence/metric/explain-raw.txt:295-298`). That lookup costs roughly 0.07ms per contractor in the recorded plan. The 129.7ms execution time is instead dominated by per-row correlated driver/equipment subplans (`lane-evidence/metric/explain-evidence.md:39`); the equipment subplan repeatedly seq-scans small equipment tables per row (`lane-evidence/metric/explain-raw.txt:317-338`).

Therefore:

- Do not treat the exact-period command-center list as proof that the snapshot btree shape is failing.
- The first command-center optimization should consolidate the three correlated subqueries at `app/(authenticated)/performance/page.tsx:86-90` into grouped joins/aggregates or a small per-contractor dimension projection. This hypothesis now has scratch comparative evidence in `performance-command-center-q9-rewrite-measurement-2026-12-18.md`: exact row-multiset hashes matched, while the preaggregated rewrite reduced median execution from 41.861ms to 8.889ms and root shared hits from 325 to 62 on the 30-row scratch slice.
- Snapshot-index reshaping remains a valid hypothesis for latest-period, trend, movement, and rolling-window reads, but it is unproven until exact current plans show rows scanned/buffers materially above rows returned.

### 3.4 Command-center operational cost is not primarily an indexing proof either

The measured operational-summary query cost 437.5ms (`lane-evidence/metric/explain-evidence.md:36`), but the recorded corpus used a simplified/old subset of the current seven-subquery shape and inclusive lower bounds. Current code is bounded on both sides (`app/(authenticated)/performance/page.tsx:132-141`) after P3. The old plan's largest component was the distinct `(contractor_id,period_end)` aggregate over 7,920 observations, and even there PostgreSQL used an index-only scan on the existing observation btree (`lane-evidence/metric/explain-raw.txt:234`). Small-table seq scans for inspections/violations are visible (`lane-evidence/metric/explain-raw.txt:208-224`), but at the recorded table sizes they are not yet proof that org-time indexes will pay their write cost.

The correct next artifact is a current-shape plan for the full seven-subquery operational summary plus the separate violation/safety/equipment feed queries (`app/(authenticated)/performance/page.tsx:143-158`). Index selection should wait for that evidence.

## 4. Stale-evidence register

| Corpus item | Status at current tip | How to use it |
|---|---|---|
| Q1 calculation observation fetch | **Partly stale.** P1 now bounds by `periodEnd` when one is supplied and combines only that end (`lib/performance/calculation-service.ts:261-281`), but default seed/script paths still omit it. | Retain as evidence of join fan-out and full-recompute breadth; re-run exact current query for bounded and unbounded modes. |
| Q2 profitability mega-CTE | **Stale as written.** Current query has additional repair/load-rate/violation/overdue CTEs and different latest-window structure (`lib/performance/financial-correlation.ts:51-89`). | Do not cite the old 438.4ms as current cost. Capture a fresh exact plan before deciding between CTE rewrite, mart, or indexing. |
| Q6 operational summary | **Stale/incomplete.** Current code has seven bounded subqueries; the corpus plan used an older simplified subset. | Use only as directional evidence for distinct-aggregate and small-table scan shape. |
| Q7 per-group safety-gate lookup | **Superseded.** Gates are now cached per distinct period (`lib/performance/calculation-service.ts:295-310`), and Metric lane records P1/P2 fixes (`lane-evidence/metric/findings.md:19-28`). | Historical proof that structural N+1 removal matters; not a current optimization target. |
| Q8 unbounded portal history | **Superseded.** Metric lane records P4 bounded trend/history queries (`lane-evidence/metric/findings.md:29-31`). | Do not use for index prioritization except as historical context. |
| Q9 snapshot list correlated subqueries | **Mostly current.** The exact SQL shape still matches the correlated subqueries at `app/(authenticated)/performance/page.tsx:86-90`, aside from the added tenure expression. | Best current evidence that query consolidation beats snapshot-index guessing for this path. |
| Scale re-measurement | **Current controlled evidence** at the v2 fixture and integration tip described by the note. | Use as the baseline for the next write-batching experiment. |

## 5. Index-consolidation counterpoint

The write-heavy pipeline means index work must consider removal/consolidation as seriously as addition.

`performance_score_snapshots` carries several overlapping btree structures: primary key on `id` (`db/migrations/0098_performance_intelligence_foundation.sql:540`), the plain nullable-subject uniqueness btree (`db/migrations/0098_performance_intelligence_foundation.sql:568`), the composite `(id,organization_id)` uniqueness needed by composite foreign keys (`db/migrations/0098_performance_intelligence_foundation.sql:569`), the explicit subject/time read btree (`db/migrations/0098_performance_intelligence_foundation.sql:767`), and the nullsafe expression uniqueness btree (`db/migrations/0099_performance_schema_refinements.sql:58-68`). The Q9 plan chose the plain uniqueness btree, not the explicit subject read btree (`lane-evidence/metric/explain-raw.txt:295-298`).

`performance_metric_results` similarly has primary/unique constraint coverage (`db/migrations/0098_performance_intelligence_foundation.sql:577-604`) plus explicit `(organization_id,snapshot_id,category_code)` coverage (`db/migrations/0098_performance_intelligence_foundation.sql:768`). The fixture writes 123,904 metric-result rows (`lane-evidence/metric/explain-evidence.md:19`), so even small per-row index amplification matters.

This does **not** prove that any index should be dropped. Correctness constraints, foreign-key lookup requirements, and read paths all need separate analysis. It does mean the post-freeze experiment should compare three alternatives rather than assuming addition:

1. keep current constraints/indexes and measure;
2. replace/reshape redundant read coverage while preserving uniqueness constraints;
3. remove only proven redundant non-constraint read indexes after planner and write-cost evidence.

## 6. Revised post-freeze experiment ladder

`/settlements` remains the fleet P0 because CTO canon already accepts that risk and defers remediation. Within the performance domain, use this order:

1. **Capture exact current plans.** Reconstruct the precise current SQL for calculation bounded/unbounded observation scans, command-center snapshot list, full operational summary, profitability analytics, and operations feeds. Run `EXPLAIN (ANALYZE,BUFFERS)` in a cloud validation session on a v2-or-later dataset. Record row counts, buffers, planning time, execution time, and whether runtime RLS changes the plan. Scratch-scale status 2026-12-18: calculation scans, backtest scan, profitability, operations feeds, and now the full command-center fan-out are all measured with exact production query texts (`performance-operations-feeds-measurement-2026-12-18.md`, `performance-command-center-fanout-measurement-2026-12-18.md`). **The step-1 measurement matrix is complete at scratch scale**; cloud validation remains for scale-dependent reopening only. Headline cross-cutting finding: the scalar-RLS pilot now has direct management-actor read-path quantification (21.8x/835x on the hottest command-center subquery), making the pilot the highest-valued single post-freeze performance lever measured in this lane.
2. **Instrument calculation phases.** Decompose the 121.5s rolling_365 full recompute into observation fetch, rolling synthesis/composite calculation, snapshot inserts, metric-result inserts, safety-gate prefetch, and conflict/no-op behavior. Do this before choosing between SQL batching and indexing.
3. **Design cross-snapshot write batching.** Compare chunked multi-row snapshot inserts plus correlated metric batches, client-generated snapshot ids, and SQL CTE/unnest forms. Guardrails: identical stable output hash, identical conflict/idempotency counts, no loss of per-row constraint enforcement, and no unacceptable transaction-atomicity semantic change.
4. **Rewrite observation driver fan-out.** Compare the current left join with a prefetch/application-memory join and at least one SQL formulation designed to avoid per-row materialization. Primary metric: Q1 execution time/buffers; guardrail: identical grouped observations and driver_type population behavior.
5. **Bound rolling source scans.** For point-in-time rolling calculation/backtest, add a lower bound derived from the capped rolling window and compare rows scanned/buffers against the current unbounded `<= periodEnd` scans. This is a query-semantics/scan-breadth experiment independent of whether a range-first index is later justified.
6. **Consolidate command-center correlated subqueries.** Replace per-row driver/equipment subqueries with grouped joins or pre-aggregated dimension rows. Primary metric: Q9 exact-shape execution time; guardrail: identical driver/equipment display values and permission filtering.
7. **Resolve semantics before indexing.** The metric-rate aggregate still lacks `period_type` (`app/(authenticated)/performance/page.tsx:124-130`), and snapshot history still compares `coalesce(driver_id::text,'')` (`app/(authenticated)/performance/snapshots/[snapshotId]/page.tsx:36-38`). These remain correctness/semantics prerequisites.
8. **Only then test index shapes/consolidation.** Snapshot and observation index variants should be replacement/consolidation experiments with write-cost guardrails, not additive defaults. Org-time recency indexes are now measured-negative at fixture scale for the three hot operations feeds (obligations, compliance, load offers — see `performance-operations-feeds-measurement-2026-12-18.md`) and previously negative for equipment recency; they remain open hypotheses only for canonical events/inspections/telematics at production scale, and none should land as an automatic bundle.

## 7. Corrections applied to the prior static priority language

The companion documents are updated as follows:

- Snapshot reshape: demoted from “highest-confidence” to an unproven replacement/consolidation experiment; exact-period lookup evidence shows the existing uniqueness btree can serve the command-center list efficiently.
- Observation reshape: demoted from “uncovered/highest-confidence” to a measured-shape experiment; existing btree use is confirmed, while scan breadth and join fan-out are stronger current targets.
- Org-time indexes: measured-negative at fixture scale for the three hot operations feeds and for equipment recency (2026-12-18); retained as scale-reopening hypotheses only for the rewritten query shapes at production scale.
- Structural work: promoted to the first performance-domain experiment track because the only controlled scale evidence proves a 4.3× structural win.

These corrections do not invalidate the static predicate/index matrix. They narrow how it should be used: as a map of candidate shapes to test, not as evidence that the planner is currently failing on every mismatched path.

## 8. First exact calculation-phase decomposition

`lane-evidence/latency-optimizer/performance-calculation-phase-instrumentation-2026-12-18.md` now satisfies the first part of items 1-2 for a bounded `rolling_90` point-in-time calculation, though not yet the full multi-period rolling_365 decomposition. On a canonical-244 scratch clone under `lpos_runtime_system`, the insert run for one target period produced 64 snapshots / 1,408 metric results in 3,970.983ms wall time. Measured query time split into observation fetch 1,733.257ms (47.2%), metric-result inserts 1,568.507ms (42.7%), and snapshot inserts 306.427ms (8.3%). The no-op rerun was dominated by observation fetch: 1,500.536ms of 1,750.570ms measured query time.

The same artifact captures exact scan-shape evidence:

- current direct-policy upper-only scan: 1,473.848ms / 17,916 root shared hits for 16,896 rows;
- rolling_90 lower-bound with current join: 369.411ms / 4,575 hits for 4,224 rows;
- lower-bound plus no-SQL-driver-join shape: 221.942ms / 4,539 hits;
- scalar observation SELECT policy probe, same lower-bound/no-join shape: 56.894ms / 316 hits;
- scalar policy alone on the exact current upper-only shape: 394.195ms / 1,030 hits versus 1,473.848ms / 17,916 direct.

This narrows the ordering further: lower-bound scan semantics, driver-dimension join removal, and scalar actor-policy evaluation are now measured first-order variables. Cross-snapshot write batching remains necessary but should not be the sole first experiment for point-in-time calculation.

Both remaining open items are now closed. The scalar write-policy probe (`performance-scalar-write-policy-probe-2026-12-18.md`) returned an honest negative — policy form is not a write-cost lever. The full rolling_365 recompute instrumentation (`performance-rolling365-recompute-instrumentation-2026-12-18.md`) inverts the point-in-time profile: observation fetch amortizes to 6.4% in recompute mode while 1,536 serialized per-group insert round trips consume 81.0% of insert-run wall, making cross-group insert batching the measured first write-side lever. Final implementation ordering is now evidence-complete for the calculation/backtest surface: (1) cross-group insert batching, (2) validated point-in-time scan rewrites (lower bound + driver prefetch; lower bound + total-ordering fix for backtest), (3) incremental-window scheduling, with observation indexes remaining unrecommended.

`lane-evidence/latency-optimizer/performance-scan-rewrite-equivalence-2026-12-18.md` closes the semantic-equivalence gate for both scan rewrites. On the populated scratch fixture, all 20 rolling-period-type x target-end cases (including partial windows, unobserved mid-month as-of ends, and post-latest-data ends) produced identical `combineRollingObservations` output hashes across the current upper-only+join shape, the lower-bound shape, and the lower-bound+memory-annotation shape; the lower bound was also proven to prune exactly the rows the application-level age filter discards. The driver-dimension prefetch/annotation was proven field-exact across all 16,896 rows including 7,920 null-driver contractor controls. The remaining open items before implementation ordering are therefore only the full rolling_365 multi-period recompute instrumentation, backtest-path coverage, and scalar write-policy probes; the lower-bound rewrite and driver-prefetch rewrite are validated design candidates in that order.
