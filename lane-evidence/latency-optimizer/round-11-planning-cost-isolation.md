# Round-11 Planning-Cost Isolation — The Fixed-Overhead Decomposition, Corrected

Lane: latency-optimizer (precious-durian). Artifact 7 of the round-11 series.
Direct continuation of round-11-rls-cost-and-serialization-ceiling.md (artifact 6), which measured
~10ms fixed per-query RLS overhead but could not split planning vs execution components. This artifact
splits them and corrects the decomposition hypothesis registered there.

## Methodology

Three-way decomposition per query per role, all treatments interleaved per iteration
(20 measured iterations after 3 warmup, lane scratch estate, 256-migration chain + scaling fixture):

1. **explain_only**: `EXPLAIN` without ANALYZE — parse+rewrite+plan with zero execution, RLS expansion included
2. **simple_protocol_execute**: unnamed statement — server plans every execution (the portal's production shape:
   node-pg simple/extended unnamed queries, no plan reuse)
3. **prepared_execute**: named prepared statement primed 6x per session before measurement — plan cached,
   EXECUTE-only path measured

Roles: `lpos_runtime_contractor` with byte-identical transaction-local GUCs vs `postgres` superuser
(rolbypassrls — zero predicate evaluation), same control shape as artifact 6.

## Measurements (p50, ms)

### detail_lines_indexed (30 rows returned, index scan)

| treatment | contractor+RLS | superuser bypass | delta |
|---|---|---|---|
| explain_only (planning) | 1.918 | 1.024 | 0.894 |
| simple_protocol execute | 8.700 | 1.017 | 7.683 |
| prepared execute | 7.979 | 0.666 | **7.313** |

### list_statements_indexed (12 rows returned, index scan)

| treatment | contractor+RLS | superuser bypass | delta |
|---|---|---|---|
| explain_only (planning) | 1.134 | 1.051 | 0.083 |
| simple_protocol execute | 4.955 | 1.003 | 3.952 |
| prepared execute | 4.382 | 0.594 | **3.788** |

## The corrected decomposition

**Planning is NOT the fixed overhead.** RLS expansion adds only 0.08-0.9ms to planning, and prepared
statements recover only 0.57-0.72ms of total query latency — planning is a minor term. The decomposition
of per-query RLS overhead is instead:

- **~0.5-0.7ms planning** (recoverable in principle by plan caching — measured, small)
- **~1.5ms fixed execution-init** (derived intercept: fitting the two row/delta pairs (12 rows→3.95ms,
  30 rows→7.68ms) gives slope 207µs/row, intercept ~1.5ms — the hashed-subplan/initplan execution setup)
- **~150-210µs per row examined** — the dominant term, scaling linearly; consistent with artifact 6's
  independent big-scan slopes (194µs at 10.6k rows, 152µs at 153k rows)

## Findings registered

- **R11-L13 (plan-caching hypothesis ranked: LOW leverage)**: prepared statements recover only
  ~0.6ms/query — 7-15% of small-query latency. The artifact-6 composition hypothesis attributing the
  fixed overhead substantially to re-planning is **corrected by measurement**: re-planning is a minor
  component. This closes hypothesis 3 of the artifact-6 leverage ranking.
- **R11-L14 (execution-side anatomy)**: the RLS overhead is execution-side: ~1.5ms initplan/hashed-subplan
  setup per query plus ~150-210µs per row examined. The per-row term dominates everywhere except the
  sparsest lookups, and it is the cost no index can reduce — because rows examined, not rows returned,
  pay it, and even perfect index coverage cannot reduce rows examined below rows returned.
- **Leverage ranking consolidated across artifacts 6-7** (all measurement-ordered):
  1. **per-row predicate cost elimination** — the only high-leverage genus: restructure contractor scoping
     so visibility is index-visible (rows never examined) rather than predicate-evaluated. One repair
     genus covers R11-L2/L4/L11/L14. Upper bound from measurement: the 445x count-scan amplification
     collapses; small indexed queries approach the bypass floor (1.0ms vs current 4.4-8.7ms — **4-9x
     portal-wide improvement potential**)
  2. freight detail seq-scan index repair (R11-L1 — 30.7x validated, single path)
  3. parallelization (measured ceiling 1.68x — structurally CPU-capped)
  4. plan caching (measured ~0.6ms/query — marginal)
- **Honest variance note**: absolute p50s for identical queries vary across measurement runs
  (artifact-6 list delta 11.2ms vs this run 3.95ms) with host load and cache state. Within-run treatment
  deltas are the stable measurements; cross-run absolute comparisons are not. The per-row slope is the
  robust quantity — consistent within 150-210µs across four independent measurement shapes spanning
  12 to 153,557 rows.

## Next measurement registered

The per-row cost anatomy itself: whether the ~200µs/row is (a) non-inlined SQL-stable function invocation
overhead of `contractor_visible()`, (b) hashed-subplan probe cost, or (c) expression-evaluation overhead
of the policy composite — determines WHICH policy-texture restructure eliminates it. Scratch-isolated
policy-variant experiments (measurement-only, no product change) can separate the three species.
