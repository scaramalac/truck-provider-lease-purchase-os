# Financial-correlation profitability scan measurement — honest negative with diagnostic correction

**Date:** 2026-12-18

**Lane:** Latency Optimizer

**Posture:** scratch-only read-only measurement. No product, migration, test, script, workflow, or live-database change is authorized or made. Lane-evidence publication is additive under `lane-evidence/cto/lane-evidence-additivity-clarification-2026-12-18.md:24-31`; product surfaces remain frozen.

**Machine companion:** `performance-financial-correlation-measurement-2026-12-18.json`

## 1. Why this artifact exists

The index write-amplification audit identified `getPerformanceProfitabilityRows` (`lib/performance/financial-correlation.ts:29-108`) as the heaviest read shape on `performance_metric_results`: a 9-CTE organization-wide profitability rollup whose `category_scores` aggregate feeds a **correlated lateral pivot** — superficially the same anti-pattern family as the command-center Q9 measurement, where preaggregation paid 4.7×. Before proposing any rewrite, this artifact measures whether the lateral is actually redundant recomputation here. It is not — and the negative result comes with a diagnostic correction that matters for future loop-multiplied-plan readings across the lane's evidence program.

## 2. The suspicious plan shape — and why it is innocent here

The exact-query plan (runtime management RLS, populated scratch org) shows `Index Scan performance_metric_results rows 22 loops 360` inside nested loops under the lateral — 30 contractors × 12 rolling_90 snapshot periods each. Naive loop multiplication suggests the metric-results aggregate is re-derived 360 times. It is not:

- the lateral correlation `cs.contractor_id = ss.contractor_id` is **filter-selective** — each lateral evaluation reads only its own contractor's slice through the index;
- the loops iterate the 12 ranked rolling periods per contractor, each scanning exactly its own 22 metric rows — every metric row is read exactly once per the aggregation's own semantics;
- total rows touched match the rolling-12-month aggregation the query is defined to compute. There is no org-wide re-derivation per row, unlike Q9 where the correlated subqueries repeated unselective equipment/driver scans.

## 3. Measurement — exact current vs pivot-preaggregation rewrite

Rewrite tested: pivot categories inside a second CTE (`category_pivot … group by contractor_id`) replacing the correlated lateral with a plain left join — the exact restructure that won on Q9. Protocol: verbatim-extracted production SQL, runtime management actor, row-multiset canonical hash equality, then 5 interleaved alternating EXPLAIN (ANALYZE, BUFFERS) samples per variant after warmup.

| result | current | rewrite |
|---|---:|---:|
| row output (30 rows) hash | `4f316f38…` | **identical** |
| median exec, interleaved session | 859.4ms | 871.8ms |
| median root shared hits | 31,791 | **31,791 — exactly identical** |

The identical exact hit counts confirm the physical work is the same: the rewrite neither saves nor costs buffer work, and the exec-time difference is inside the noise band (samples ranged 803–999ms for current, 832–1,240ms for rewrite in the same session).

**Honest negative: no query-geometry win is available here.** The measured cost is inherent rolling-12-month aggregation over ~7,920 contractor metric rows plus small ancillary CTEs (settlements, incidents, load offers, violations, obligations — all under 8,200 hits combined).

## 4. Diagnostic correction for the lane's evidence program

**Loop-multiplied buffer counts in nested-loop plans are not evidence of redundant work when the correlated filter is selective.** The correct test protocol, now applied in two consecutive artifacts:

1. check whether the correlation filter is selective (per-iteration slices disjoint) or unselective (re-scanning overlapping/org-wide rows);
2. compare root-level shared hits, not recursive sums (recursive aggregation double-counts parent/child buffer accounting);
3. compare alternating interleaved medians within one session — cross-session comparisons on this lane host are meaningless: the first measurement session ran the same current query at 317–357ms warm while the final session measured 803–1,350ms samples, a 2–3× inter-session variance swamp.

This correction propagates back to interpretation hygiene for future EXPLAIN evidence; the Q9 result itself is unaffected (there the subqueries were genuinely unselective org-wide scans, and hits actually fell 325→62).

## 5. Residual opportunities — honest assessment

- No index gap: the metric-results accesses are already index-driven on the natural key / snapshot_idx shapes, and the ancillary CTEs are small. This retro-confirms the write-amplification audit's decision to retain `snapshot_idx`.
- If profitability latency ever matters at cloud scale, the honest levers are semantic (pre-aggregated rollup tables, caching the rollup per period, or narrowing the rolling window) — all product-semantics decisions outside latency-lane authority — not query geometry or indexes.
- This closes the measurement of the heaviest read shape on `performance_metric_results` flagged in the write-amplification audit.

## 6. Cross-references

- `performance-metric-results-index-write-amplification-2026-12-18.md` — flagged this query; now measured.
- `performance-command-center-q9-rewrite-measurement-2026-12-18.md` — the contrasting positive result where correlated subqueries genuinely were redundant.
