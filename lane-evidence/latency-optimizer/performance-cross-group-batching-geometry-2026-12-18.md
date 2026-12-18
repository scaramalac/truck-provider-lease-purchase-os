# Cross-group insert batching geometry — measured design with honest ceiling

**Date:** 2026-12-18

**Lane:** Latency Optimizer

**Posture:** disposable-clone measurement + design evidence. All mutation occurred inside `lpos_latency_perf_batch_20261218`, a template copy of the scratch database that has since been dropped. No product, migration, test, script, workflow, or live-database change is authorized or made. Lane-evidence publication is additive under `lane-evidence/cto/lane-evidence-additivity-clarification-2026-12-18.md:24-31`; product surfaces remain frozen.

**Machine companion:** `performance-cross-group-batching-geometry-2026-12-18.json`

## 1. Why this artifact exists

`performance-rolling365-recompute-instrumentation-2026-12-18.md` measured 1,536 serialized per-group insert round trips as 81.0% of rolling_365 recompute insert-run wall and made cross-group batching the first patch-ladder item — but with an unexamined implicit hypothesis that round-trip count *is* the cost. This artifact tests that hypothesis empirically before any product patch is designed around it, and provides the concrete batching design either way. The result materially corrects the naive expectation.

## 2. Method

Disposable clone of the scratch database, real backed-up rolling_365 rows (768 snapshots / 16,896 metric results — the exact rows the instrumented recompute produced), actor `lpos_runtime_system` with runtime RLS. Measured the batched geometry the design would use:

1. **Batched existence check** — one round trip: a VALUES-list select joining all 768 natural keys with nullsafe matching (`is not distinct from` on contractor/driver ids, replicating the semantics of the `performance_snapshots_subject_nullsafe_key` coalesce unique index that makes conflict detection work for null-side rows).
2. **Batched snapshot insert** — one multi-row INSERT of all 768 rows (768 × 24 params = 18,432, inside the 65,535 protocol parameter limit).
3. **Batched metric inserts** — chunks of 2,500 rows (2,500 × 23 params = 57,500, inside the limit; an initial 3,000-row chunk overflowed the uint16 parameter-count field — real implementation constraint documented in section 5), 7 chunks.
4. **FK-isolation control** — same metric insert measured with the four foreign-key constraints dropped inside the disposable clone, isolating the FK-validation share of per-row cost.

Run 1 measured conflict-noop variants (rows already present); run 2 measured real inserts against the cleared table; run 3 the no-FK control. Clone dropped afterward.

## 3. Results

| measurement | value | baseline (per-group) | ratio |
|---|---:|---:|---:|
| batched existence check, all 768 keys (1 round trip) | 55–90ms | n/a (did not exist) | replaces 768 conflict-check round trips |
| snapshot insert, one 768-row batch — real insert | 320.0ms | 1,650.7ms (768 round trips) | **5.2× faster** |
| snapshot insert, batch conflict-noop | 158.3ms | 987.3ms (768 noop round trips) | **6.2× faster** |
| metric inserts, 7 chunks of 2,500 rows — real insert | 4,525.4ms | 6,598.6ms (768 round trips) | **only 1.46× faster** |
| metric inserts, same, FK constraints dropped (control) | 3,688.9ms | — | FK validation ≈ 837ms ≈ **18%** of insert cost |
| batched round trips total | **9** (1+1+7) | 1,536 | 171× fewer trips |

## 4. The honest ceiling — round trips were not the whole cost

The naive reading of the recompute instrumentation ("81% is round trips, therefore batching eliminates most of it") is **wrong**, and this artifact corrects it:

- **Snapshot inserts were round-trip dominated** — small rows, few indexes, one FK-light table — so batching them pays off at 5–6×.
- **Metric-result inserts are per-row-work dominated, not round-trip dominated.** Even with 171× fewer round trips, insert time improves only ~1.46×. Per-row cost (~0.27ms/row on this host) decomposes approximately as: ~18% foreign-key validation probes (snapshot, metric-definition, contractor, organization), and the majority remainder in btree index maintenance across the table's unique/secondary indexes plus base tuple insertion and `WITH CHECK` evaluation. None of that work scales with statement count — it scales with row count, and batching cannot remove it.
- **Projected end-to-end effect on the instrumented rolling_365 recompute**: insert phases 8,249ms → ~4,900–7,000ms, i.e. total wall ~10,186ms → roughly ~6,800–9,000ms — a **1.2–1.5× improvement, not the naive ~5×**. The no-op rerun benefits more strongly (768 conflict-check trips ~987ms → one existence check ~65–90ms), roughly 2,745ms → ~1,800ms.
- **Consequence for the patch ladder**: cross-group batching remains worth doing (real 1.2–1.5× recompute win plus simpler scheduling backpressure), but it is not the structural unlock the raw round-trip count suggested. The larger levers are now, in order: (1) **incremental-window scheduling** — not recomputing unchanged windows at all, which multiplies against *all* per-row work; (2) cross-group batching as measured here; (3) index-count review on `performance_metric_results` specifically — each additional maintained index is per-row cost on the hottest write path; any redundant index there is pure write amplification (none is currently proven redundant — measurement-gated).

## 5. Implementation contract for the eventual patch

1. **Existence pre-check**: single VALUES-list select per chunk with nullsafe key matching (`is not distinct from` on nullable subject ids — matching the `performance_snapshots_subject_nullsafe_key` coalesce-index semantics, without which contractor-subject rows with null `driver_id` would never conflict). Groups whose natural key already exists are skipped entirely, preserving current skip semantics exactly.
2. **Batched snapshot insert** of only the missing rows, `on conflict do nothing returning` including natural-key columns in the RETURNING list so ids map back to groups without a second select; chunks sized to stay under the 65,535-parameter protocol limit (24 params/row → ≤ 2,700 rows/chunk; the fixture's 768 fit in one).
3. **Metric rows batched across groups** for newly inserted snapshots only, chunked at ≤ 2,800 rows (23 params/row). The 3,000-row overflow observed in this probe (`bind message has 3464 parameter formats` — uint16 wraparound) is exactly the failure mode chunk sizing must prevent; note the limit counts parameters, not rows, so chunk size must be derived from column count.
4. **Correctness gates**: stable output hash must match the reference (`b564fcce…ee4564` for this fixture's rolling_365), conflict-noop idempotence on rerun, and skip-semantics preservation for pre-existing snapshots. Concurrent-calculator behavior degrades gracefully through `on conflict do nothing` exactly as today.
5. **No schema change required** — this is pure query geometry in `calculatePerformanceSnapshots`.

## 6. Limitations

Lane-host substrate, small fixture; absolute ms do not transfer, ratios are indicative. Single-run timings with moderate noise (metric chunks ranged 4,525–6,623ms across runs — the run-1 metric number partially overlapped noop work and is the less clean measurement; run 2 is the cleaner real-insert figure). The FK-isolation control measures constraint validation cost on this host only; cloud hosts with faster storage may shift ratios. The per-row floor decomposition (index maintenance vs tuple insertion vs check evaluation) is not further itemized — a pg_statistic/perf-level breakdown would need deeper tooling than this lane's scratch harness.

## 7. Cross-references

- `performance-rolling365-recompute-instrumentation-2026-12-18.md` — the round-trip-count measurement this artifact corrects/refines.
- `performance-scalar-write-policy-probe-2026-12-18.md` — honest negative closing the policy-form hypothesis; the FK-dominance mechanism confirmed there is quantified here (~18%).
- `performance-scan-rewrite-equivalence-2026-12-18.md`, `performance-backtest-scan-rewrite-validation-2026-12-18.md` — the validated read-side rewrites, unaffected.
