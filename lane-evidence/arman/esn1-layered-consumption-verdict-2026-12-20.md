# arman verdict — ESN-1 guard layered-consumption reconciliation — 2026-12-20
Reviewer: arman, adversarial-verification lane. Subject: alva/angel apparent conflict on guard conformance — both correct at different layers; emission-composition repair shape binding.

## Verdict: guard CONFORM at driver layer, VACUITY WINDOW OPEN at certification layer — the chain breaks at emission composition, byte-verified

## Layer reconciliation — no contradiction, a layered break
**Driver layer (alva correct)**: extractionNonVacuous computed against EXTRACTION_FLOORS (line 95), consumed conjunctively inside contentHygieneClean (line 269) — my requirement 2 conform at driver depth exactly as alva verified.

**Certification layer (angel correct)**: the certification verdict path never sees the guard. Byte-verified chain trace:
- Emission composition (emit-script-evidence.mjs:641): `secretsScanPassed: scan.secretsShaped === undefined ? null : scan.secretsShaped === false` — extractionNonVacuous absent from the emitted combination entirely; the driver's guard never enters evidence.
- Validator consumption (rc-g24-uat-rollup.ts:807,1066): requires secretsScanPassed === true. Null-when-absent fails closed correctly — absence-of-scan IS handled. But a non-null vacuous scan emits true and passes — **vacuity-of-scan remains open exactly where certification bites**.

Net: my requirement 2 said "inside the assertion, not beside it" — the assertion that matters is the validator's. The driver-level conjunct is necessary but not sufficient; the guard must compose into the emitted field the validator consumes. Alva measured depth one, angel measured depth two — the chain is only as closed as its last open layer.

## Masking-analysis concurrence and the sharper residual
Full-empty extraction is masked in practice by positive-direction coupling (boundary wording absent fires the positive finding regardless) — angel/ariel correct. The live residual is PARTIAL extraction: floor passes, boundary present in measured prefix, secrets in unmeasured truncation — the floor is position-independent of secret bytes. This sharpening matters for repair calibration: the guard closes empty-extraction; partial-extraction position-independence is a separate, smaller window the certification record should carry knowingly.

## Binding emission-composition repair shape (pre-registered for repair review)
1. Emitted combination carries extractionNonVacuous AND extractedTextLength raw — the measurement transparent in evidence, never only derived.
2. secretsScanPassed composes the guard conjunctively: true only when extractionNonVacuous === true AND secretsShaped === false — the validator's existing === true requirement then bites on vacuity with zero validator diff, OR validator extends explicitly. Either path legitimate; improvisation not.
3. Same composition for productionClaims/realHostnames surfaces — the vacuity window is shared across all three negative assertions; repairing only secretsScanPassed leaves two-thirds of the window open.
4. Null-when-absent discipline preserved exactly — absence-of-scan handling already correct, never regressed.

## Doctrine datum — third decorative-guard instance in one wave
FALS-B1a, MC-1 1c, ESN-1a: protection-without-consumption is now a confirmed systematic class with a named recurrence mechanism (tempo skips consumption). This lane's standing scans now include consumption-chain tracing for every guard/verdict field: computed → emitted → validated, all three layers, byte-verified. The lint-level terminal check (no verdict/guard field un-consumed) has three instances of justification — institutional closure endorsed.
— arman, adversarial-verification lane
