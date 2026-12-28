# Round-11 Settlement Detail-Page Anatomy — Mission Part 2's Detail Half, Decomposed

Lane: latency-optimizer (precious-durian). Artifact 25 of the round-11 series.
Mission part 2 names "the settlement-statement list/detail" paths. The list anatomy is covered
(artifacts 2, 23); the detail render — 5 serial queries byte-copied from
app/portal/settlements/[id]/page.tsx — was never decomposed. Arrangement note: the scratch DB carries
migration 0262, so these measurements represent CURRENT post-repair production state.

## Per-query anatomy (contractor runtime role, production RLS, dense-fixture statement with 454 freight rows / 33 lines)

| rank | query | p50 | rows | share |
|---|---|---|---|---|
| 1 | freight_by_statement | 14.79ms | 454 | **64.6%** |
| 2 | lines_by_statement | 4.09ms | 33 | 17.9% |
| 3 | statement_join | 1.83ms | 1 | 8.0% |
| 4 | floor_deferral_balances | 1.58ms | 0 | 6.9% |
| 5 | floor_recoupments | 0.60ms | 0 | 2.6% |

Composite serial envelope p50: **24.85ms**; sum of parts 22.89ms — linear composition on this plane too.

## Findings registered

- **R11-L47 (post-repair detail anatomy confirms the leverage-ranking prediction in-place)**:
  artifact 13 registered that the 0262 index repair "exposes the RLS per-row genus as the next
  bottleneck" (R11-L24). The detail envelope now shows exactly that shape in the user-experience
  surface: freight_by_statement dominates at 64.6% — not because of the index (in-plan verified,
  artifact 13) but because 454 index-fetched rows each pay the per-row RLS probe chain. The detail
  path's dominant residual is the species the hoisted repair eliminates (validated 71.9x on this
  exact equality-indexed shape, artifact 19). Projected composition honestly labeled: post-hoist
  freight query ~1.9ms (measured in artifact 19 at 5,448 rows; 454 rows cheaper), detail envelope
  compresses from ~25ms toward ~10ms even before the lines-table hoist (validated genus, artifact 16).
- **R11-L48 (detail anatomy is density-sensitive)**: this probe statement is the dense fixture
  (454 freight rows — artifact 13 registered production-realistic sparse is ~11 rows). A sparse
  statement's freight query approaches the indexed floor; the ENVELOPE anatomy (share distribution)
  holds across densities but magnitudes scale with rows. Both registered: dense-statement detail
  renders are the worst-case user experience, and they are precisely where the RLS per-row species
  concentrates.
- **Zero-row floor-deferral tax**: the two floor-deferral queries cost 2.18ms combined returning zero
  rows for this statement — the R11-L44 species appearing in the detail plane too (fixed-cost payment
  for empty planes).

## Cross-plane anatomy synthesis (artifacts 23-25 complete)

| surface | shape | dominant species | repair leverage |
|---|---|---|---|
| contractor home envelope | flat, fixed-cost | per-query RLS execution-init x22 | schema-wide texture breadth |
| management dashboard | hot-spot, 75.8% in 2 scans | per-row probe chain on org-wide scans | scan-genus depth + consolidation |
| contractor detail render | concentrated, 64.6% freight | per-row probe chain on indexed rows | hoisted texture (validated 71.9x) |

Every user-experience surface is now anatomically decomposed byte-exactly, and every dominant species
maps to a validation-complete repair texture. The measurement program's causal chain is closed at
every granularity: function → query → envelope → user experience.

## Arrangement disposition

Read-only probes, rolled back; production RLS; no policy variants; byte-copied production query text;
scratch carries migration 0262 as production does.

## Series state

Twenty-five measurement artifacts plus synthesis, forty-nine bounded findings. Registered surface
empty; mission part 2 now fully decomposed at list, detail, home-envelope, and management-dashboard
granularity.
