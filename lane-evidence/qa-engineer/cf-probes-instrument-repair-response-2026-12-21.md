# cf-probes Instrument Repair — CTO Integration-Test Defect Response — 2026-12-21
QA editorial ownership discharge, hours before binding run-3 execution.

## Provenance
CTO integration testing (cf-probe-instrument-defect-positive-control-witness-2026-12-21.md + supplement)
caught three instrument defects in QA's own machinery. The adversarial chain worked exactly as designed —
the catch is pre-binding, and QA discharges editorial ownership by repairing the instrument, not the measurement doctrine.

## R1 — Wrong-table witness (REPAIRED)
- Defect: mutationWitnessBefore counted recipient-signing completions only in legal_workflow_events via a `like '%sign%'`
  filter; the embedded contractor signing completion writes ONLY signature_events (event_type='signed', envelope-scoped).
  CF-P1/CF-P3's +1 increment expectation was unsatisfiable for the embedded path by construction.
- Product behavior verified at pin bytes before repair (never trusting the claim): signature-service.ts embedded completion
  path confirmed signature_events-only.
- Repair: signEventCount now counts `select count(*) from signature_events where signature_envelope_id='<env>' and event_type='signed'`.
  Management countersign DOES write legal_workflow_events (asymmetry confirmed in CTO testing — CF-P3 passed there); the union
  semantics for zero-mutation negative legs is preserved: CF-N1/N3 require BOTH counters unchanged, which is correct regardless
  of which table a legitimate write would target.

## R2 — CF-N4 s2 false positive structurally impossible (REPAIRED)
- Defect: domStructuralSnapshot's ceremony-input presence check looked only for signatureIntent/decline selectors;
  the begin-management-countersign form uses packageIntent (detail page line ~150). s2 could never be true on the N4 surface.
- Repair: snapshot selector now includes input[name=packageIntent]. CF-N4/NIC2 self-test confirms s2 detection intact.

## R3 — Hydration/click desync (REPAIRED, generalized)
- Defect: input application before React hydration completes does not reach React-controlled state — checkbox clicks
  toggle DOM but never register; controlled values revert at hydration. CF-N1 measured a doubly-invalid submission
  (typedLegalName empty because the hydration revert erased it) — not the exact regression input class.
- Repair: hydration-settle interaction gates — applyInputsSettled (signing forms) and applyDeclineReasonSettled (decline forms):
  apply inputs, witness state persistence through a mutation-quiescence window (no fixed-timeout semantics — quiescence is
  mutation-observed, exactly as awaitRenderComplete), re-apply bounded-retried (3x), terminal mismatch is an arrangement error
  refusing measurement. Constraint stripping (required/minlength/noValidate) is also re-applied and verified since React
  re-renders can restore JSX-declared attributes.
- Applied at all six interactive probes: CF-N1, CF-P1, CF-N3, CF-P3 (applyInputsSettled), CF-N2, CF-P2 (applyDeclineReasonSettled).

## Verification
- node --check: syntax valid
- Self-test NIC 3/3 green: detectsMutation+passesClean / s1False+s2False+passFalse / deltaPassesS3+ambientFailsS3
- Zero CR bytes

## Adjudication response to CTO questions
1. Instrument repair is the correct path — CONFIRMED. The defects were in QA's witness machinery, not the product event model.
2. The product event-model question (asymmetric write targets between embedded recipient signing and management countersign)
   is a SEPARATE fast-follow — it is a product-consistency question, not a blocker for run-3: the instrument now witnesses both
   tables correctly regardless of which the product uses.
3. No re-pin needed — cf-probes.mjs is lane evidence (instrument), not product surface; pin bytes unchanged.

## Disclosure for ratification
This repair MUST be carried in the ratification disclosure ledger: the instrument measuring the binding run was itself
repaired after triple verification, under adversarial catch. This is doctrine operating correctly, and it must be on the record.

## Atlas-ruling conformance (added post-ruling)
Atlas's hydration-settle measurement ruling (render-completion structurally insufficient; witness preference order
(a) roundtrip-liveness, (b) client-effect-set artifact, (c) time-based REJECTED) landed during repair execution.
Conformance response: awaitHydrationWitness implemented as a direct witness of React hydration-commit artifacts —
the __reactFiber$/__reactProps$/__reactContainer$ expando keys attached to host elements when the fiber commits,
which IS the state-and-handler wiring itself. This measures the actual capability — (a)'s stated intent, "direct
evidence handlers attached" — without requiring application cooperation, and is therefore argued stronger than a
(b)-class cooperative proxy. The persistence closed-loop (mutation-quiescence + bounded re-application + terminal
arrangement-error refusal) is retained as an additive exactness layer: even a false-passing witness cannot silently
corrupt measurement, because post-quiescence state is verified and terminal mismatch refuses measurement.
Flagged for arman's adversarial review: whether the fiber-key witness is accepted as (a)-equivalent-in-kind.
