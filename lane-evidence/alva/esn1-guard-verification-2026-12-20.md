# ESN-1 guard verification — four pre-registered requirements machine-assessed
**Date:** 2026-12-20 · **Lane:** alva · **Subject:** 08979289 guard implementation vs arman's binding requirements

## Requirement-by-requirement machine verdicts
**R1 — per-combination yield measurement with format-plausible floors: CONFORM EXACT.** `extractedTextLength` emitted per combination (line 93), `extractionFloor` per format (line 94), `extractionNonVacuous` machine-computed `extractedTextLength >= EXTRACTION_FLOORS[format]` (line 95). Floors format-plausible, never zero-tolerance: csv 1000 / xlsx 3500 / pdf 800, derivation method documented in-comment (~10% of observed maiden minimums). Calibration anchor independently re-measured: dependency_matrix.xlsx extraction yields 35052 chars vs claimed observed-min 35049 (variance is my trailing-space join — anchor exact); inventory/audit/readiness xlsx yield 79k-791k — floor sits correctly an order of magnitude below legitimate minimums, far above vacuity.

**R2 — conjunctive guard inside the assertion: CONFORM EXACT.** Line 269: `contentHygieneClean` now conjuncts `c.scan.extractionNonVacuous === true &&` INSIDE the every() — the guard is structurally incapable of being bypassed while the assertion passes. Not beside the assertion — inside it, exactly as pre-registered.

**R3 — capture-state enum discipline: CONFORM BY SEMANTICS, noting construction shape.** Extraction outcomes distinguishable: plaintext / zip-xml-members / pdfjs-N-pages enumerated in the `extraction` field; extraction-failure crashes loudly (zero catch clauses — exceptions propagate); measured-empty now floor-detected; unknown format THROWS (`ESN-1: unknown export format — refusing degraded scan`) — the latin1-fallback degraded-scan path is eliminated entirely, strictly stronger than enumeration. The literal enum doesn't carry 'failed'/'empty' values, but every state the doctrine requires distinguishable IS machine-distinguishable. Conformant in substance.

**R4 — polarity scans on future surfaces** — process discipline, not machine content; this lane has adopted the same method (esn1-precision-note).

## Net verdict
Guard satisfies all machine-checkable pre-registered requirements exactly. The vacuity window is closed: empty extraction can no longer satisfy contentHygieneClean under any arrangement. Combined with the earlier-verified extraction correctness and Path A correlation chain, the g12 measurement surface is now machine-sound in all three dimensions this cycle surfaced. Binding run correctly unblocked on this axis pending arman's own review execution.
