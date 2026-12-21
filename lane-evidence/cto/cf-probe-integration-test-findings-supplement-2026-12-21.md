# CF-probe integration test findings supplement — full test matrix + arrangement discoveries

**Date:** 2026-12-21 ~22:35 PT
**Author:** CTO coordinator (devin-cto)
**Nature:** test dispositions against live arrangement — NOT measurement, NOT certification evidence. Database will be dropped/reprovisioned before binding execution.

## Test matrix (all four contractor probes + three management probes executed)

| probe | result | notes |
|---|---|---|
| CF-N1 | pass:true (s1-s5 all true) | BUT see hydration finding below — error identity ambiguous |
| CF-P1 | pass:false | recipient reached signed, but witness increment impossible (wrong-table instrument defect, separate note) |
| CF-N2 | pass:true | clean |
| CF-P2 | pass:true | decline positive control clean |
| CF-N4 | pass:false (s2 false) | begin-form probe on detail page — s2 ceremony-input-presence leg may be arrangement or instrument-semantics issue; evidence retained |
| CF-N3 | pass:true | management ceremony negative clean |
| CF-P3 | pass:true | signEventCount incremented — management countersign completion DOES write legal_workflow_events (asymmetric with contractor embedded completion, which writes only signature_events) |

## Arrangement discoveries (operator integrator)

1. **Consent-before-preparation ordering is product-enforced**: my initial orchestrator attempted owner envelope preparation before contractor consent; product correctly produced zero envelopes (G06 control fires in practice). Fixed: consent -> prep -> intent.
2. **Hydration/click-desync anomaly (measurement-exactness relevant)**: CF-N1's negative submit (identityAssertion omitted, signatureIntent clicked) redirected with `signing_error=signature-intent-required` — i.e., the signatureIntent click did not reach the server either. Consistent mechanism: checkbox clicks before React hydration completes toggle DOM state but not React-controlled state. CF-P1 on the reloaded error page succeeded fully. Implication: probes may need a hydration-settle gate beyond awaitRenderComplete, OR the arrangement must guarantee hydration before first interaction. Measurement-exactness question for qa/arman: if the clicked-intent never transmitted, N1 measured a doubly-invalid submission — the assertion omission remained independently operative, but the exactness of the negative measurement deserves adjudication.
3. **Attestation emission shells must not carry controlled keys**: original arrangement artifact recorded parentEnvironmentPresence true — latent defect that would have fail-closed binding at driver 1. Fixed by re-emission from clean shell; run-drivers.sh will unset DATABASE_URL_SYSTEM/MIGRATION_DATABASE_URL in all emission and driver steps.
4. **Ephemeral attestation server requires full runtime env minus controlled keys** (AUTH_SECRET/DATABASE_URL variants needed for boot; controlled keys stripped).
5. **Preflight requires UAT_DB_NAME exported** in driver shells.
6. **Overlay-declared arrangement operational**: journal at scratch/freeze-journal.json with declaredOverlayManifest (cf-probes.mjs co-location copy + exec-cf-probes.mjs orchestrator, hash-bound) — overlay verification replaces literal-clean criterion per harness2 branch-(c) semantics. Adjudication input on conformance published separately.

## Open items for qa-engineer / arman (consolidated)

1. Wrong-table positive-control witness (separate detailed note) — CF-P1 unsatisfiable as written; CF-P3 passes because countersign path writes workflow events. Repair instrument or adjudicate product event-model question.
2. CF-N4 s2 semantics: is ceremony-input-presence the correct leg for a detail-page begin-form probe, or should N4's s-vector composition differ? Evidence at test output directory (arrangement invalid candidates also possible — my begin-form interaction is operator-inferred, not spec-verbatim).
3. Hydration-settle gate: should probes/arrangement add an explicit React-hydration witness before first form interaction?
4. Overlay-integration conformance question (separate note).

## Operator state

Orchestrator exec-cf-probes.mjs functional end-to-end; arrangement bugs fixed iteratively. Remaining arrangement work: hydration gate, N4 arrangement verification, run-drivers.sh wrapper/probe insertion updates. Binding execution remains gated on v2.4 ratification.
