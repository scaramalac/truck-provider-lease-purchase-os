# Policy-backtest scan rewrite validation — conditional equivalence + pre-existing ordering defect

**Date:** 2026-12-18

**Lane:** Latency Optimizer

**Posture:** scratch-only semantic/cost evidence. Read-only probes plus rollback-only measurement; no product, migration, test, script, workflow, or live-database change is authorized or made. Lane-evidence publication is additive under `lane-evidence/cto/lane-evidence-additivity-clarification-2026-12-18.md:24-31`; product surfaces remain frozen.

**Machine companion:** `performance-backtest-scan-rewrite-validation-2026-12-18.json`

## 1. Why this artifact exists

`performance-scan-rewrite-equivalence-2026-12-18.md` proved the rolling lower-bound rewrite byte-exact for the **calculation** observation scan (20/20 cases). The second consumer of the same scan shape is the policy backtest at `lib/performance/policy-backtest.ts:149-155`, which fetches calendar-month observations upper-only (`o.period_end<=$3::date`) and feeds the same imported `combineRollingObservations` at `lib/performance/policy-backtest.ts:159`. This artifact closes the open question of whether the equivalence result transfers to the backtest path — and surfaces a pre-existing ordering defect discovered during validation.

Structural differences between the two paths, verified by inspection:

- the backtest scan has **no `performance_drivers` join** — the driver-prefetch rewrite is irrelevant here;
- the backtest scan inner-joins `contractors c` for `legal_name` display and orders `order by c.legal_name,o.metric_code` at `lib/performance/policy-backtest.ts:153`;
- the calculation scan orders `order by o.subject_type,o.contractor_id,o.driver_id,o.period_end,o.metric_code` at `lib/performance/calculation-service.ts:258` — a **total** order; the backtest order is **not total** (rows within the same contractor+metric group across periods are mutually unordered).

## 2. Results — input pruning exact, output equivalence conditional

Harness: real imported `combineRollingObservations` over the exact backtest SQL shape, both subject types × four target ends (2026-11-30, 2026-06-30, 2025-12-31, 2026-12-15), scratch database `lpos_latency_settlement_scratch`, organization `80b51c08-1993-4d7c-87ff-dd8698b8eea4`, lookbackMonths 3 (policy `lookbackDays: 90`).

**Input pruning was exact in all 8 cases** — the lower-bound row multiset equals the combiner-age-filtered upper row multiset everywhere, replicating the calculation-path finding on this shape.

**Combine-output hashes mismatched in 6 of 8 cases** under the current (non-total) ordering. Row-level diff diagnosis on the contractor/2026-11-30 case (660 output rows):

| field class | differing rows |
|---|---:|
| numerator | 13 |
| denominator | 0 |
| confidence_status / applicable / exclusion_reason | 0 |
| sourceReferences ordering only (identical period multiset, different sequence) | 556 |
| fully identical | 104 |

The 13 numerator differences are floating-point addition-order noise at the combiner's 6-decimal rounding boundary — maximum absolute difference **~1×10⁻⁶** (e.g. `0.001973` vs `0.001972`), caused by `numerator += Number(row.numerator) * weight` accumulating in different row orders.

## 3. Root cause — pre-existing non-total ordering, not the rewrite

Within a `(contractor, metric)` combine group, the backtest `ORDER BY` imposes no period ordering, so in-window rows arrive in whatever order the plan produces. Different query shapes (with/without lower bound, with/without any future index, even statistics changes) legitimately produce different in-group orders. Two consequences follow:

1. **The instability exists today, independent of any rewrite.** The current backtest output bytes are stable only accidentally — they depend on the current plan. Any index addition, re-clustering, or planner change can silently reorder `sourcePeriods` arrays and flip FP rounding at 1×10⁻⁶ scale. The calculation path does not have this defect (total ordering at `calculation-service.ts:258`).
2. **The rewrite cannot be byte-equivalent under the current ordering** — not because it changes semantics, but because byte-equivalence is unmeasurable against a non-deterministic baseline.

## 4. Decisive control — total ordering restores exact equivalence

Re-running the same comparison with `o.period_end` appended to the backtest `ORDER BY` (upper-only vs lower-bound, contractor/2026-11-30, all 660 output rows):

**0 of 660 rows mismatched — byte-exact equality**, including numerator, denominator, confidence, and full `source_references` sequences.

This establishes the exact patch contract for the backtest path: the lower-bound rewrite must ride together with appending `o.period_end` to the scan's `ORDER BY`. The ordering addition is a strict improvement (deterministic output) with no plausible consumer regression — ordering of combine output arrays is not part of any documented contract, and determinism can only help reproducibility of backtest evidence.

## 5. Cost measurement under runtime RLS

Exact backtest scan shape, contractor subject (the default population), target end 2026-11-30, as `lpos_runtime_system` with organization context — alternating warm EXPLAIN (ANALYZE, BUFFERS) medians:

| shape | median exec | median root shared hits | rows |
|---|---:|---:|---:|
| upper-only (current) | 110.7ms | 8,883 | 7,920 |
| with rolling-90 lower bound | **27.2ms** | **2,317** | 1,980 |

~4.1× execution-time and ~3.8× buffer reduction on the contractor population, consistent with the calculation-path factorial magnitude. (The driver-population rows in the matrix show the same structural ratios.)

## 6. Design consequences

1. Backtest lower-bound rewrite is **validated conditional on the ordering fix**: patch = derived lower bound + append `o.period_end` to `ORDER BY` at `lib/performance/policy-backtest.ts:153`. Byte-exactness proven under that contract.
2. The ordering defect should be recorded as a **pre-existing correctness-adjacent finding** for the product lane: backtest output bytes are currently plan-dependent. It is not a freeze-justifying emergency — magnitude is 1×10⁻⁶ FP noise plus evidence-array ordering — but any future bit-identical regression testing of backtest output will flake without the total-ordering fix.
3. The driver-prefetch rewrite does not apply to the backtest scan (no such join); the `contractors` join is a primary-key lookup for display naming and was not a cost factor in measurement.
4. Open items remaining in lane canon: full rolling_365 multi-period recompute instrumentation (calculation path, no-periodEnd full-history shape — where the lower bound does **not** apply by construction and the open question is insert/fetch amortization across ends).

No product change is made or authorized by this artifact.
