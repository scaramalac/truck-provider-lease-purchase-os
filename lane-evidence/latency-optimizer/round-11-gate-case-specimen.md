# Round-11 artifact 55 — scan-shape gate-case specimen: making R11-L100 actionable

**Date**: 2026-12-28 · **Lane**: latency-optimizer (precious-durian) · **Class**: evidence packaging (implementation support, non-authoritative)

## Purpose

R11-L100 established that the repo's performance gate (`scripts/performance-smoke.ts`) contains
no org-wide scan case — it measures exactly the shape class where the RLS species does not live,
which is why the unrepaired estate passes warm. This specimen makes the recommendation concrete:
byte-ready QueryCase entries product lanes can paste into the gate's `cases` array, each carrying
measured expectations from the doctrine-compliant scan matrix so the addition is evidence-backed
rather than speculative.

**Authority registration (same discipline as artifact 32)**: specimen is packaging only — gate
modification authority rests with product lanes; this lane does not implement.

## Specimen — drop-in QueryCase entries

```typescript
{
  name: 'scan species probe — settlement lines org scan',
  sql: `select count(*)::int from settlement_lines where organization_id=$1`,
  params: [setup.organizationId]
},
{
  name: 'scan species probe — journal lines org scan',
  sql: `select count(*)::int from journal_lines where organization_id=$1`,
  params: [setup.organizationId]
},
{
  name: 'scan species probe — freight transactions org scan',
  sql: `select count(*)::int from freight_transactions where organization_id=$1`,
  params: [setup.organizationId]
},
```

(Subset acceptable — even one case sees the species; the lines case is the best signal-per-cost
at current estate mass.)

## Measured expectations (doctrine-compliant, in-session interleaved, artifacts 50-54)

| case | unrepaired texture | repaired texture | budget guidance |
|---|---|---|---|
| settlement_lines org scan | **~210ms** estate-scale | ~2.5ms | unrepaired FAILS any budget ≤ 200ms at estate scale — correct behavior |
| journal_lines org scan | ~20ms | ~0.5ms | smaller mass — include for genus breadth |
| freight org scan | **~3,300ms+** | ~25-60ms | the decisive case — unrepaired exceeds the gate's entire 1000ms serial budget by 3x+ |

## Why count(*) and not a realistic query

count-org-scan is the minimal species probe: it isolates per-row RLS evaluation with zero
confounding join/aggregation work, so a red result is attributable to the enforcement texture
unambiguously. Realistic shapes (the dashboard aggregations) carry the species plus genuine work;
the probe shape carries the species alone. Both are legitimate gate content; the probe is the
cheapest unambiguous one.

## Budget-setting guidance

Do not size budgets from current unrepaired measurements — they would bake the species in as
acceptable. Recommended: size from repaired-texture measurements × 10 headroom (e.g. lines scan
budget ~25ms, freight ~600ms at current estate scale), OR set budgets relative to estate scale
since absolute cost scales linearly with rows (R11-L60). The existing gate cases answer
'is the portal fast enough' — the probe cases answer 'is the enforcement texture correct' —
distinct questions, both worth gating.

## Program totals

Fifty-five measurement artifacts + synthesis; one hundred nine bounded findings standing.
All registered recommendations now carry actionable specimens.
