# `performance_metric_results` index write-amplification audit

**Date:** 2026-12-18

**Lane:** Latency Optimizer

**Posture:** disposable-clone measurement evidence. All mutation occurred inside `lpos_latency_perf_idxamp_20261218`, a template copy of the scratch database that has since been dropped. No product, migration, test, script, workflow, or live-database change is authorized or made. Lane-evidence publication is additive under `lane-evidence/cto/lane-evidence-additivity-clarification-2026-12-18.md:24-31`; product surfaces remain frozen.

**Machine companion:** `performance-metric-results-index-write-amplification-2026-12-18.json`

## 1. Why this artifact exists

`performance-cross-group-batching-geometry-2026-12-18.md` found metric-result insert cost dominated by per-row work and nominated index-count review on `performance_metric_results` as a measurement-gated candidate lever — each maintained index is per-row write cost on the hottest write path in the calculation surface. This artifact inventories the indexes, maps each to its consumers, and measures the actual marginal write cost of the one redundancy candidate. It closes that ladder item with evidence rather than speculation.

## 2. Index inventory and consumer analysis

Four indexes on the table (scratch sizes; table heap 134MB, total relation 167MB):

| index | definition | size | verdict |
|---|---|---:|---|
| `performance_metric_results_pkey` | `(id)` | 5.7MB | required — primary key |
| `performance_metric_results_id_organization_id_key` | unique `(id, organization_id)` | 9.5MB | **required as FK target** — `performance_score_disputes` references `(metric_result_id, organization_id)` (`performance_score_disputes_metric_result_id_organization_i_fkey`); never a drop candidate despite `id` alone being unique |
| `performance_metric_results_organization_id_snapshot_id_metr_key` | unique `(organization_id, snapshot_id, metric_definition_id)` | 13MB | required — the idempotency natural key the calculation's `on conflict do nothing` semantics depend on |
| `performance_metric_results_snapshot_idx` | `(organization_id, snapshot_id, category_code)` non-unique | 5.7MB | **redundancy candidate** — leading columns duplicate the natural key; examined below |

Read consumers of the candidate, with citations:

- snapshot drilldown `app/(authenticated)/performance/snapshots/[snapshotId]/page.tsx:35` — single snapshot, `order by category_code,metric_code`: 22 rows; the natural key serves the filter equally and a 22-row sort is trivial either way. Note the ordering includes `metric_code`, which the candidate does not provide — even here its benefit is partial.
- portal performance `app/portal/performance/page.tsx:23` and PDF report `app/api/portal/performance-report.pdf/route.ts:14` — same single-snapshot shape.
- performance overview `app/(authenticated)/performance/page.tsx:101` — `where organization_id=$1 and snapshot_id = any($2) group by snapshot_id,category_code`: multi-snapshot category aggregation — the candidate's third column genuinely serves this grouping.
- financial correlation `lib/performance/financial-correlation.ts:47-54` — joins metric results to ranked snapshots and groups by `(contractor, category_code)` across an organization-wide 12-month window — the heaviest read shape touching this table and the strongest consumer of the candidate.
- id lookup `lib/actions/performance.ts:111` — covered by the pkey alone.

## 3. Measurement

Batched insert of the real 16,896 rolling_365 metric rows (7 chunks × 2,500 rows) as `lpos_runtime_system` with runtime RLS, alternating passes with the candidate index present vs dropped, **vacuum between passes** to control dead-tuple state after the reset deletes:

| variant | pass timings | median |
|---|---|---:|
| all four indexes | 2,174.8 / 2,092.7 / 2,142.2ms | 2,142.2ms |
| without `snapshot_idx` | 1,995.0 / 2,254.9 / 1,938.5ms | 1,995.0ms |

**Marginal cost of the candidate index: ~147ms per 16,896 rows — ~7% of batch insert time, ~8.7µs per row** — with individual pairs flipping direction (pair 2 inverted), i.e. the effect is real in the medians but at the edge of measurement resolution on this substrate.

Two methodological findings, honestly recorded:

1. **Dead-tuple state dominated cross-session variance.** Non-vacuumed passes ranged 2,375–3,125ms vs vacuumed 1,939–2,255ms — the vacuum effect exceeds the index effect. Production is append-mostly (the immutable-trigger design prevents update/delete), so this is a measurement artifact of the delete+reinsert probe cycle — but it means absolute insert-cost comparisons across sessions are unreliable, and within-session vacuum-controlled alternation is required for this measurement class.
2. An initial uncontrolled pass series produced the impossible-looking result that dropping the index made inserts *slower* in both pairs — recorded in the machine companion as negative control evidence of the noise floor, and the reason the vacuum-controlled series was run.

## 4. Verdict

**Evidence does not support dropping `performance_metric_results_snapshot_idx`.** Its measured write cost is ~7% of insert batch time (small, noise-adjacent), while it genuinely serves the two heaviest read shapes on the table — the multi-snapshot category aggregation and the organization-wide financial-correlation scan. Removing it would trade a small write saving for potentially significant read regression on analytics paths that are themselves candidates for the performance-intelligence program. The correct write-side frame from the batching artifact stands refined: the per-row insert floor is dominated by base tuple insertion plus **required** unique-index maintenance (the arbiter probes are intrinsic to `on conflict` semantics) plus FK validation (~18%), not by optional secondary indexes — there is no redundant-index write-amplification win available on this table.

This closes the third ladder item. The write-side optimization surface for the calculation path is now fully mapped with honest negatives: policy form — closed (no effect); redundant indexes — closed (no meaningful win); round-trip geometry — partially available (snapshots yes, metrics limited); the remaining first-order levers are incremental-window scheduling and whatever can legitimately reduce row volume or row width.

## 5. Cross-references

- `performance-cross-group-batching-geometry-2026-12-18.md` — batching geometry and the per-row-cost hypothesis this audit refines.
- `performance-rolling365-recompute-instrumentation-2026-12-18.md` — recompute decomposition.
- `performance-scalar-write-policy-probe-2026-12-18.md` — FK-validation share first quantified there; confirmed at ~18% here.
