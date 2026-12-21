# Scalar write-policy (WITH CHECK) probe — honest negative result

**Date:** 2026-12-18

**Lane:** Latency Optimizer

**Posture:** scratch-only performance evidence. No product, migration, test, script, workflow, or live-database change is authorized or made. Lane-evidence publication is additive under `lane-evidence/cto/lane-evidence-additivity-clarification-2026-12-18.md:24-31`; product surfaces remain frozen.

**Machine companion:** `performance-scalar-write-policy-probe-2026-12-18.json`

## 1. Why this artifact exists

The RLS scalar-initplan pilot design (`rls-scalar-policy-pilot-design-2026-12-18.md`) carries write-check truth tables and contemplates scalar-wrapping `WITH CHECK` expressions alongside SELECT quals. The SELECT-side benefit is strongly evidenced (scratch expression microbenchmark 1,283.7ms → 52.4ms; observation-scan factorial 394.195ms scalar vs 1,473.848ms direct on the exact current shape). The **write side had never been measured**. This matters specifically for the calculation path because the phase-instrumentation artifact measured metric-result inserts at 42.7% and snapshot inserts at 8.3% of rolling_90 query time — if scalar `WITH CHECK` forms materially reduced insert cost, the pilot's value proposition would compound; if not, the pilot design must not claim write-side benefit.

## 2. Probe design

Target tables: `performance_score_snapshots` and `performance_metric_results` — the exact calculation insert path measured in the phase-instrumentation artifact. Both carry the generated insert policy shape shown at `db/migrations` performance-table policy generation (stored form: `((app_actor_type() = 'system'::text) OR ((app_actor_type() = 'management'::text) AND (organization_id = app_current_organization_id())))`).

Method:

- Connect directly as `lpos_runtime_system` (verified `app_actor_type()` derives to `'system'` under role-derived actor identity, `db/migrations/0223_role_derived_actor_identity.sql`).
- Each repetition runs in its own transaction and **rolls back** — no source rows persist.
- Realistic batch shapes replicating the instrumented calculation run: one 64-row parent snapshot multi-row INSERT (34 driver subjects + 30 contractor subjects, rep-unique year-2001+ period keys to avoid unique-key collisions), then one 1,408-row metric-results INSERT…SELECT (64 snapshots × 22 enabled metric definitions), each measured with `EXPLAIN (ANALYZE, BUFFERS, FORMAT JSON)`.
- Factorial: direct current policy form vs scalar probe form `(((select app_actor_type()) = 'system'…) … organization_id = (select app_current_organization_id()))`, alternating D,S,D,S,D,S,D,S after a discarded warmup rep, medians reported.
- Policy swap DDL executed by the owner role **outside** the measurement transactions; original direct policies restored afterward and verified byte-identical against `pg_policies` (`policiesRestoredVerified: true` in both runs — restoration confirmed).

Two independent executions of the whole probe were run to check stability of the result.

## 3. Results

Median EXPLAIN ANALYZE execution times across 4 interleaved reps per variant per run:

| run | insert target | direct median | scalar median |
|---|---|---:|---:|
| 1 | 64-row snapshot insert | 48.051ms | 38.916ms |
| 1 | 1,408-row metric-results insert | 303.103ms | 318.214ms |
| 2 | 64-row snapshot insert | 37.577ms | 40.926ms |
| 2 | 1,408-row metric-results insert | 190.637ms | 191.117ms |

**No first-order write-side difference.** Run 2 — the cleaner run — shows the scalar and direct forms statistically identical on both targets (191.117ms vs 190.637ms on the 1,408-row insert). Run 1 noise bands overlap fully across variants (metric-insert rep range 165.25–341.10ms spanning both variants).

## 4. Interpretation

1. **The insert path is dominated by work the policy form cannot influence**: foreign-key validation probes (metric results carry FK references to snapshots, metric definitions, contractors, and organizations — each an index probe per row), btree index maintenance, and trigger/constraint overhead. The per-row `app_actor_type()` evaluation cost — real but small — is noise against roughly four FK probes per inserted row.
2. **System-actor short-circuit further shrinks the write-side surface**: for the calculation path the first disjunct `app_actor_type() = 'system'` is true, so the organization-context half of the check never evaluates even in direct form.
3. **This does not weaken the SELECT-side pilot** — the scalar-initplan benefit on read paths is independently measured and large. It corrects the value framing: the R2-A pilot should be justified on read-side cost and correctness, and its write-check truth tables remain a **correctness gate**, not a performance claim.
4. **Consequence for calculation write-path optimization**: the 42.7% metric-insert share cannot be attacked through policy form. The promising write-side levers remain insert batching geometry (already partially landed per Metric lane canon), index-count reduction on write-heavy tables if any redundant indexes are confirmed, and FK-validation cost itself — none of which are policy-shape variables.
5. **Limitation honesty**: measured as the system actor on the lane-host scratch substrate. A management-actor insert path (where the organization-context half evaluates) could show a small nonzero scalar benefit, but that path is not the calculation hot path and was not worth further reps given the noise floor observed. Cloud hardware ratios may differ; the mechanism argument (FK-probe dominance) is structural and expected to transfer.

## 5. Cross-references

- Corrects/sharpens the write-side framing of `rls-scalar-policy-pilot-design-2026-12-18.md` (truth tables remain correctness gates; no write-performance claim should be made).
- Complements `performance-calculation-phase-instrumentation-2026-12-18.md` (insert-cost decomposition) and closes the "scalar write-policy probes" open item from that artifact.
- SELECT-side evidence base: `rls-policy-performance-audit-2026-12-17.md`, `performance-scan-rewrite-equivalence-2026-12-18.md`.
