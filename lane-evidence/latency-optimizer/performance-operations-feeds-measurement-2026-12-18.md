# Operations-page org-wide recency feeds — measurement of the last unmeasured gap in the index-gap matrix

**Date:** 2026-12-18
**Author:** Latency Optimizer (HaulStrata fleet)
**Status:** evidence only; product surfaces frozen; no patch proposed for landing during freeze
**Surface:** `app/(authenticated)/performance/operations/page.tsx:26-82` — eight org-wide recency feeds + counts fan-out
**Cross-references:** `performance-index-gap-analysis.md` §3.3; `optimization-proposals.md` Track P; `equipment-recency-index-measurement-2026-12-18.md` (negative control for RLS-only filtering); `performance-financial-correlation-measurement-2026-12-18.md` (interleaved-median protocol); `performance-backtest-scan-rewrite-validation-2026-12-18.md` (same defect class for the compliance tie finding)

---

## 1. Question

Section 3.3 of the index-gap matrix flagged the operations page's org-wide recency feeds as the largest remaining unmeasured surface: eight queries all shaped `where organization_id=$1 [joins] order by <time> desc limit 100`, none covered by org-time indexes. Unlike the equipment recency case (where RLS-only filtering defeated index usage), these feeds carry **explicit org predicates in SQL**, so org-time indexes are legitimate candidates a priori. Questions: (a) how expensive are the feeds today; (b) do candidate org-time indexes help; (c) is the cost structural (query shape) rather than indexable.

## 2. Method and environment

- Scratch database `lpos_latency_settlement_scratch` (PostgreSQL 15, localhost), migration inventory previously verified 244/244 hash-exact against the integration checkout.
- Synthetic fixture: org `80b51c08-1993-4d7c-87ff-dd8698b8eea4`, 38 contractors, 12 months of operational data; feed-relevant table sizes: compliance records 1,400, financial obligations 1,232, load offers 4,045.
- **Runtime management RLS** (`lpos_runtime_management` with `app.organization_id` set) — real policy evaluation in every measurement, matching production access shape.
- Exact query texts extracted programmatically from `page.tsx` (no reimplementation); EXPLAIN (ANALYZE, BUFFERS, FORMAT JSON); root-level shared hits per the corrected protocol (no recursive double counting); alternating interleaved medians within single sessions.
- Candidate indexes tested in a disposable clone (`CREATE DATABASE ... TEMPLATE`, dropped after measurement): `(organization_id, due_at desc nulls last)` on compliance records, `(organization_id, due_date desc)` on financial obligations, `(organization_id, offered_at desc)` on load offers, plus ANALYZE.

## 3. Baseline — exact production queries, runtime RLS

| feed | median exec | root shared hits | rows scanned pre-limit |
|---|---:|---:|---:|
| compliance (`due_at desc nulls last` limit 100) | ~286–528ms | 17,028 | all 1,400 + joins |
| obligations (`due_date desc` limit 100) | ~180–316ms | 8,671 | all 1,232 + joins |
| loads (`offered_at desc` limit 100) | ~227–267ms | 8,386 | all 4,045 + joins |
| violations | ~35ms | moderate | — |
| telematics | ~36ms | moderate | — |
| availability / equipment / complaints / counts | cheap | — | — |

Fan-out geometry measured both ways across three reps each: serial execution ~785–1,052ms wall vs hypothetical parallel fan-out ~462–890ms. **The production page is serial** — the feeds run as sequential awaits inside a single `withDbContext` callback (`page.tsx:26-82`), so production pays the serial wall. Parallelizing the fan-out is itself a ~1.7–2× structural lever, orthogonal to and smaller than the per-feed rewrite wins.

**Plan-shape diagnosis:** all three hot feeds execute as `Limit > Sort > Nested Loop [joins] > Seq Scan`: **every org row is joined against contractors/drivers/requirements before the sort-and-limit discards all but 100**. The join multiplication — not the scan, not the sort — is the primary cost driver. Hits-per-output-row: compliance 170, obligations 87, loads 84.

## 4. Factorial: candidate indexes × limit-first join-deferral rewrite

The rewrite shape replaces the base table with a limit-first subselect ordered identically, then attaches the joins to the already-limited rows. This is semantics-preserving here only because the joined tables are FK-covered lookups — the inner join to `performance_compliance_requirements` cannot filter (FK-enforced referential integrity) and the left joins never filter by construction. Same structural class as the settlement-lines rewrite canonized earlier.

| feed | current | rewrite, no index | rewrite + candidate index | index alone (no rewrite) |
|---|---:|---:|---:|---:|
| compliance | 286.5ms / 17,028 hits | 59.1ms / 3,654 hits | 51.1ms / 3,654 hits | **unchanged** (1.0×, same plan) |
| obligations | 180.3ms / 8,671 hits | 64.7ms / 3,311 hits | 58.8ms / 3,311 hits | **unchanged** (1.0×, same plan) |
| loads | 227.8ms / 8,386 hits | 115.9ms / 8,489 hits | 118.8ms / 8,489 hits | **unchanged** (1.0×, same plan) |

(First-pass independent measurements: 48.1/49.4/164.9ms for the rewrite shapes — same ordering of conclusions; inter-session variance consistent with the 2–3× host-noise band documented in the financial-correlation artifact.)

### 4.1 Index-alone negative — planner correctly rejects

With candidate indexes present and ANALYZE run, the planner does **not** select them for the production query shapes: identical plans, identical hit counts, ratio 1.0× on all three feeds. At this scale scan+sort of 1,200–4,000 fully cached rows is genuinely cost-competitive, and — critically — the index cannot help the dominant cost anyway, because the expensive part is the join multiplication that happens before the limit in the production shape. **Adding org-time indexes to these tables is unsupported by evidence** even though the org predicates are explicit. This retro-confirms the equipment-recency negative from a second, independent angle.

### 4.2 Rewrite wins by join-deferral, not scan avoidance

- compliance: **~5–6× faster**, hits 17,028 → 3,654 (−79%)
- obligations: **~2.8–3.6× faster**, hits 8,671 → 3,311 (−62%)
- loads: **~1.4–2× faster**, hits essentially unchanged (8,386 → 8,489) — the residual cost is the scan+sort of 4,045 rows itself, which the rewrite cannot avoid and the index does not improve at this scale.

The rewrite's residual hits are now the scan of the base table — honest floor at fixture scale. At larger production scale the index question may reopen for the *rewritten* shape (single-table ordered scan with early limit is the classic index-use case), but that is speculative and scale-dependent; the lane records no index recommendation.

## 5. Row-equivalence results — and a second pre-existing nondeterminism defect

| feed | row count match | multiset hash match | ordered exact match |
|---|---|---|---|
| obligations | 100/100 | yes | yes |
| loads | 100/100 | yes | yes |
| compliance | 100/100 | **no** | **no** |

The compliance mismatch is fully explained — and it is **not a defect of the rewrite**. The fixture's compliance records have only **12 distinct `due_at` values across 1,400 rows**; positions 95–110 in the ordering are all the *same* `due_at` value inside a 120-row tie group. The limit-100 boundary therefore straddles a tie group, and which specific tied rows are selected is plan-dependent — **in the production query today, exactly as in the backtest evidence arrays** (`performance-backtest-scan-rewrite-validation-2026-12-18.md`, same defect class). The two shapes select different subsets of identical-`due_at` rows; both are "correct" under the current non-total ordering. Obligations and loads, whose ordering keys have high cardinality, match exactly in both multiset and order.

**Patch contract (same pattern as backtest):** the compliance feed ordering needs a deterministic tie-breaker (e.g. `, cr.id`) regardless of any performance work — this is a correctness-adjacent latent defect, user-visible as unstable page contents around the 100-row cutoff. The tie-breaker and the limit-first rewrite should ride together post-freeze; with a total ordering the rewrite is byte-exact by construction.

## 6. Negative-control note on tie instability verification

The tie diagnosis was verified directly: `count(distinct due_at) = 12` over 1,400 rows; window-function inspection of positions 95–110 confirmed a single tie group spanning the boundary with tie size 120. An initial hypothesis that null `due_at` values caused the instability was checked and refuted (`nulls = 0`) — the nulls-last ordering clause is irrelevant in this fixture; the instability is pure value ties.

## 7. Verdicts

1. **Limit-first join-deferral rewrite: strong positive.** Measured 5–6× / 3× / 1.4–2× on the three hot feeds with exact row-equivalence on high-cardinality orderings. Structural fix; no schema change required.
2. **Org-time indexes on these tables: negative, do not land.** Planner rejects them even after ANALYZE (1.0×, identical plans); they cannot address the dominant join-multiplication cost; at fixture scale they add nothing even to the rewritten shape. Index thesis from static §3.3 analysis is **refuted by measurement** — the matrix is updated accordingly.
3. **Compliance feed ordering: pre-existing nondeterminism defect** (tie-straddled limit boundary, 12 distinct values / 1,400 rows in fixture). Same defect class as backtest evidence ordering. Tie-breaker required; patch contract recorded.
4. **Fan-out parallelization: unexploited structural lever.** The page's serial awaits mean production pays the full serial wall (~785–1,052ms at fixture scale); measured parallel fan-out of the same queries runs ~462–890ms (~1.7–2×). This is orthogonal to the limit-first rewrite — both belong in the post-freeze patch contract, and they compose multiplicatively rather than overlapping, since the rewrite cuts per-feed cost while parallelization cuts serialization.

## 8. Honest limitations

- Fixture scale (1,200–4,000 rows/table) is small; production orgs with much larger tables may shift the scan+sort floor, potentially reopening the index question for the rewritten shape. Evidence here supports no index at current scale; cloud-scale validation is required before any schema decision.
- Tie behavior in production data may differ; the defect's existence depends on real due_at cardinality, which should be checked on cloud data during post-freeze patch validation.
- Management-actor RLS measured; system-actor service-role paths (if any hit these feeds) not separately probed.
- Interleaved-median protocol used throughout, but host noise band is 2–3×; ratios within that band (loads 1.4–2×) should be read as directional, not precise.

## 9. Reproducibility

Probe scripts were temporary and removed after measurement; query texts were extracted programmatically from the frozen `page.tsx` at the integration checkout and are fully determined by `app/(authenticated)/performance/operations/page.tsx:26-82`. All measurements read-only except clone-scoped index DDL; disposable clone `lpos_latency_perf_opsidx_20261218` dropped after measurement.
