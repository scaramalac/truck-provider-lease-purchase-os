# Performance observation-scan rewrite semantic-equivalence validation

**Date:** 2026-12-18

**Lane:** Latency Optimizer

**Posture:** scratch-only semantic-equivalence evidence. No product, migration, test, script, workflow, or live-database change is authorized or made. Lane-evidence publication is additive under `lane-evidence/cto/lane-evidence-additivity-clarification-2026-12-18.md:24-31`; product surfaces remain frozen.

**Machine companion:** `performance-scan-rewrite-equivalence-2026-12-18.json`

## 1. Why this artifact exists

The phase-instrumentation evidence in `performance-calculation-phase-instrumentation-2026-12-18.md` measured the rolling-window observation fetch as the dominant calculation cost (47.2% of insert-run measured query time; 85.7% of the no-op rerun) and factorial-measured two candidate query-shape rewrites with large headroom:

- adding a derived rolling-window lower bound to the currently upper-only scan: 1,473.848ms → 369.411ms (17,916 → 4,575 shared hits) for the `rolling_90` target end 2026-11-30 probe;
- additionally removing the SQL `performance_drivers` left join in favor of a small prefetch: → 221.942ms / 4,539 hits.

That factorial measured cost only. Before either rewrite can be proposed as a product patch candidate, both must be proven **row-semantics-equivalent** to the current shape. This artifact is that proof on the populated scratch fixture.

## 2. The two rewrites under test

### 2.1 Rolling lower bound

Current production query shape at `lib/performance/calculation-service.ts:255-267`: the observation fetch for monthly-aggregate period types filters `o.period_end <= $3::date` (upper-only) when `options.periodEnd` is set. Every historical calendar-month row for the organization is fetched, even though the application-layer combiner `combineRollingObservations` at `lib/performance/calculation-service.ts:102-160` discards any row whose month age relative to the target end is `>= lookbackMonths` (or negative).

The candidate rewrite adds `and o.period_end >= $4::date` where the bound is `rollingPeriodStart(periodEnd, lookbackMonths)` — the first day of the earliest in-window month, using the exact same arithmetic as `lib/performance/calculation-service.ts:77-80`.

Why this is exact, not approximate: `monthIndex` (`lib/performance/calculation-service.ts:72-75`) parses only the `YYYY-MM` prefix of each row's own `period_end` date, so a row's month is trivially the month containing its `period_end`. The combiner keeps rows in months `[endMonth-(lookbackMonths-1), endMonth]`; every row in those months has `period_end` on or after the first day of the earliest such month, and every row in any earlier month has `period_end` before it. The lower bound therefore prunes exactly the rows the combiner would discard, and never a row the combiner would use. This artifact verifies that argument empirically rather than relying on it.

### 2.2 Driver-dimension prefetch

The current shape left-joins `performance_drivers pd on pd.id=o.driver_id and pd.organization_id=o.organization_id` in the scan SQL solely to populate `driver_type`, which is consumed only by the population filter `populationAllowsSubject` at `lib/performance/calculation-service.ts:94-100`. The candidate rewrite drops the join from the scan and annotates rows in memory from a small prefetched `performance_drivers` map keyed by `(id, organization_id)` — exactly matching the join key, including the organization component, so cross-organization id collision cannot mis-populate. Null `driver_id` rows (contractor-subject rows) must yield null `driver_type` in both shapes.

## 3. Harness design

Scratch database `lpos_latency_settlement_scratch` (migration inventory previously verified 244/244 exact filename+SHA-256 match vs this checkout), organization `80b51c08-1993-4d7c-87ff-dd8698b8eea4`, connected as `postgres`. RLS cost is irrelevant to this artifact because the comparison is pure row semantics on identical data; timing was not measured here (the factorial artifact already measured cost).

The harness imported the **real** `combineRollingObservations` from `lib/performance/calculation-service.ts` and `stableStringify` from `lib/performance/scoring.ts` via tsx — no reimplementation of the combiner. The unexported helpers `monthIndex`/`rollingPeriodStart`/`configuredNumber` were duplicated verbatim (lines cited above) to derive candidate bounds; this duplication is a harness limitation acknowledged here, mitigated by the fact that any duplication error would produce mismatched hashes rather than false positives.

Test matrix: all four rolling period types (`rolling_30`, `rolling_90`, `rolling_180`, `rolling_365`) × five target ends:

| target end | character |
|---|---|
| 2026-11-30 | exact latest observed month end |
| 2026-06-30 | exact mid-fixture month end |
| 2025-12-31 | exact earliest observed month end (partial-window edge) |
| 2026-11-15 | unobserved mid-month as-of end (date-level upper bound excludes the current month-end rows — a pre-existing quirk held constant across variants) |
| 2026-12-15 | unobserved as-of end after the latest data (rolling_30 case is vacuous by design) |

Per case, four fetches were compared: upper-only+join (exact current shape), lower+join, upper-only+memory-annotation, lower+memory-annotation. Three equivalence checks per case:

1. **Pruning exactness:** the multiset of lower-bound rows must equal the multiset of upper-only rows after applying the combiner's own age filter in memory — proving the SQL lower bound discards exactly what the application discards, no more and no less.
2. **Memory-annotation equivalence:** memory-annotated rows must be identical (full-row stable hash, same order) to join-produced rows on both scan shapes.
3. **Combine-output equivalence:** `combineRollingObservations` output across the upper-join, lower-join, and lower-memory variants must have identical sorted-multiset stable SHA-256 hashes.

A dedicated driver-dimension audit additionally compared the full upper-only fetch (target end 2026-11-30, all 16,896 rows) field-by-field between join and memory shapes, with null-driver and populated-driver controls.

## 4. Results

**All 20 cases passed all three checks. Zero mismatches.** 18 of 20 cases were non-vacuous (non-empty combine output); the two vacuous cases are the `rolling_30` mid/late-month as-of ends where current semantics already produce zero rows — included deliberately as edge controls, and they match vacuously in both shapes.

Row-count behavior per case (upper-only fetch vs lower-bound fetch vs combine output):

| period type | target end | upper rows | lower rows | output rows |
|---|---|---:|---:|---:|
| rolling_30 | 2026-11-30 | 16,896 | 1,408 | 1,408 |
| rolling_30 | 2026-06-30 | 9,856 | 1,408 | 1,408 |
| rolling_30 | 2025-12-31 | 1,408 | 1,408 | 1,408 |
| rolling_30 | 2026-11-15 | 15,488 | 0 | 0 |
| rolling_30 | 2026-12-15 | 16,896 | 0 | 0 |
| rolling_90 | 2026-11-30 | 16,896 | 4,224 | 1,408 |
| rolling_90 | 2026-06-30 | 9,856 | 4,224 | 1,408 |
| rolling_90 | 2025-12-31 | 1,408 | 1,408 | 1,408 |
| rolling_90 | 2026-11-15 | 15,488 | 2,816 | 1,408 |
| rolling_90 | 2026-12-15 | 16,896 | 2,816 | 1,408 |
| rolling_180 | 2026-11-30 | 16,896 | 8,448 | 1,408 |
| rolling_180 | 2026-06-30 | 9,856 | 8,448 | 1,408 |
| rolling_180 | 2025-12-31 | 1,408 | 1,408 | 1,408 |
| rolling_180 | 2026-11-15 | 15,488 | 7,040 | 1,408 |
| rolling_180 | 2026-12-15 | 16,896 | 7,040 | 1,408 |
| rolling_365 | 2026-11-30 | 16,896 | 16,896 | 1,408 |
| rolling_365 | 2026-06-30 | 9,856 | 9,856 | 1,408 |
| rolling_365 | 2025-12-31 | 1,408 | 1,408 | 1,408 |
| rolling_365 | 2026-11-15 | 15,488 | 15,488 | 1,408 |
| rolling_365 | 2026-12-15 | 16,896 | 15,488 | 1,408 |

Driver-dimension audit (target end 2026-11-30, upper-only shape):

| check | result |
|---|---|
| join rows vs no-join rows | 16,896 = 16,896 |
| prefetched `performance_drivers` rows | 34 |
| duplicate `(id, organization_id)` keys in prefetch | 0 |
| null-`driver_id` rows (contractor subjects) | 7,920 |
| rows with non-null `driver_type` | 8,976 |
| rows with `driver_id` but null type (orphan control) | 0 |
| field-by-field `driver_type` mismatches | **0** |
| full-row multiset hash match | **exact** (`61a8149238c94cbf3c3387c567d582d7d287a2db3f23f13a1e9e7657c6cf326e`) |

The fixture exercises both sides of the join: 8,976 driver rows with populated types and 7,920 contractor rows on the null side.

## 5. Interpretation and limitations

1. **Both rewrites are semantics-preserving on this fixture** — not approximately, but exactly: identical combiner output hashes across all 20 cases including partial-window, mid-month, and post-latest-data edges. Combined with the factorial cost measurements, the lower-bound rewrite is validated as the first design candidate, and the driver-prefetch rewrite is validated as the second, exactly the ordering recommended in the phase-instrumentation artifact.
2. **Fixture age limitation:** the scratch fixture spans exactly twelve months (2025-12 through 2026-11), so `rolling_365` at exact month ends prunes nothing (16,896 → 16,896). The pruning ratio for long windows grows as data ages beyond the window; the 2026-12-15 case shows the onset (16,896 → 15,488). This does not weaken the equivalence result — the hashes match whether or not pruning occurs — but cost projections for `rolling_365` on older production data should expect larger savings than this fixture can demonstrate.
3. **Mid-month as-of quirk is pre-existing and unchanged:** for unobserved mid-month targets, the date-level upper bound excludes the current month's rows in both shapes. This artifact neither fixes nor worsens that behavior; it is a semantics question for the product lane, not a performance rewrite.
4. **Not yet validated:** the rewrites were proven for the calculation path only. The backtest path (`lib/performance/policy-backtest*`) shares the scan shape but was not covered here; write-policy probes and the rolling_365 full-recompute instrumentation remain open from the instrumentation artifact. RLS scalar-policy effects are orthogonal and remain Security-gated under the existing pilot design.
5. **Harness duplication caveat:** `monthIndex`/`rollingPeriodStart` were duplicated in the harness because they are unexported. A product implementation would use the real functions directly, eliminating this caveat; the empirical hashes here would catch any material duplication error.

## 6. Design consequence for the eventual patch candidate

When the freeze lifts, the minimal-cost-first patch ladder for the calculation observation scan is:

1. derive `lowerBound` inside `calculatePerformanceSnapshots` for rolling period types when `options.periodEnd` is set and add `and o.period_end >= $n::date` — a few lines, exact semantics proven here, measured 4.0× scan-time / 3.9× shared-hit reduction on the rolling_90 probe even before indexing;
2. replace the scan's `performance_drivers` left join with a single small prefetch query plus memory annotation — a further measured reduction to 221.942ms/4,539 hits on the probe;
3. only then evaluate whether any index change is still needed on the much smaller scan — the broad observation index previously considered is unlikely to be necessary.

No product change is made or authorized by this artifact.
