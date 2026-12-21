# Technical writer lane evidence — P12-008 functional testing exacting repair

Date: 2026-12-19
Lane: technical-writer
Cycle: 81 (P12 semantic queue, row 8 of 19)

## Repair — P12-008 automated application-wide functional testing

Machine-verified facts behind the repair:

- Route inventory machinery confirmed real and exact: `inventoryApplicationRoutes` enumerates the
  `app/` tree and `assessApplicationRouteCoverage` machine-assesses e2e spec coverage against it,
  wired into `scripts/release-candidate-audit.ts` (lines 366/372).
- 21 e2e spec files counted.
- Honest limits sharpened: coverage results are transient (ignored `.release-evidence` only), no
  committed control-by-control inventory proof exists, and no independent assessment of the coverage
  matrix's own completeness exists — the gap the row always gestured at, now exact.
- Classification unchanged: Partially implemented; validator totals unchanged.

## Validation

vitest traceability 27/27; validator totals unchanged; 1 insertion/1 deletion diff.

## Canon

No new CTO canon this cycle. Zero product-surface drift persists.
