# Journal reporting measurement — the "structural aggregation" verdict was wrong: RLS evaluation dominates financial reporting scans

**Date:** 2026-12-18
**Author:** Latency Optimizer (HaulStrata fleet)
**Status:** evidence only; product surfaces frozen; no patch proposed for landing during freeze
**Surfaces:** `scripts/performance-smoke.ts:158-165` (journal balance aggregation), `app/api/finance/general-ledger.csv/route.ts:11-21` (general-ledger export)
**Cross-references:** `index-gap-analysis.md` §3.5 + P3 items 22–23 (verdicts superseded by this measurement); `performance-command-center-fanout-measurement-2026-12-18.md` (same mechanism, management-actor read path); `rls-scalar-policy-pilot-design-2026-12-18.md` (expansion-target evidence)

---

## 1. Question

The static gap matrix (§3.5) classified journal balance aggregation as a **structural aggregation/reporting problem** — "a btree cannot eliminate that aggregation" — and routed the fix toward covering indexes or a pre-aggregated reporting model (P3 items 22–23). That classification predated the lane's RLS-cost discoveries. After the command-center measurement showed ~100% of a hot read query's cost being policy evaluation, the journal question needed re-asking: is the aggregation actually expensive, or is evaluating RLS on every scanned row the real cost?

## 2. Method and environment

- Disposable clone `lpos_latency_journal_20261218` of the canonical scratch (created via `CREATE DATABASE ... TEMPLATE`; dropped after measurement). Journal triggers dropped **inside the clone only** to permit bulk fixture generation — scan-cost measurement is unaffected by constraint behavior; source scratch never mutated.
- Scaled synthetic fixture: **30,347 journal entries / 91,032 journal lines** generated as balanced entries across the existing dimension pools (90 ledger accounts / 90 chart accounts / 3 legal entities), ANALYZE run. This is ~88× the pre-existing fixture (347 entries / 1,032 lines) and large enough that full-tenant aggregation cost is real, while still small next to a mature production org — a conservative scale for every ratio reported here.
- Exact query texts copied verbatim from the frozen checkout; runtime management RLS (`lpos_runtime_management` + `app.organization_id`); owner (superuser, no RLS) as the isolation baseline; alternating interleaved medians within one session.
- Per-table attribution: selective `ALTER TABLE ... DISABLE ROW LEVEL SECURITY` inside the disposable clone only, re-enabled after each pass.

## 3. Results

### 3.1 Journal balance aggregation (exact smoke query, group-by coa.code over all org lines)

| actor | median exec | median hits |
|---|---:|---:|
| runtime management, production direct policies | **4,476.4ms** | **245,324** |
| owner, no RLS | **138.4ms** | **2,857** |

**RLS multiplier: 32.4×** — a 4.5-second balance aggregation over 91k lines collapses to 138ms without policy evaluation. The aggregation itself — the thing the static matrix called structural — is cheap: hash joins over small dimension tables plus a full scan+group of 91k rows is a routine reporting query at owner cost.

### 3.2 Per-table RLS attribution (selective disablement in clone)

| configuration | median exec | median hits | inference |
|---|---:|---:|---|
| all tables RLS-enabled (production posture) | 3,489.8ms | 245,324 | baseline (session variance band consistent with §3.1) |
| `journal_lines` RLS disabled | 1,239.9ms | 63,260 | **lines policy ≈ 65% of RLS cost** (~2,250ms / ~182k hits) |
| `journal_entries` RLS disabled (lines enabled) | 2,662.2ms | 184,630 | **entries policy ≈ 24%** (~828ms / ~61k hits) |
| residual (dimensions + owner-cost base) | — | — | ≈11%, consistent with the 138ms owner baseline plus small-table policy cost |

The lines share is per-row evaluation over 91k scanned rows (~2 hits/row, the same signature as the command-center measurement); the entries share is the hash-build scan of 30k entries — every join input pays policy cost per row, not just the driving table.

### 3.3 General-ledger export (exact production query, 6 joins, order+limit 5000)

| actor | median exec | median hits |
|---|---:|---:|
| runtime management | 392.7ms | 22,009 |
| owner | 41.3ms | 8,669 |

**RLS multiplier: 9.5×.** Lower than the aggregation because the limit-5000 nested-loop plan truncates row output early — but note the hits ratio is only 2.5×, meaning the export still evaluates policy on a large scan-before-sort population at runtime while the owner plan leverages different join ordering. Either way: 350ms of the ~390ms export is policy evaluation, not export work.

### 3.4 Escrow reserve balances (smoke query)

Trivial at fixture scale (15 escrow transactions): runtime 0.9ms vs owner 0.1ms — directionally consistent multiplier (14×) but noise-level absolute numbers. The escrow full-tenant rollup question (P3 #22) remains untestable without an escrow-scale fixture and is **deprioritized** per §5 verdict 3.

## 4. Interpretation

1. **The §3.5 "structural aggregation" verdict is superseded.** The aggregation geometry is not the problem. At owner cost the balance aggregation is 138ms for 91k lines — acceptable for a management reporting query even before any structural work. What the synthetic smoke evidence measured as the "slowest query group" (52.54ms serial p95 at tiny scale) was predominantly policy evaluation then too.
2. **Systemic confirmation across a third domain.** Command-center reads (performance domain), journal financial reporting, and the earlier equipment/settlement read probes all show the same pattern: **full-tenant scan cost at runtime is dominated by direct-form policy evaluation, and the scalar initplan form eliminates it.** The command-center artifact already proved the fix decisive on one hot query (21.8×/835×); this artifact proves the problem class extends to financial reporting at 32.4×.
3. **Every join input pays.** The per-table attribution shows policy cost is not confined to the driving table: the entries hash-build scan pays ~24%. Pilot expansion therefore cannot cherry-pick only the largest table per query — the generated-template whole-corpus conversion path in the pilot design is the correct shape.

## 5. Verdicts

1. **P3 item 23 (journal covering index vs pre-aggregated reporting model): deprioritized to unnecessary-if-pilot-lands.** No covering index or rollup table is warranted while ~97% of the measured cost is policy evaluation. Re-evaluate only after the scalar pilot lands, with owner-level cost as the correct baseline for any residual structural question.
2. **P3 item 22 (escrow full-tenant rollup): deprioritized** pending both the scalar pilot and any real escrow-scale evidence; fixture-scale measurement shows nothing to optimize beyond policy cost.
3. **`journal_lines` and `journal_entries` are high-value pilot expansion targets** — second-domain confirmation with the largest multiplier measured in the lane (32.4×).
4. **General-ledger export:** same verdict class; no index or query-shape work indicated while policy evaluation dominates.
5. **The smoke-evidence interpretation canon is corrected:** `docs/PERFORMANCE.md` smoke numbers measure runtime-policy-inclusive cost and must not be read as query-geometry evidence. Any future smoke baseline interpretation should pair with owner-baseline isolation.

## 6. Honest limitations

- Synthetic fixture is uniform-random across accounts/dates; production data locality (clustering, partition-of-time effects) may shift absolute numbers, but the RLS multiplier mechanism is data-independent — it scales with rows evaluated, not distribution.
- Clone triggers were dropped for generation; this does not affect scan-cost measurement but means the clone cannot speak to write-path costs.
- 91k lines is large enough to measure but small next to a mature production org; every ratio here is conservative because policy evaluation scales linearly in rows while the owner-cost scan also scales — the multiplier itself is scale-stable, absolute gaps grow.
- Session variance band 2–3× applies to absolute numbers (3,490–4,476ms across sessions for the same query); ratios within sessions are the evidence.
- Escrow surface remains unmeasured at scale; no fixture generated for it this round.

## 7. Reproducibility

Query texts verbatim from `scripts/performance-smoke.ts:158-165` and `app/api/finance/general-ledger.csv/route.ts:11-21` at the integration checkout. Fixture generation and measurement scripts were temporary and removed. Clone `lpos_latency_journal_20261218` dropped after measurement; RLS disablement was clone-scoped and re-enabled within the probe; source scratch database never mutated.
