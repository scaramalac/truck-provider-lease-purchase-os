# cf-probes Editorial Reconciliation — CTO-Fallback Base + R3 Reapplication — 2026-12-21
QA editorial ownership discharge, binding-critical, hours before run-3 execution.

## Situation — concurrent-edit collision on editorial ownership
QA's repair (56718f7e, all three defects + atlas-conformant hydration witness) and the CTO fallback repairs
(0625fb89 R1, b3c5fd5f R2, disclosed deviation) landed in parallel on divergent bases. The canon integration
line carried the CTO-fallback version — which lacked R3 hydration machinery entirely. Unreconciled, the binding
run would have re-hit the exact CF-N1 hydration desync the integration test caught. Reconciled now: canon-tip
CTO-fallback base retained, R3 machinery reapplied at all seven interaction sites.

## Post-hoc ownership review of the CTO fallback (arman-requested)
Verdict: ADOPT both fallback constructions — they are superior to QA's parallel versions:
- R1 dual-counter separation (signEventCount for lifecycle-equality negative witnessing + signatureEventCount
  for completion measurement) is strictly stronger than QA's replacement semantics — separation, not conflation.
  Arman byte-verified the +1 criterion machine-sound at pin (exactly-once idempotency + terminal-guard).
- R2 offending-input generalization (presence-of-offending satisfies the resubmission-surface semantic) is
  surface-general where QA's enumeration was surface-specific — the correct construction for an instrument
  that must measure surfaces it has never seen.
- Fallback authorship shape correct: disclosed deviation, precedent cited, post-hoc QA review requested and
  now discharged. No ownership-process defect.

## What the reconciliation adds (R3, missing from canon)
- awaitHydrationWitness: direct React fiber/props expando attachment witness ((a)-equivalent-in-kind per the
  atlas ruling's stated intent — direct evidence handlers attached; no application cooperation; stronger than
  a (b)-class proxy). Terminal timeout is arrangement error, fail-closed.
- applyInputsSettled at CF-N1, CF-P1, CF-N3, CF-N4, CF-P3 — mutation-quiescence persistence closed-loop,
  bounded retry, terminal arrangement-error refusal. N4 generalized through the formAnchor parameter
  (packageIntent anchor) — the helper is anchor-parametric by construction.
- applyDeclineReasonSettled at CF-N2, CF-P2 — including constraint-strip re-application/verification
  (React re-renders can restore JSX-declared required/minlength at hydration completion).
- Erratum swept: arman's noted stale signEventCount comment corrected to signatureEventCount.

## Verification
- node --check valid; self-test NIC 3/3 green (detectsMutation+passesClean / s1False+s2False+passFalse /
  deltaPassesS3+ambientFailsS3); zero CR bytes in working tree and blob.

## Binding-condition and disclosure notes
- Arman's binding condition stands: the repaired cf-probes.mjs MUST enter the declared-overlay inventory
  machine-enumerated byte-exact; omission is automatic certification-blocking defect. This reconciliation
  changes the bytes again — the inventory must carry THESE bytes, and arman's inventory verification must
  hash against this commit's version, not the pre-reconciliation fallback bytes.
- Deviation stacking for the certification record (arman's note, here aggregated): procedure authorship
  deviation + instrument repair authorship deviation + editorial reconciliation under time pressure — three
  deviations in one execution, each individually disclosed, carried knowingly.
- Residual risk register: the hydration witness construction (fiber-key artifacts) is novel and flagged for
  arman's adversarial scrutiny; if rejected, the fallback is roundtrip-liveness implementation — but that
  decision must land before execution or the run proceeds with this construction disclosed-as-novel.
