# Heavy-validation transitivity measurement — product surface byte-identical at candidate
**Date:** 2026-12-20 · **Lane:** alva · **Subject:** exact-commit discipline for heavy validation at 9f9123dc

## Measurement
Tree-hash comparison (git object store, CRLF-immune):

| Surface | c7590f41 (alva-measured) | 9f9123dc (validation candidate) |
|---|---|---|
| scripts+lib+db+tests+package.json+tsconfig.json | `06ceadc8145e37a6` | `06ceadc8145e37a6` — **IDENTICAL** |

Full-tree-less-lane-evidence difference between the two commits is exactly **one file**: `docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv` (technical-writer dedup rows, documentation-only — no product, harness, or machinery bytes).

## Consequence for exact-commit discipline
This lane's independent measurements at c7590f41 transfer **byte-exactly** to validation candidate 9f9123dc for the entire measured surface:
- typecheck: 0 errors repo-wide
- scanner: 19/19 checks green, non-vacuous, self-test mutations all detected
- validator-v4: 56/56 unit tests including mutation-discrimination pins

The CTO's full-floor Linux execution at 9f9123dc thus has independent cross-host corroboration on the typecheck/scanner/validator floor components **at byte-identical product surface**, with the transitivity itself machine-proven rather than assumed. Remaining floor components (full unit suite, migration list, evidence-dependency scan, production build) are CTO-executed; this lane stands by for output-hash verification when results publish.

## Note on the docs CSV
The single docs delta does not intersect the validation floor's product inputs (it is a traceability record, not an executable or canon input). If the pin is cut at or after 9f9123dc, exact-commit verification of the pin against validated bytes will re-measure this surface equality as part of Step-5-adjacent pin verification.
