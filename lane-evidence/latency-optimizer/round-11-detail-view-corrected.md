# Round-11 artifact 68 — detail view CORRECTED: 1.43-1.48x and the EXISTS-structure mechanism

**Date**: 2026-12-28 · **Lane**: latency-optimizer (precious-durian) · **Class**: correction (supersedes artifact 62's portal-spectrum row)

## What this corrects

Artifact 62 measured the contractor detail view at ~1.1x (noise-level) — but it ran under the
artifact-66 wrong-key erratum. Correct-key re-measurement (rows actually visible: 39 lines,
verified) revises the number **upward** and reveals a mechanism the wrong-key run was blind to.

## Results — correct keys, in-session interleaved, n=25/phase, pair swap

```
B1 med=20.06ms  H1 med=14.07ms   pair1 = 1.43x
B2 med=20.61ms  H2 med=13.90ms   pair2 = 1.48x
visible rows = 39   restore = canonical
```

## Findings

**R11-L148 — wrong-key measurements can be blind to execution paths, not just visibility**:
with NULL org context, `organization_id = NULL` filters rows out *before* the expensive
EXISTS-per-line subquery executes — the wrong-key run measured a cheap early-exit path, not
the real query. This is a sharper lesson than artifact 66 registered: for scan shapes the
erratum was cosmetic (rows examined unchanged), but for **shapes whose cost lives behind a
visibility gate** it was distorting. Canon rule addition: any measurement of a shape with
conditional per-row work (EXISTS, joins) requires verified row visibility — artifact 66's
caveat (c) upgraded from annotation to doctrine.

**R11-L149 — the detail view's true cost structure**: 20ms for a 39-line statement is
substantial — and the mechanism is structural: the lines policy's EXISTS clause executes
**once per line**, each execution probing the statements table through its own RLS-evaluated
access. The species is not just per-row on the outer query — it is per-row-per-EXISTS, a
multiplicative structure the scan-only anatomy missed. Cost scales with lines-per-statement.

**R11-L150 — why repair leverage is bounded at ~1.45x here**: the EXISTS itself is
row-dependent (references settlement_lines row values) and cannot be hoisted — only the probe
evaluations inside the chain compress. The residual per-EXISTS execution cost dominates.
Honest refinement of the leverage spectrum: the detail-view row corrects from ~1.1x to
**~1.45x**, and the spectrum's ordering claim is unchanged (aggregations still dominate),
but the mechanism story is richer: leverage depends not only on rows examined but on how
much of the per-row cost is hoisting-eligible probe evaluation vs structural EXISTS work.

**R11-L151 — corrected portal spectrum**:

| portal shape | leverage | binding constraint |
|---|---|---|
| detail view | **~1.45x** (corrected) | EXISTS-per-line structure floor |
| paginated LIMIT-50 | ~1.2-1.5x | rows-examined floor |
| full-history aggregation | 73-90x | rows-examined law |
| org scans | 34-136x | rows-examined law |

## Program totals

Sixty-eight measurement artifacts + synthesis; one hundred forty bounded findings standing.
Fifth self-correction — and the first one that moved a leverage number materially. The
correction strengthens the repair case modestly (detail views benefit more than believed)
while refining the mechanism model (EXISTS-structure floor newly registered).
