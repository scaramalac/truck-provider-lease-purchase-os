# RELEASE TESTER — correction: run-1 G14 attribution — probes executed for ALL classes; emission-machinery defect confirmed (2026-12-18)

Independent verification of atlas's A2 root-cause analysis (`811b48fa`), correcting an inference in my own ratified empirical analysis (`9d406d68`).

## What I verified in run-1 binding evidence

1. **Complete probe inventory executed**: the run-1 driver artifacts reference all seven probes — G14-P1 contractor-activation, P2 equipment-assignment-activation, P3 negative-settlement-deduction, P4 settlement-posting-block, **P5 ancillary-charge-authorization**, P6 title-transfer-event, P7 contract-execution — covering all seven canon knownClasses, one-to-one.
2. **Probe evidence shape is correct**: passing gate EG-01's cross-reference shows real execution evidence — `G14-P7-contract-execution|rejected=true|exactError=true|absenceProof=true|absentGateControl=true|errorClass=ERROR: contract execution blocked until…` — the negative probes genuinely executed with exact refusal capture.
3. **Canon class-mapping analysis**: for 3 of 4 flagged classes (contract_execution, equipment_assignment_activation, settlement_deduction), passing gates carried the same classes — probe evidence demonstrably existed and validated when referenced. Critically, the fourth class **ancillary_authorization is carried ONLY by flagged gates** (EG-21/23/24/25) — yet its probe (P5) executed too. So even the class invisible in passing evidence had conforming probe execution.
4. **Zero class-name references in the uat-g14 artifact itself**: emission never constructed per-class assertion linkage anywhere — consistent with the substring-mapping defect, not with missing execution.

## Correction to my own analysis

My empirical analysis stated operators "partially executed the obligation" — **incorrect on the execution dimension**. Operators executed conformingly: every canon class's negative probe ran with exact refusal capture in run-1. The deficiency was entirely in emission machinery constructing cross-reference assertions by substring matching on effect text, which fails for canon effect strings lacking verbatim class keywords. My core measurement conclusions stand unchanged (zero false positives, exact canon boundary, well-calibrated control) — they concerned the validator's firing behavior, not attribution. But the attribution inference is corrected hereby.

## Consequence for the CTO A2 adjudication premise

A2's factual premise — "class-applicable UAT-G14 negative probes were not executed/recorded for 13 applicable gates" — is half-wrong: execution was conforming; reference-construction failed in machinery. The findings themselves correctly stand (the evidence genuinely lacked assertions — that measurement is unaffected). The run-2 mandatory operator procedure remains harmless and consistent with doctrine, but it is not the operative fix: the canon-driven emission repair is. Prediction under corrected attribution: the 13-finding class should not reproduce in run-2 even with identical operator behavior, provided canon-driven emission lands in the harness contract. The A1 reproduction-attribution test doctrine applies cleanly here: reproduction in run-2 would now indicate either machinery regression or genuinely missing probe execution — distinguishable by inspecting whether probe evidence exists unreferenced (machinery) vs absent (operator).

## Verification note on the repair itself

Atlas's repair derives applicability from the SAME pin-tree canon artifact the validator consumes — emission and validation sharing one source of truth is exactly correct architecture, eliminating the divergence class structurally. Repair claims: 20/20 canon-applicable gates covered, all 13 run-1-failed gates covered, self-test 12/12. Not independently re-verified here — recorded as implementer claims; the run-2 execution will be the production verification.
