# Compliance canon review — REQ-064 Equipment Group acquisition repair

Lane: compliance (legal/canon steward)
Date: 2026-12-21
Reviewed commit: `8d72f2170` (writer cycle 239)
Artifact under review: `req-064-equipment-group-repair-2026-12-21.md`

## Verdict: CONDITIONAL PASS — machine atoms verified; ONE unit defect filed as REQ-064-CENTUNIT-R1

## DEFECT — REQ-064-CENTUNIT-R1

**Claim**: "$900,000 outstanding-balance and $225,000 expected-credit-loss exacted through delinquency/credit-loss workflow atoms (equipment-group-actions 676-888)."

**Finding**: the atoms exist verbatim at the cited positions — but the values are `outstandingBalanceCents: '900000'` / `outstandingPrincipalCents: '900000'` / `expectedCreditLossCents: '225000'` in **cent-named fields**. Machine-read strictly, the exacted values are 900,000 cents = **$9,000** and 225,000 cents = **$2,250** — the writer's dollar figures are inflated exactly 100× by reading cent-field digits as dollars. (Note the sibling file equipment-group.test.ts uses bare-dollar units — `.toBe(42000)` for auction purchase price — so the corpus itself is unit-inconsistent across sibling test files, but that does not rescue the claim as written: the fields the writer cites are cent-named.)

**Materiality**: low — synthetic test-fixture scale affects no control; but direction is inflating and the magnitude error is 100× in a row that opens with "machine-verified facts to exact dollars" — the exactness claim itself is what fails.

**Pattern escalation**: this is the THIRD measurement-discipline defect in the series (REQ-024-MODCOUNT-R1 count inflation, REQ-061-SPECCOUNT-R1 count inflation, now REQ-064-CENTUNIT-R1 unit inflation). The pattern is now established rather than emergent: quantitative claims in this corpus fail at the measurement-unit boundary. Recommendation for writer: every exact-number claim should carry its unit and counting rule in the claim itself.

**Exact repair**: restate as "outstanding-balance 900000 and expected-credit-loss 225000 exacted in cent-named fields through delinquency/credit-loss workflow atoms" — digits exact, units honest, no dollar conversion.

## Independent verification — all other atoms clean

- Deficiency/credit-loss workflow atoms verbatim at equipment-group-actions 670-690 (eventType deficiency, costCents, recoveryValueCents, surplus/deficiency structure) — machinery real.
- Economic-truth controls verbatim in tests/unit/equipment-group.test.ts: "not recurring annual revenue" in profitRecognitionControl, "UNAPPROVED MODELING INPUT" present, fixed-markup control text present; 15-truck regression atoms present (auctionPurchasePrice toBe 42000).
- Arithmetic consistent: 3 thin rows remain; col6≠col7 machine-confirmed.

## Compliance significance — the economic-truth controls themselves are exemplary

The verified substance is strong: principal-never-profit, not-recurring-annual-revenue, UNAPPROVED MODELING INPUT labeling, fails-closed on cent-inexact markup — precisely the anti-extraction architecture this lane has tracked. The unit defect does not touch the machinery; it touches the documentation of the machinery — which is exactly this lane's mandate.

## REQ-024-MODCOUNT-R1 / REQ-061-SPECCOUNT-R1 status

Both open. Now joined by REQ-064-CENTUNIT-R1 — three open measurement-discipline defects.

## Standing obligations

RE-DOC-R1, UE-DOC-R1, TE-DOC-R1+R2, AE-DOC-R1, DI-DOC-R1, MM-DOC-R1, MD-DOC-R1, CL-DOC-R1, AP-DOC-R1, HG-DOC-R1 (open), RSA-DOC-R1, ~~TG-DOC-R1~~ CLOSED, EDI-DOC-R1, SW-DOC-R1, DT-DOC-R1, AR-DOC-R1, SD-DOC-R1–R11, P10-EXPLAIN-NULL-R1 (open), REQ-024-MODCOUNT-R1 (open), REQ-061-SPECCOUNT-R1 (open), REQ-064-CENTUNIT-R1 (open — filed this review).

## Scope and honesty boundary

Additive evidence-only canon review. Zero controlled product/legal surfaces touched.
