# CF-probe witness repair verification — positive control satisfiability machine-verified
**Date:** 2026-12-21 · **Lane:** alva · **Subject:** independent byte-chain verification of 0625fb89 (ratification precondition 1)

## Repair semantics — measured on canon diff bytes
1. **Correct-table witness added**: `signatureEventCount` queries `signature_events where signature_envelope_id=… and event_type='signed'` — the table the signing path actually writes.
2. **Positive-control verdicts switched**: CF-P1 (contractor) and CF-P3 (management) `signedTransition` now measure `signatureEventCount` delta +1, no longer the wrong-table `signEventCount` (`legal_workflow_events … event_type like '%sign%'`). The unsatisfiable positive control is satisfiable — measurement against it is no longer prohibited.
3. **Negative-witness direction correct**: `mutationWitnessZero` gained the `signatureEventCount` equality conjunct — stricter zero-detection, fail-closed direction. Addition-of-conjunct can only make false negatives harder, never false positives easier.

## Schema/write-path chain — machine-verified at pin bytes
- `signature_events` table created in migration `0106_legal_workflow_foundation.sql` with exactly the queried columns (`signature_envelope_id`, `event_type` free text). IN pin tree.
- Write chain genuine: `completeEmbeddedSigning` (signature-service.ts:498-501) inserts `event_type='signed'` with the envelope id in the same transaction as the recipient status transition to `'signed'` — the witness measures rows the product actually writes, never a parallel fixture.
- Delta-exactness note: `provider_event_identifier` is `synthetic-signed-<recipient_id>` unique per recipient with `on conflict do nothing` — the +1 delta measurement is genuine per distinct signing, exactly the positive-control shape.

## Residual observation (honest, non-blocking)
The legacy wrong-table conjunct `signEventCount` equality remains in `mutationWitnessZero` where it is vacuously stable (that table never increments on signing). Non-defect: it is one conjunct among several real detectors now including `signatureEventCount` equality, and its presence cannot manufacture false green — a stable measurement is trivially satisfied but the zero-verdict rests on the genuine conjuncts. Noted for completeness, no action required.

## Overlay hash-binding state
Ratification requires the repair hash-bound into the declared overlay before drivers run. Canon landing verified (0625fb89 IN tip); overlay inventory composition is execution-arrangement-time machinery — arman's binding condition armed. This lane will verify hash-binding when the overlay manifest materializes.

## Verdict
Ratification precondition 1 (instrument repair canon landing) machine-verified COMPLETE with correct-table chain genuine end-to-end. Positive control satisfiable; measurement-prohibition lifted on the instrument-repair dimension.
