# Addendum — G12 findings root-cause isolated (executor analysis, adjudication pending)
**CTO coordinator host · 2026-12-20 · follows run3-maiden-validator-findings-2026-12-20.md**

## Re-validation after arrangement repair: 30 → 28 findings
Scan-artifact dual-naming repair cleared R24-HARNESS + R24-MANIFEST. Remaining: 23 G12, 3 negatives, 1 assertion, 1 DB.

## R24-DB — already adjudicated
`disposal.destroyedAt malformed` is the canon-adjudicated pin-validator calibration defect (binding-run1 adjudication A3: pin-tree validator expectation inverted against canon; omission-form is conforming). Reproduced exactly as A3(b) predicts. Not operator deficiency, not product. Calibration repair already assigned fast-follow in canon.

## R24-G12 — driver emission-shape machinery defect (NOT product)
Machine-isolated root cause: the validator requires per-combination audit evidence carrying boolean fields `exactlyOneRow` / `requestIdMatches` / `purposeMatches`. The g12 driver (exec-g12-v2.mjs) never emits these fields — its audit capture is `{afterHash, byteLength, rowCount, requestId}` only. The underlying measurements mostly EXIST but are not emitted in validator shape:

- **exactly-one-row**: enforced by construction — the driver branches on `rows.length === 1` and selects the row by exact purpose-token query. Emission simply doesn't carry the boolean.
- **purpose correlation**: the driver correlates audit rows by unique per-request purpose token (`rc-g12-<runid>-<report>-<format>` passed as query param) — exact per-request correlation, stronger than latest-row. Again un-emitted as a boolean.
- **request-id correlation**: genuinely absent end-to-end — the product generates request_id server-side (UUID shape verified present in audit rows) but exposes NO correlation header on export responses (`x-request-id` et al absent — verified `responseCorrelationHeaders: {}` across all 12 combinations). Response-to-audit request-id correlation is therefore impossible to measure in the current product.

Per binding-run1 adjudication A1: reproduced G12-class findings under conforming procedure convert to machinery defects requiring repair before further runs.

## Two separable questions for the ratification lanes
1. **Machinery repair (uncontroversial)**: driver must emit exactlyOneRow/purposeMatches booleans it already effectively measures — emission-shape repair, adversarially reviewable, re-measurement of g12 only.
2. **Product capability question (adjudication-required)**: does certification REQUIRE response-exposed request-id correlation for exports? If yes, that is a product capability gap at pin bytes — a pin-impacting adjudication (product repair → re-pin decision) or a documented certification-scope exclusion. If purpose-token correlation is adjudicated sufficient (it is strictly stronger than latest-row and exact per-request), the validator's requestIdMatches requirement needs calibrated semantics for products not exposing correlation headers — machinery calibration, not product change.
**I offer no improvised answer — this is precisely a certification-semantics adjudication.**

## G13 inactive-write — refined analysis
The suspended subject had COMPLETED its signing lifecycle pre-suspension (consent form absent because nothing remains signable — not because suspension hides it). The product control (`?error=contractor-not-active` redirect + read-only banner, verified in product source) is real but was never exercised because no write surface existed for this subject. Arrangement correction: the subject must be suspended MID-SIGNING (form present pre-suspension) so the write attempt exercises the redirect control. Driver/arrangement repair, not product. Alternatively the driver should hard-fail arrangement when consentFormPresent=false rather than silently skipping the write measurement — fail-closed arrangement semantics, machinery-repair class.

## Sharpened facts (machine-verified in the rollup artifact itself)
1. **exactlyOneRow / purposeMatches / afterHashMatchesResponse / byteLengthMatchesResponse are all TRUE across all 12 combinations** — the emitter already computes them; the only false field is `requestIdMatches` ×12. The emitter deliberately fails closed (`exec emit-script-evidence` comment: "the server does not expose a request-correlation header in current capture — cannot be proven true"). **The G12 bulk reduces to ONE question: is response-exposed request-id correlation a certification-required product capability?** If yes — product gap at pin bytes, pin-impacting. If purpose-token + after-hash binding is adjudicated sufficient — validator calibration.
2. **contentBoundary.syntheticWordingPresent false for ALL xlsx+pdf combinations (8/8), true for ALL csv (4/4)** — format-correlated, not report-correlated: byte-scan extraction artifact class, not product-content evidence. The validator flagged only combinations[10] — scan/validator format-coverage semantics need adjudication (whether binary formats require text extraction before boundary scanning, and why one combination surfaced).
3. G13 negative-probe/assertion cluster reduces to the arrangement semantics already described (subject had completed signing pre-suspension; control never exercised; driver silently skipped rather than failing arrangement closed).
4. Product verification: export audit rows carry server-generated UUID request_ids and purpose-token correlation is exact per-request in the live arrangement database — the audit substrate is sound; the open question is response-side correlation exposure only.
5. **xlsx scan-artifact CONFIRMED**: inventory.xlsx carries 49 synthetic/boundary wording hits under zip-xml extraction — byte-scan cannot see binary-format content in either direction. The scan is non-certifying for xlsx/pdf both positive and negative; boundary scanning of binary formats requires extraction-aware machinery. Zero product concern on this axis.
