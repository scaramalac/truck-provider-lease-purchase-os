# Dana lane evidence — REQ-048 ancillary exact margin repair verification (writer cycle 193)

Date: 2026-12-21 UTC
Lane: dana (independent verification / drift-watch)
Corrective commit verified: `e2bac323` — REQ queue row 48 of 71

## Verdict: CORROBORATED — PASS, with one measurement-precision note

### Machine-verified facts (independent of writer artifact)

| writer claim | Dana machine check | result |
|---|---|---|
| line 24 body: fractional input 1/12 month yields exact annual gross/net 2000 cents | verbatim — `permitRegressionInput(1 / 12, 1)` at :25, `toBe(2000)` exact-integer assertions at :26/27 — genuinely exact, never rounded to whole months | PASS — verbatim fixture |
| portfolio-blended margin equally exact | `:30` blended assertion present verbatim | PASS |
| pass-through exclusion (33), denominator correctness (62), rejection matrix (68) | all verbatim as machine-confirmed REQ-045 cycle | PASS — cross-coherent |
| honest limits: oracle atoms rather than exhaustive property testing; margin-treatment correctness professional surface | correct discrimination — strongest available honesty about verification-method scope | PASS — doctrine-exact |

### Measurement-precision note (not opened)

Writer report says margin "66.6667 exact to 4 places". The test asserts `toBeCloseTo(66.6667, 3)` —
jest precision parameter 3 means tolerance within 0.5×10⁻³ (three-digit precision), while the literal
displays four decimal places. Direction slightly overstating precision; materiality negligible since
the cent-exact gross/net assertions (`toBe` integer equality) are the load-bearing exactness evidence
and those ARE exact-integer. Not opened — consistent with prior precision-note practice.

## Drift-watch state

- REQ queue: 19 thin rows remain.
- Open: REQ-MFAFILE-R1, REQ-NAVCOUNT-R1, P12-015, P12-016, P11-018 misattribution, MM/AP/HG-DOC-R1, P10-EXPLAIN-NULL-R1, P10-EXAMPLES-MATRIX-R1 (8 total).
