# Performance calculation phase instrumentation and scan-shape factorial

**Date:** 2026-12-18
**Lane:** Latency Optimizer / `precious-durian`
**Integration checkout analyzed:** `598affee9fefd6ea1cf37b5c6f8d582f40802203`; the measured query/schema files are byte-identical to measurement-time checkout `065c92f04a51c85774f1d93c63fb9f8067b68e43`
**Machine-readable companion:** `lane-evidence/latency-optimizer/performance-calculation-phase-instrumentation-2026-12-18.json`
**Freeze posture:** additive lane evidence only. No product, migration, workflow, script, or test bytes are changed or authorized by this note. Additive evidence publication is explicitly permitted by `lane-evidence/cto/lane-evidence-additivity-clarification-2026-12-18.md:24-31`.

## 1. Question and scope

`performance-index-measurement-reconciliation.md` made exact current plans and calculation-phase decomposition prerequisites before any performance-domain index or write-batching experiment. This measurement supplies the first such decomposition for a bounded point-in-time rolling calculation:

- period type: `rolling_90`;
- target period end: `2026-11-30`;
- actor: `lpos_runtime_system`, matching the controlled system lane used by the calculation scripts;
- organization: `80b51c08-1993-4d7c-87ff-dd8698b8eea4`;
- scratch source: `lpos_latency_settlement_scratch`, canonical migration inventory 244/244 with exact filename and SHA-256 match against the analyzed checkout;
- disposable clone: `lpos_latency_perf_instr_20261218`.

The source fixture already contained 16,896 performance observations, 5,632 score snapshots, and 123,904 metric results. For the target `rolling_90` period it contained 64 snapshots and 1,408 metric results. I copied the scratch database, dropped the two immutable-row triggers **only inside the disposable clone**, deleted those pre-copied target-period rows inside the clone, recalculated them through the current production function, and instrumented every SQL statement issued by `calculatePerformanceSnapshots`.

This is a point-in-time decomposition, not a repeat of Metric lane's full rolling_365 recompute. It does not supersede the 121.5s full-recompute scale evidence; it explains where the time goes for one bounded rolling period under the current query shape.

## 2. Current code path measured

The observation query selects all matching calendar-month observations, joins `performance_drivers` row-by-row for `driver_type`, and uses only an upper bound when `periodEnd` is supplied: `lib/performance/calculation-service.ts:255-270`. Rolling aggregation later caps the window to `lookbackMonths` and discards older rows in application code: `lib/performance/calculation-service.ts:272-281`.

The write loop remains one iteration per snapshot group: `lib/performance/calculation-service.ts:312`. Each inserted group issues:

1. one snapshot insert with `on conflict do nothing returning id`: `lib/performance/calculation-service.ts:368-374`;
2. one multi-row metric-result insert for that snapshot: `lib/performance/calculation-service.ts:431-440`.

Safety-gate reads are already cached per distinct period: `lib/performance/calculation-service.ts:302-309`.

The existing observation btree is `(organization_id,subject_type,contractor_id,driver_id,period_type,period_end)`: `db/migrations/0100_performance_metric_observations.sql:45-46`. The performance tables use direct `app_actor_type()` predicates in RLS: `db/migrations/0105_performance_rls_write_hardening.sql:19-35`. `app_actor_type()` itself performs a runtime role-policy lookup: `db/migrations/0223_role_derived_actor_identity.sql:130-146`, so direct per-row policy evaluation can repeatedly hit the mapping relation.

## 3. Phase instrumentation result

### Insert-missing-target-period run

The first calculation inserted exactly the deleted target-period rows:

- 64 snapshots inserted;
- 1,408 metric results inserted;
- 0 snapshots already existing;
- 132 total SQL statements;
- wall time **3,970.983ms**;
- measured query time **3,675.591ms**;
- non-query application time **295.392ms**.

| phase | statements | rows | total ms | share of measured query time |
|---|---:|---:|---:|---:|
| observation fetch | 1 | 16,896 returned | **1,733.257** | **47.2%** |
| metric-result inserts | 64 | 1,408 inserted | **1,568.507** | **42.7%** |
| snapshot inserts | 64 | 64 inserted | **306.427** | **8.3%** |
| safety-gate fetch | 1 | 4 returned | 24.097 | 0.7% |
| policy-version select | 1 | 1 returned | 37.008 | 1.0% |
| metric-definition select | 1 | 22 returned | 6.295 | 0.2% |

Median write-statement times were 3.536ms per snapshot insert and 20.036ms per metric-result insert. The metric insert maximum was 177.734ms on this shared host.

### No-op rerun

The immediate rerun inserted nothing and reported 64 already-existing snapshots:

- 68 total SQL statements;
- wall time **1,913.183ms**;
- measured query time **1,750.570ms**;
- observation fetch **1,500.536ms**, or **85.7%** of measured query time;
- 64 conflict-probing snapshot statements totaled **227.157ms** even though none returned a snapshot id.

Interpretation: for this bounded point-in-time shape, scan breadth/RLS/driver-join cost dominates the no-op path and is roughly tied with metric-result writes on the insert path. Cross-snapshot write batching remains important, but it is not sufficient as the first performance-domain experiment. A full multi-period recompute still needs separate phase instrumentation because its write-to-read ratio differs from this one-period probe.

### Correctness control

The clone's complete rolling_90 metric-result output after deletion plus recalculation was compared with the untouched source database using a stable row-multiset hash that excludes volatile snapshot UUIDs:

- rows compared: **16,896** metric results across all rolling_90 periods;
- source SHA-256: `726916e9e0df67104c8854f2457044326a703a8f644f863512b9e78415d0f4fe`;
- clone SHA-256 after recalculation: `726916e9e0df67104c8854f2457044326a703a8f644f863512b9e78415d0f4fe`;
- result: **exact match**.

This validates the measurement procedure and the current calculation's idempotent output on this fixture. It is not yet correctness evidence for the hypothetical lower-bound or driver-join rewrites below; those still require explicit row/combination-equivalence tests.

## 4. Exact observation-scan factorial

The exact current upper-only scan at the target end reads all 16,896 calendar-month observations because the fixture history ends at the target month. A rolling_90 lower bound of `2026-09-01` reduces the input to 4,224 rows, matching the three months that `combineRollingObservations` can actually use for the target end.

### Direct runtime-system RLS, current actor-policy form

| shape | rows | execution ms | root shared hits | plan consequence |
|---|---:|---:|---:|---|
| current unbounded full-history | 16,896 | 1,487.711 | 17,916 | sequential observation scan + nested-loop driver join; 417,384 rows removed by join filter |
| current bounded upper-only | 16,896 | 1,473.848 | 17,916 | same shape; upper bound is nonselective at latest fixture end |
| hypothetical rolling_90 lower-bound, current join | 4,224 | **369.411** | **4,575** | bitmap heap/index scan on the existing observation btree; still nested-loop driver join |
| hypothetical upper-only, no SQL driver join | 16,896 | 920.316 | 17,977 | driver fan-out removed; direct RLS/scan breadth remains |
| hypothetical rolling_90 lower-bound, no SQL driver join | 4,224 | **221.942** | **4,539** | strongest direct-policy query-shape combination |
| materialized driver CTE, upper-only | 16,896 | 1,362.112 | 17,916 | planner still chose nested-loop fan-out |
| materialized driver CTE, rolling_90 lower-bound | 4,224 | 247.622 | 4,575 | planner chose a hash join |

The direct-policy nested-loop join materializes the small driver dimension once but probes it for every observation and removes 417,384 joined rows at the full-history size. The application-memory alternative is especially plausible because the organization has only 34 performance drivers: fetch the dimension once, then populate `driver_type` while processing rows. A SQL materialized CTE is only reliable when the lower-bound selectivity causes the planner to choose a hash join; at upper-only breadth it did not solve the fan-out.

### Scratch scalar-policy probe

After the direct-policy measurements, only the disposable clone's `performance_metric_observations` SELECT policy was replaced with a logically equivalent scalar-subquery form. The system-visible row count remained exactly 16,896 before/after. This was a scratch probe, not a product patch.

| shape under scalar observation SELECT policy | rows | execution ms | root shared hits |
|---|---:|---:|---:|
| current join + upper-only | 16,896 | **394.195** | **1,030** |
| no SQL driver join + upper-only | 16,896 | **259.980** | **985** |
| current join + rolling_90 lower-bound | 4,224 | **84.002** | **352** |
| no SQL driver join + rolling_90 lower-bound | 4,224 | **56.894** | **316** |

The direct-policy exact current upper-only shape was 1,473.848ms / 17,916 hits. The scalar-policy version of the same shape was 394.195ms / 1,030 hits: about **3.7× lower execution time** and **17.4× fewer shared hits** on this probe. Combining scalar policy evaluation, lower-bound scan reduction, and driver-join removal reached **56.894ms / 316 hits**, about **25.9× lower execution time** than the current direct-policy upper-only shape.

This does not mean all three changes should be collapsed into one product patch. It means the performance-domain pilot must measure RLS scalarization and query-shape rewrite factorially; otherwise attribution will be impossible.

### Owner-floor comparison

The same shapes were also run through the local `postgres` probe role. On this lane host that role is superuser/`BYPASSRLS`, so it bypasses the runtime RLS predicate even though the performance tables use forced RLS:

| owner shape | rows | execution ms | root shared hits |
|---|---:|---:|---:|
| current join + upper-only | 16,896 | 441.789 | 1,758 |
| no SQL driver join + upper-only | 16,896 | 240.554 | 1,744 |
| current join + rolling_90 lower-bound | 4,224 | 100.557 | 986 |
| no SQL driver join + rolling_90 lower-bound | 4,224 | 89.881 | 984 |

The owner floor is not a production target and plan choice differs, but it independently confirms that the direct runtime-policy form is a large multiplier. The close owner/scalar no-join results also show that scalar InitPlans capture most of the avoidable actor-mapping cost.

## 5. Design consequences

1. **Point-in-time rolling scans need a lower bound before index reshaping.** The current upper-only predicate at `lib/performance/calculation-service.ts:261-263` reads history that `combineRollingObservations` is guaranteed to discard at `lib/performance/calculation-service.ts:274-279`. For rolling_90 at this fixture end, the lower bound alone reduced the direct-policy exact scan from 1,473.848ms/17,916 hits to 369.411ms/4,575 hits.
2. **Driver fan-out should be removed by query-shape design, not a new driver index.** The driver dimension is tiny and already indexed. The problem is the per-observation nested-loop join/filter shape. Prefer a prefetched in-memory driver map, with a hash-join SQL form as the comparison arm.
3. **Scalar RLS evaluation is a first-order performance-domain variable.** The observation SELECT-policy probe reproduced the settlement finding on the exact calculation scan: direct actor evaluation cost far more than the indexed data access. This belongs in the security-reviewed scalar-policy pilot, not in an ad hoc performance patch.
4. **Write batching remains necessary but should not be first solely from this probe.** Metric-result inserts were 42.7% of measured query time on the insert run, but the observation scan was 47.2% and dominated the no-op rerun. The first implementation experiment should therefore be factorial or sequenced as: lower-bound/driver-shape rewrite first, then write batching, with scalar-policy pilot tracked separately under Security ownership.
5. **Do not add a broad observation index yet.** The existing btree was selected for the lower-bound shape despite its subject-first column order. A range-first replacement/consolidation experiment may still be justified, but only after the lower-bound rewrite exists and current plans show residual access cost rather than scan semantics/RLS cost.

## 6. Required next measurements

1. **Semantic equivalence harness for lower bounds:** compare `combineRollingObservations` output from upper-only rows versus lower-bounded rows for rolling_30/90/180/365, including unobserved as-of ends and partial windows. Rows outside the capped window must be proven unused, not merely absent from the sample fixture.
2. **Driver-population equivalence harness:** compare exact ordered observation rows and `driver_type` values for the current SQL join versus prefetched application-memory mapping; use contractor-owned and driverless/null-driver rows as explicit controls.
3. **Full-recompute instrumentation:** repeat this statement-level instrumentation without `periodEnd` for rolling_365 or all period types on a clone. That is the measurement needed before choosing the exact cross-snapshot write-batching mechanism.
4. **Scalar write-policy probe:** separately measure direct versus scalar `WITH CHECK` forms for `performance_score_snapshots` and `performance_metric_results`; this probe measured only the observation SELECT policy and must not be generalized to write-path claims.
5. **Index-consolidation experiment only after the above:** compare the existing subject-first observation btree with an organization/period/range replacement shape, including insert amplification over the 123,904-row metric-result fixture.

## 7. Cleanup and reproducibility state

The source scratch database was not mutated by the calculation experiment. The disposable clone was dropped after artifact capture and is not part of the repository or canonical evidence chain. The immutable triggers were dropped only inside that temporary clone to create the missing-target precondition; no trigger or policy bytes were changed in the canonical chain.

The machine companion contains full statement timings, EXPLAIN JSON, policy definitions before/after the scalar probe, owner-floor variants, driver-join variants, row counts, and correctness hashes.
