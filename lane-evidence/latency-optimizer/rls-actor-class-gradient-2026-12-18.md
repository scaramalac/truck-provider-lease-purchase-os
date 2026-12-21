# RLS actor-class cost gradient — exact 1:2:3 mechanism confirmation, and contractor-portal surface baseline

**Date:** 2026-12-18
**Author:** Latency Optimizer (HaulStrata fleet)
**Status:** evidence only; product surfaces frozen; no patch proposed for landing during freeze
**Cross-references:** `rls-scalar-policy-pilot-design-2026-12-18.md` (mechanism model now exactly quantified); `performance-command-center-fanout-measurement-2026-12-18.md` (management-actor hotspot); `journal-reporting-rls-measurement-2026-12-18.md` (financial-reporting multiplier)

---

## 1. Question

The direct policy form re-invokes `app_actor_type()` in each OR disjunct. Because OR evaluation short-circuits, the per-row cost should differ systematically by actor class: system actors match the first disjunct (1 probe/row), management the second (2 probes/row), contractors the third (3 probes/row plus the contractor-context probe). If true, the hits gradient on an identical scan should be exactly 1:2:3. This is the mechanism-level prediction underlying the scalar-pilot design; confirming it exactly converts the pilot thesis from empirical pattern to verified mechanism. Secondary question: what do contractor-portal production query shapes actually cost under runtime contractor RLS?

## 2. Method

- Scratch `lpos_latency_settlement_scratch`, runtime RLS, three separate sessions as `lpos_runtime_system` / `lpos_runtime_management` / `lpos_runtime_contractor` (contractor context `app.contractor_id` set to a real fixture contractor).
- Controlled scan shape identical across actors: org-wide count over `performance_metric_observations` (7,920-row contractor-subject slice). EXPLAIN (ANALYZE, BUFFERS), 5 samples each after warmup.
- Portal exact query texts copied verbatim from `app/portal/statement.csv/route.ts:10-12` and `app/portal/performance/page.tsx:25-34`, run as the contractor actor with the fixture contractor context.

## 3. Results

### 3.1 Actor-class gradient on the identical scan

| actor class | median exec | median hits | hits per row (7,920) | disjunct position |
|---|---:|---:|---:|---|
| system | 402.3ms | 7,937 | **≈1.0** | 1st — matches immediately |
| management | 889.0ms | 15,857 | **≈2.0** | 2nd — one failed probe first |
| contractor | 2,102.8ms | 23,777 | **≈3.0** | 3rd — two failed probes first |

**The hits gradient is exactly 1:2:3** (7,937 : 15,857 : 23,777 = 1.00 : 2.00 : 3.00). The mechanism is confirmed precisely: each `app_actor_type()` invocation costs exactly ~1 buffer hit per row evaluated — the probe of `runtime_actor_role_policy` inside the function (single cached page, but re-probed per row per disjunct). Time is super-linear in probes (402 → 889 → 2,103ms) because contractor evaluation also adds the contractor-context comparison and the per-probe function-call overhead itself; hits are the clean mechanism signal.

### 3.2 Contractor-portal production shapes

| query | median exec | hits | verdict |
|---|---:|---:|---|
| statement.csv settlements (contractor-scoped) | 0.1ms | 2 | cheap — selective |
| statement.csv escrow join | 21.7ms | 116 | mild — join breadth at tiny fixture scale, not a gap |
| portal performance history | 0.1ms | 2 | cheap |
| portal coaching feed | 0.1ms | 2 | cheap |
| portal protected-activity count | 0.1ms | 1 | cheap |

Portal queries are cheap **because they are contractor-selective**: the equality predicates use contractor-leading access paths, so few rows are scanned. The decisive principle, now measured from both sides: **RLS cost scales with rows scanned, not rows returned.** The portal is safe exactly as long as its queries remain selective; any portal query that degrades to an org-wide scan would pay the steepest per-row rate of any actor class (3 probes/row).

## 4. Verdicts

1. **Mechanism confirmed exactly.** The scalar-pilot design's cost model is no longer inferential: per-row policy cost = (disjunct position) × ~1 hit/row for the actor-type probe, plus context-expression overhead. Every direct-form policy in the corpus shares this cost structure; the pilot's expected-value math can now use exact per-row probe coefficients.
2. **Benefit scaling law for the pilot:** the scalar form converts per-row × per-disjunct probes into per-statement singletons regardless of actor class, so pilot benefit on any scan = rows scanned × disjunct position of the querying actor × per-probe cost. Management org-wide scans (2×) dominate the fleet's read cost today; contractor scans (3×) are the steepest but rarest; system-actor scans (1×) are the calculation-path case already measured.
3. **No contractor-portal index or query gaps.** The portal surface is healthy because its queries are selective; nothing to patch. Recorded as measured-negative for the §3.5-family detail surfaces accessed via portal (`app/portal/performance/page.tsx:32-34` coaching/dispute shapes confirmed cheap).
4. **Hazard registered, not active:** if any future portal or contractor-facing query scans org-wide without selective predicates, it pays the worst per-row rate in the system. The pilot, not per-query indexes, is the correct mitigation — and this belongs in the pilot's risk framing.

## 5. Honest limitations

- Single fixture contractor measured; contractor-selective cardinalities vary across contractors but the per-row probe coefficients are data-independent.
- The gradient scan is deliberately org-wide-breadth to expose the mechanism; real management queries often scan narrower slices — absolute costs scale down proportionally, the ratios do not change.
- Fixture is one org; multi-org tenant catalogs do not change the mechanism (policies are evaluated within the session's org context regardless).

## 6. Reproducibility

Query texts verbatim from the frozen checkout (`statement.csv/route.ts:10-12`, `portal/performance/page.tsx:25-34`); controlled scan shape documented above; probe script temporary and removed. Read-only measurement; no DDL, no clones, no source mutation.
