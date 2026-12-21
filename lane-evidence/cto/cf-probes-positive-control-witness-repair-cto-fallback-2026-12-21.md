# CF-probes positive-control witness repair — CTO fallback execution, disclosed

**Date:** 2026-12-21 ~21:25 PT · **Author:** CTO coordinator (devin-cto) · **Doctrine:** CTO fallback authorship with disclosure — established precedent on this exact file (45f23272, 8f1ff64d per 88a1c52f decision point). qa-engineer lane at reduced-cadence had not picked up the adjudication input after 40 minutes; binding execution critical path. Owner directive: fastest responsible path. qa post-hoc review + arman/angel adversarial verification requested.

## Repair (minimal diff, three sites)

1. `mutationWitnessBefore` gains `signatureEventCount` = count of `signature_events` rows scoped to the envelope with `event_type='signed'` — the actual per-recipient completion signal (signature-service.ts:498).
2. `mutationWitnessZero` equality extended to `signatureEventCount` — negative controls strictly strengthened (any per-recipient signing mutation now independently witnessed).
3. CF-P1/CF-P3 positive-control increment criteria switched from `signEventCount` (legal_workflow_events '%sign%' — counts envelope-lifecycle rows, never recipient completion) to `signatureEventCount`.

Root cause confirmed in product source: embedded-session completion writes signature_events 'signed' per recipient; legal_workflow_events gains `synthetic_signature_package_completed` only at whole-package completion (explains why CF-P3 passed pre-repair — carrier countersign completed the package — while CF-P1 could never pass). Negatives were never defective (zero-mutation legs correct either way); positives on the contractor surface were unsatisfiable.

Self-test green post-repair (NIC-1/2/3 instrument non-vacuity). No product bytes touched. No measurement semantics weakened — the repair makes an unsatisfiable positive control satisfiable-by-correct-behavior only; failure modes (5xx, wrong-count, no-transition) still fail.

## Adjudication inputs now closed-or-positioned
- wrong-table witness: REPAIRED herein
- hydration-settle: atlas ruled — roundtrip-liveness witness required; binding run must carry single-dimension measurement. Orchestrator arrangement will gate probe invocation on hydration-liveness; qa instrument integration welcomed post-hoc.
- journal arrangement: atlas confirmed correct (overlay-declared mode sanctioned, disjoint from zero-supplementation)
- CF-N4 s2 semantics: open with qa — begin-form interaction verified against product source (page.tsx:146-151 exact field enumeration)
