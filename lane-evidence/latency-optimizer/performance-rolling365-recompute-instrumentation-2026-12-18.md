# Rolling-365 full-recompute phase instrumentation

**Date:** 2026-12-18

**Lane:** Latency Optimizer

**Posture:** disposable-clone instrumentation evidence. All mutation occurred inside `lpos_latency_perf_r365_20261218`, a template copy of the scratch database that has since been dropped. No product, migration, test, script, workflow, or live-database change is authorized or made. Lane-evidence publication is additive under `lane-evidence/cto/lane-evidence-additivity-clarification-2026-12-18.md:24-31`; product surfaces remain frozen.

**Machine companion:** `performance-rolling365-recompute-instrumentation-2026-12-18.json`

## 1. Why this artifact exists

`performance-calculation-phase-instrumentation-2026-12-18.md` decomposed a bounded rolling_90 **point-in-time** calculation (single target end) and left full multi-period recompute instrumentation as its principal open item. The two shapes are structurally different: with no `options.periodEnd`, `calculatePerformanceSnapshots` (`lib/performance/calculation-service.ts:213`) performs **one** unbounded observation fetch and then iterates every distinct observed period end (`lib/performance/calculation-service.ts:271-286`), so fetch cost amortizes across ends and the insert geometry becomes the suspect. This artifact closes the open item. It also completes the scan-rewrite design picture: the validated lower-bound rewrite applies to point-in-time calculation/backtest only — in full-recompute mode all rows are needed by construction.

## 2. Method

- Disposable clone `lpos_latency_perf_r365_20261218` (template copy, 9.8s for the 265MB scratch database), organization `80b51c08-1993-4d7c-87ff-dd8698b8eea4`, actor `lpos_runtime_system` with organization context — runtime RLS active.
- The clone already contained 768 rolling_365 snapshots / 16,896 metric results from the source fixture's seed state. These were deleted inside the clone (immutable triggers dropped in the clone only — they fire only on UPDATE/DELETE) so the first run would be a true insert run. Source scratch database untouched.
- `calculatePerformanceSnapshots(client, ORG, { periodType: 'rolling_365' })` — no periodEnd — with the real production function imported via tsx; a query-wrapper timed every statement classified into observation fetch / gates fetch / snapshot insert / metric-result insert / policy+definitions fetch.
- Insert run followed immediately by a no-op rerun in a separate committed transaction.
- Fixture shape: 16,896 calendar-month observations across exactly 12 monthly ends (2025-12..2026-11), 64 subjects (34 drivers + 30 contractors), 22 enabled metric definitions. Recompute iterates 12 ends × 64 subjects = 768 snapshot groups.

## 3. Results

### 3.1 Insert run — 768 snapshots / 16,896 metric results in 10,186ms wall

| phase | statements | total | share of wall | notes |
|---|---:|---:|---:|---|
| metric-result inserts | **768** | 6,598.6ms | **64.8%** | one multi-row round trip per snapshot group (22 rows each) |
| snapshot inserts | **768** | 1,650.7ms | 16.2% | one single-row round trip per group (`insert … on conflict do nothing`, `lib/performance/calculation-service.ts:367-394`) |
| observation fetch | **1** | 655.7ms | 6.4% | single unbounded scan amortized across all 12 ends |
| policy + definitions fetches | 2 | 38.0ms | 0.4% | |
| gates fetches | 12 | 31.5ms | 0.3% | per-window caching works as designed (`calculation-service.ts:302-318`) |
| JS compute (residual) | — | ~1,210ms | 11.9% | combine/scoring/hash CPU |

### 3.2 No-op rerun — 0 inserts, 768 already-existing in 2,745ms wall

| phase | statements | total | share |
|---|---:|---:|---:|
| snapshot insert attempts (all conflict-noop) | 768 | 987.3ms | 36.0% |
| observation fetch | 1 | 802.9ms | 29.2% |
| gates + policy + definitions | 14 | 26.0ms | 0.9% |
| JS compute (residual) | — | ~930ms | 33.9% |

### 3.3 Correctness

Insert-run output state hash over all 768 `(snapshot id, calculation_hash)` pairs: `b564fcceca97e6023017c072921842646787c5a8ed0d60aa27b881e3c0ee4564` (reference value for any future rewrite validation; the no-op rerun recognized all 768 groups as already-existing, confirming idempotent conflict behavior on this fixture).

## 4. Interpretation

1. **In full-recompute mode, insert round-trip geometry is the dominant cost — not the scan.** 1,536 serialized round trips (768 snapshot inserts + 768 per-group metric batches) account for 8,249ms = **81.0%** of insert-run wall time. This is the exact inverse of the point-in-time profile, where observation fetch was 47.2% and inserts 51% combined — because fetch cost is per-calculation in both modes while insert cost scales with ends × subjects.
2. **The batching that exists is per-snapshot-group only** (`calculation-service.ts:424-439` builds one multi-row insert per group's ~22 metric rows). Nothing batches across groups: each of the 768 groups costs exactly two serialized round trips. Cross-group batching — multi-row snapshot inserts and metric inserts spanning many snapshots, with `returning` mapped back per group — is the structural write-side lever, consistent with Metric lane canon that batching took rolling_365 recompute from 525.6s to 121.5s on their larger substrate; this measurement explains the residual cost geometry *after* per-group batching.
3. **The lower-bound rewrite is correctly scoped to point-in-time paths.** Recompute needs the full history by construction (the union of all end-windows is the whole table), and observation fetch is only 6.4% here — the point-in-time scan rewrites validated in the two preceding artifacts do not apply to this mode and do not need to.
4. **No-op reruns are not cheap.** Even with nothing to insert, 768 conflict-check round trips cost 987ms (36% of the no-op wall) on top of the unavoidable observation fetch. Any incremental/dirty-window recompute scheduling (skipping ends whose inputs are unchanged) compounds with batching because it attacks both the round-trip count and the conflict-check count.
5. **Policy form is confirmed irrelevant to this cost** — consistent with the write-policy probe's honest negative result: the insert cost is round trips plus FK validation plus index maintenance, none of which scalar `WITH CHECK` influences.
6. **Substrate caveat:** lane-host, 16,896 observations, 12 months, 64 subjects — small against cloud scale. Absolute times do not transfer; the *ratios* and the structural argument (round trips scale linearly with ends × subjects while fetch is constant) are the portable content. At cloud scale the insert share can only grow relative to fetch, since insert cost is multiplicative in ends.

## 5. Design consequence — updated patch ladder for the calculation write path

When the freeze lifts, measurement-backed ordering:

1. **Cross-group insert batching** in `calculatePerformanceSnapshots`: multi-row snapshot insert per end (or per run) and metric-result inserts batched across groups, with `returning`+`on conflict` handling mapped back — attacking the measured 81%.
2. **Point-in-time scan rewrites** (validated, exact): derived rolling lower bound + driver prefetch for calculation; lower bound + total-ordering fix for backtest — attacking the point-in-time and scheduling paths.
3. **Incremental recompute scheduling** (skip unchanged windows) — attacks both round-trip and conflict-check counts in the no-op shape; requires product-semantics input on staleness.
4. Observation-index work remains **unrecommended** at current evidence: fetch is 6.4% of recompute and the point-in-time scans are already reducible ~4× by the bound rewrite alone.

## 6. Cleanup verification

Disposable clone `lpos_latency_perf_r365_20261218` dropped after measurement. Source scratch database was never mutated (all inserts/deletes occurred inside the clone). Temporary probe scripts removed.

## 7. Cross-references

- `performance-calculation-phase-instrumentation-2026-12-18.md` — point-in-time rolling_90 decomposition (the complement measurement).
- `performance-scan-rewrite-equivalence-2026-12-18.md` — exact equivalence of the point-in-time scan rewrites.
- `performance-backtest-scan-rewrite-validation-2026-12-18.md` — backtest-path validation and ordering-defect find.
- `performance-scalar-write-policy-probe-2026-12-18.md` — honest negative result closing the policy-form hypothesis for write cost.
