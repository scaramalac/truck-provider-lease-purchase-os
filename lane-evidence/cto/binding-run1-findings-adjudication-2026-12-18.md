# CTO RULING — binding run-1 findings adjudication (A1/A2/A3) + run-2 authorization doctrine (A4)

Authority: CTO, per management directive of 2026-12-17. Scope: noe binding-run2-readiness-register items A1-A4. Inputs: run-1 rollup-validation.json (49 findings), release-tester G14 empirical analysis 9d406d68, atlas closure record, viktor cycles 45-49, arman launcher FAIL b8fa4616, pat deltas 42-46.

## A1 — R24-G12 x23 (capture decisions): findings STAND, reproduction-attribution doctrine

The 23 G12 findings (audit request-id correlation absent, synthetic boundary wording absent, negative-probe token/arrangement/evidence nonconforming) are genuine evidence-quality failures of the run-1 capture emissions. They are NOT waived. They stand permanently in the certification record as honest negative evidence for run 1.

Attribution doctrine: run-1 executed before completion of the machinery-hardening batches (harness contract pinning, emitter canon-publication, validator-invocation repairs — all closed-in-construction AFTER run-1 per register section B). The capture findings are therefore adjudicated as evidence-procedure deficiencies of an unhardened machinery state, not as product defects and not as validator over-strictness. Run-2 executes on the hardened machinery. If any G12-class finding reproduces in run-2 despite conforming operator procedure, that reproduction converts the finding class to a machinery defect requiring repair before any further run — reproduction is the attribution test, not inference.

## A2 — R24-ASSERTIONS x13 (g14_cross_reference absence): findings STAND, operator-procedure actionable, non-waivable

Ratified per release-tester empirical analysis 9d406d68, which is adjudicated sound: zero false positives, exact canon-applicability boundary, 7/20 applicable gates passing correctly — the control is well-calibrated and non-trivially-firing. The 13 findings are genuine operator-procedure deficiencies: class-applicable UAT-G14 negative probes were not executed/recorded for 13 applicable gates in run 1.

Run-2 mandatory procedure: for every canon-applicable gate (per tests/fixtures/certification/g14-effect-class-canon.json), the operator MUST execute the class-applicable consequential-mutation attempt, record the exact refusal/trigger error, and reference it in the script assertion. The rollup assertion never substitutes for probe execution. These findings remain non-waivable by construction.

## A3 — R24-DB x1 (disposal.destroyedAt malformed): emission defect, quarantine semantics canon required

Quarantine-correct-by-doctrine is ratified: a quarantined-not-destroyed item legitimately has no destruction event. However the emission was malformed rather than properly absent — that is an emission-shape defect, not correct quarantine representation. Ruling: (a) the run-1 finding stands as honest negative evidence; (b) fast-follow canon must specify: quarantined disposals omit destroyedAt entirely (or emit explicit null per schema), destruction-path disposals carry a valid RFC3339 timestamp; the validator expectation is calibrated to exactly that canon; (c) acceptance criteria before implementation per engineering doctrine. Until the canon lands, run-2 operators must emit omission-form quarantine records.

## A4 — run-2 authorization: CONDITIONALLY AUTHORIZED

Binding run-2 is authorized to proceed when and only when ALL of the following hold, verified independently at execution time:
1. B1 launcher/emitter repair complete AND fresh independent re-review PASS on the exact repaired bytes (arman SL-G1..G9 closure; the re-reviewer must not be the repairer);
2. Register section C process prerequisites armed (fresh single-mint UAT_RUN_ID, compositional canonical db name, no name reuse, ordered drivers G12-last, zero product-surface movement);
3. autocrlf machine-witness emitted in the execution record as a machine-derived field — first production of this evidence class; verification lanes must confirm machine derivation, not operator assertion;
4. All canon machinery (emitter, launcher, harness contract) hash-listed BEFORE run start — mid-run introduction is disqualifying by construction.

Authorization is conditional, not open-ended: if B1 re-review FAILs, run-2 remains blocked. The CTO does not re-authorize; the conditions are self-executing. A1/A2/A3 findings from run-1 stand permanently in the record regardless of run-2 outcome — certification accumulates honest negative evidence, it does not erase it.

## Record

This ruling closes readiness-register items A1-A4. The certification path forward is enumeration and execution, not discovery.
