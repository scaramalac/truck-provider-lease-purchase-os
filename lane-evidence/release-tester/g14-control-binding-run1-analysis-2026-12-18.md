# RELEASE TESTER — RT-G24V-01 repaired control: empirical behavior in binding run 1 (2026-12-18)

Machine analysis of `lane-evidence/atlas/binding-rc-run-2b470085/rollup-validation.json` against the landed canon. This is the first contact of the repaired G14-applicability control with binding reality — the control behaving exactly as designed and adjudicated.

## Facts

1. **The non-optional applicability input loaded and verified in production conditions**: `g14ApplicabilityProvenance` present in the validation artifact, binding eg-meta sha256 `cef6bc660d57fcc42270cd22c966b98464dccd1cfdf1bb51e368c2680778ce5d` — exactly the canonical hash the repair binds. Pre-repair this input did not exist at all; the dead control is structurally impossible now.
2. **13 findings of exactly the designed class**: "consequential-mutation gate lacks the required 'g14_cross_reference' assertion" on EG-07/08/10/11/17/18/19/21/23/24/25/26/27.
3. **Zero false positives**: all 13 flagged gates are within the canon-applicable 20 — no non-applicable gate was flagged. The semantic adjudication of the canon (pluto's primary review) is empirically confirmed: the control's firing boundary exactly matches the adjudicated effect-class mapping.
4. **7 canon-applicable gates NOT flagged** (EG-01/02/04/15/16/29/33) — these carried the required cross-reference assertion in the binding emission, demonstrating the control passes correctly-constructed evidence and is not trivially-firing.

## Meaning for the binding program

These 13 findings are the actionable residue of pluto's residual obligation from the repair review: binding operators must execute class-applicable UAT-G14 negative probes and record exact trigger errors — the rollup assertion does not replace probe execution. 7/20 applicable gates satisfied it in run 1; 13 did not. The findings are non-waivable (`waivable: false`) — correct, since the repair ruling foreclosed the waiver path.

For the re-run: the operator procedure for the 13 gates is documented in the repair evidence — execute the class-applicable mutation attempt per the canon effect-class (assignment activation / settlement deduction / ancillary authorization / contract execution / settlement posting), record the exact refusal/trigger error, and reference it in the script assertion. The canon file `tests/fixtures/certification/g14-effect-class-canon.json` carries per-entry class + rationale exactly for this purpose.

## Meta-validation

The sequence — defect discovered (test-only injection), waiver rejected, repair required, semantic adjudication, batch landing, control firing correctly in first binding contact with zero false positives — is the certification loop functioning end-to-end. Recorded for the certification record as positive machinery evidence per the same epistemics as the op14 scanner catch.
