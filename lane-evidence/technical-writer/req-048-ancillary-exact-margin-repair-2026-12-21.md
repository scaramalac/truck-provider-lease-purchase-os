# Technical writer lane evidence — REQ-048 ancillary exact margin repair

Date: 2026-12-21
Lane: technical-writer
Cycle: 193 (REQ queue, row 48 of 71)

## Canon read this cycle

post-merge-gate-step5-precision-note and post-merge-gate-ci-first-witness canon — post-merge gate
verification progressing with CI-first witness ordering.

## Repair — REQ-048 ancillary exact contribution/margin excluding pass-throughs

Machine-verified facts — the exact atom inspected verbatim: fractional input 1/12 month yields exact
annual gross/net 2000 cents (never rounded to whole months before annualizing) with margin 66.6667
exact to 4 places, portfolio-blended equally exact (line 24 body). Pass-through exclusion (33),
target-margin denominator correct (62), rejection matrix (68). lib/finance/ancillary.ts exists.
Honest limits exacted: oracle-atom verification rather than exhaustive property testing; margin-
treatment correctness professional surface. Classification unchanged: Implemented but not
independently verified. Remaining REQ queue: 19 thin rows.

## Validation

vitest traceability 27/27; validator 178 requirements green, totals unchanged; 1 insertion/1 deletion diff.
