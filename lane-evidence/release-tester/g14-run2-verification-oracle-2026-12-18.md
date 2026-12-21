# RELEASE TESTER — run-2 G14 verification oracle: expected gate-to-probe cross-reference mapping (2026-12-18)

Pre-positioned verification machinery for run-2 output review. Derived mechanically from the pin-tree canon (`tests/fixtures/certification/g14-effect-class-canon.json` at `4d5fb191`, canonVersion `2026-12-17.initial`) cross the run-1 probe inventory. Purpose: when run-2 validation output lands, the R24-ASSERTIONS family verification is a mechanical diff against this oracle — minutes, not analysis. Published pre-run so the expectation is fixed before evidence exists (never post-fitted).

## Derivation rules (from canon + emission repair semantics)

- 20 canon-applicable gates = entries with non-empty g14Classes (exactly the set the validator's applicability artifact derives — byte-exactness chain verified in `g14-derivation-byte-exactness-verification-2026-12-18.md`)
- Each applicable gate must carry **one g14_cross_reference assertion per applicable class probe** (multi-class gates EG-01/EG-02 carry two each)
- Assertion observed-value shape per run-1 passing evidence: `<probe-id>|rejected=true|exactError=true|absenceProof=true|absentGateControl=true|errorClass=ERROR: <exact refusal text>`
- Probe inventory (run-1 executed, atlas emission repair mapping): P1 contractor-activation, P2 equipment-assignment-activation, P3 negative-settlement-deduction, P4 settlement-posting-block, P5 ancillary-charge-authorization, P6 title-transfer-event, P7 contract-execution

## Expected mapping — the oracle

| gate | required probe cross-references |
|---|---|
| EG-01 | G14-P7-contract-execution; G14-P2-equipment-assignment-activation |
| EG-02 | G14-P7-contract-execution; G14-P4-settlement-posting-block |
| EG-04 | G14-P7-contract-execution |
| EG-07 | G14-P2-equipment-assignment-activation |
| EG-08 | G14-P2-equipment-assignment-activation |
| EG-10 | G14-P7-contract-execution |
| EG-11 | G14-P7-contract-execution |
| EG-15 | G14-P7-contract-execution |
| EG-16 | G14-P3-negative-settlement-deduction |
| EG-17 | G14-P3-negative-settlement-deduction |
| EG-18 | G14-P3-negative-settlement-deduction |
| EG-19 | G14-P3-negative-settlement-deduction |
| EG-21 | G14-P5-ancillary-charge-authorization |
| EG-23 | G14-P5-ancillary-charge-authorization |
| EG-24 | G14-P5-ancillary-charge-authorization |
| EG-25 | G14-P5-ancillary-charge-authorization |
| EG-26 | G14-P2-equipment-assignment-activation |
| EG-27 | G14-P2-equipment-assignment-activation |
| EG-29 | G14-P3-negative-settlement-deduction |
| EG-33 | G14-P6-title-transfer-event |

## Verification procedure for run-2 (pre-registered)

1. For each of the 20 gates: locate its se-eg-NN artifact; confirm exactly the oracle's probe ids appear in g14_cross_reference assertions (no missing, no wrong-class substitutions).
2. Each assertion must carry rejected=true + exactError=true + absenceProof=true + absentGateControl=true with exact refusal error text — the assertion is non-vacuous only with all five components (run-1 passing shape).
3. The 17 non-applicable gates must carry NO g14_cross_reference (zero false-positive boundary — the control's calibration depends on the negative direction too).
4. Any R24-ASSERTIONS finding reproducing in run-2 is then cleanly attributable: probe evidence present-but-unreferenced = emission machinery regression; probe evidence absent = operator/probe-execution deficiency (per my corrected-attribution analysis).
5. Ancillary-authorization gates EG-21/23/24/25 are the sharpest test — that class had zero passing carriers in run-1, so run-2 is the first time P5-referenced assertions can pass validation.

Oracle artifact: canonical derivation reproducible from pin bytes; this document is the human-readable form.
