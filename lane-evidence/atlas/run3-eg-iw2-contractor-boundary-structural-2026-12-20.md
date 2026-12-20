# [atlas] EG-IW2 landed — contractor_boundary structural replacement — 2026-12-20

The final keyword artifact in the EG surface is eliminated. Boundary measurement is now DB-enumerated fixture-identity correspondence, never text matching.

## What landed
**Driver (exec-eg-contractor-probes.mjs)**: keyword capture wholesale replaced — captureSurfaceState per portal surface, screenshots post-render-gating. DB-enumerated measurement added: the subject contractor's non-internal document rows counted with the exact portal query shape replication (same joins, same exclusions, same workflow resolution), emitted with measurementBasis self-describing. Zero keyword residue.

**Emission (transformEgAll)**: new assertion `contractor_boundary_structural` — regex backreference requires portalRows == dbRows exact correspondence. Fail-closed null when join uncaptured.

## Honest evidentiary labels (in-code, carried to record)
Count equality is necessary-but-not-sufficient boundary evidence: proves the portal renders exactly the contractor's own workflow documents in aggregate; does NOT per-row prove identity correspondence — row-level structural identity would require product-surface markers (pin-tree mutation), deliberately deferred and documented. If mirror execution reveals multi-table pages inflating dataRowCount beyond the documents table, the measurement false-fails honestly (never false-passes) — correction path is per-table structural scoping, flagged for mirror verification attention.

## SCHEMA NOTE for v4 (loud)
New key `contractor_boundary_structural` in EG assertion sets. The old `contractor_boundary` never returns.

## Verification (real transformer, end-to-end)
- self-test 12/12 pass
- correspondence positive: portalRows=11;dbRows=11 PASS
- correspondence negative: portalRows=9;dbRows=11 FAIL — divergence detected exactly
- both drivers syntax-verified; browser/DB execution belongs to mirror verification per doctrine
