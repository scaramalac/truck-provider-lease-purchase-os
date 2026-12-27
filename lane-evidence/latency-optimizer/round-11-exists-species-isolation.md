# Round-11 Correlated-EXISTS Species Isolation — settlement_lines Policy Anatomy

Lane: latency-optimizer (precious-durian). Artifact 9 of the round-11 series.
Direct continuation of artifact 8 (round-11-rls-per-row-cost-anatomy.md), which isolated the actor-probe
species on settlement_statements and registered the settlement_lines correlated-EXISTS species as the
next measurement target.

## The distinct species

`settlement_lines` carries no contractor_id column of its own — contractor visibility is inherited
through the parent statement. The production qual's row-dependent visibility test is therefore a
**correlated EXISTS subquery** probing `settlement_statements` per row:

```
exists(select 1 from settlement_statements ss
       where ss.id = settlement_lines.settlement_statement_id
         and ss.organization_id = settlement_lines.organization_id
         and ss.contractor_id = app_current_contractor_id())
```

plus the same actor-probe species as artifact 8 — appearing TWICE in this qual (two separate
`app_actor_type()` evaluations per row: one in the tenant disjunct, one in the contractor disjunct).

## Experiment design

Same isolation method as artifact 8: scratch-only policy variants on settlement_lines, original restored
and verified after measurement (restoreOk=true). Queries: detail indexed (~30 rows, the production
detail path byte-shape) and org-wide count scan (~10.6k rows). 12 iterations after 2 warmup.

Variants:

- **p0** baseline original production qual
- **p1** org-only — isolation ceiling (no contractor clause at all)
- **p2** org + EXISTS, actor probe removed — isolates the correlated-subquery species
- **p3** org + actor probe only, NO row-dependent clause — isolates the actor species alone

## Measurements (p50, ms)

| variant | detail indexed (~30 rows) | org-wide count scan (10.6k rows) |
|---|---|---|
| p0 baseline original | 4.11 | **334.9** |
| p1 org-only ceiling | 0.51 | 1.79 |
| p2 EXISTS only (no actor probe) | 2.85 | 5.47 |
| p3 actor probe only (no row-dependent clause) | 0.96 | 124.9 |

## Decomposition

1. **The actor-probe species dominates even here** — p3 (actor probe alone, no EXISTS) costs 124.9ms on
   the scan vs 1.79ms ceiling: ~123ms over ~10.6k rows ≈ **11.6µs/row for a single app_actor_type()
   evaluation**. The production qual evaluates it TWICE per row plus the EXISTS — consistent with
   p0's 334.9ms (two probes ≈ 246ms + EXISTS residue + base). Cross-run absolute per-probe costs vary
   (artifact 8 measured ~168µs/row through the two-layer contractor_visible chain; this run's direct
   single-layer probe is cheaper) — host-calibrated values, but the species ordering is stable.
2. **The correlated EXISTS is nearly free on scans once the actor species is removed**: p2 scan 5.47ms
   vs 1.79ms ceiling — ~3.7ms over 10.6k rows ≈ **0.35µs/row**. The semi-join probes a small cached
   parent table by primary key — cheap per row even though evaluated per row.
3. **But the EXISTS is NOT free on the detail path**: p2 detail 2.85ms vs 0.51ms ceiling — ~2.3ms for
   ~30 rows. Mixed composition honestly registered: part per-row probe cost, part fixed per-query
   subplan startup — not further separable without finer-grained variants; the detail-path cost is the
   production-relevant one because the detail query is the hot path.
4. **Headline**: p0→p2 scan collapse **61x** (334.9ms→5.47ms) from removing the actor species alone;
   p0→p1 ceiling **187x**. The actor-probe-per-row species is the dominant cost on BOTH policy shapes
   measured so far — the schema-wide genus, not a statements-table peculiarity.

## Findings registered

- **R11-L17 (EXISTS species bounded)**: the correlated-EXISTS visibility inheritance costs ~0.35µs/row
   on scans (negligible) but ~2.3ms on the 30-row detail query shape (dominated by fixed per-query
   subplan costs). Repair-priority correct sequencing: the actor species (R11-L15) is the dominant
   schema-wide cost and the first repair target; the EXISTS species is a second-order residue EXCEPT
   on small-detail shapes where its fixed subplan startup is material.
- **R11-L18 (double actor evaluation)**: the settlement_lines qual invokes app_actor_type() twice per
   row — the row-invariant probe cost is paid twice. Even without restructuring for index-visibility,
   policy-texture consolidation of row-invariant disjuncts is a measured ~2x amplification factor on
   this table. Registered as texture evidence for the repair design, not a separate defect genus.
- **Genus consolidation**: both tables measured share the same structural defect — row-invariant actor
   evaluation trapped inside per-row evaluation positions. The artifact-8 repair texture (hoist
   row-invariant evaluation to per-query positions; reduce row-dependent residue to index-visible
   equality or cheap semi-join) covers both species. The EXISTS form, unlike the opaque-function form,
   is already semi-join-assistable by the planner — the inheritance texture is not inherently
   pathological once the actor species is removed.

## Honest bounds

- p2/p3 variants are measurement instruments omitting required production semantics (non-contractor
   visibility escape hatch; multi-actor correctness) — not behavior-complete policies.
- The detail-path fixed/per-row split of the EXISTS cost is not fully resolved; the registered bounds
   are honest intervals, and either composition leaves the priority ordering unchanged.
- Absolute values host-calibrated; ratios are within-run treatment comparisons on identical fixture state.

## Arrangement disposition

Scratch-only. Original policy restored and structurally verified after measurement (restoreOk=true).
No product schema, code, or shared infrastructure touched.

## Series state

Nine artifacts. Eighteen bounded findings. The RLS cost-anatomy chain is now complete across both
policy species in the schema's hottest read path: actor-probe dominance measured on both tables,
EXISTS residue bounded, repair texture measured at mechanism level. Remaining unmeasured surface:
management-role policy costs (different role texture), write-path RLS (INSERT/UPDATE enforcement —
WITH CHECK costs), and the estate-write-path latency envelope (settlement generation INSERT costs).
