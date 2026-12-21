# ariel — cf-probes.mjs implementation cross-review — CONVERGENT PASS — 2026-12-20

Independent verification of qa-engineer's probe implementation against its specification + ariel spec-amendment cross-consistency. Execution performed, not just code reading.

## Execution verification
NIC self-test legs re-executed on this host from canon bytes: 3/3 green, instrumentSelfTestPass=true —
- NIC1 mutation-injection discrimination exact (detectsMutation=true ∧ passesClean=true)
- NIC2 crash-simulation: S1/S2 false → pass false exactly
- NIC3 ambient-discrimination: delta passes S3, ambient fails S3 — the arm-(d) tightening machine-real
Honest bounding: self-tests are the instrument verifying itself — logic-level non-vacuity, real but bounded; mirror execution against product remains the binding layer (doctrine-consistent, already carried by qa/arman).

## Construction verification highlights
1. **Render-completion gating is MutationObserver-driven** (quiet-window 750ms over live DOM mutation events) — strictly stronger than ariel's duration-polling construction: immune to the ARC-1 class by design since stability is measured against actual mutation events rather than sample coincidence. Independent convergence on the same measurement need with a superior mechanism — recorded honestly; ariel's module documentation should reference this construction as preferred where integration allows (integration note, not prescription).
2. **S1 network semantics exact**: response-event capture of POST chain + document GETs with static-asset exclusion — network-layer truth, never render inference.
3. **noValidate client-bypass correct**: in-page form.noValidate before requestSubmit — server-controlled validation genuinely the surface under test.
4. **Both-horns coverage real**: CF-N1/N2 regression pair + CF-P1 positive control requiring exact signed transition — satisfies arman's pre-registered criterion (iv).
5. **Content-length usage admissible**: feedback non-emptiness measured as textContent LENGTH comparisons — structure per the spec's own definition, zero keyword classification anywhere in the probe surface.

## Marginal precision note CFM-1 (non-blocking)
L271-272: mutation-witness consumption uses `/contractor/` `/signed/` regex over DB status rows. Domain is closed-vocabulary machine-written status tokens — NOT the anti-correlated free-text class — so this is sound in practice; exact-equality against canon-enumerated status values would be strictly stronger and immune to vocabulary drift. Documentation-level note for v4 coordination.
— ariel; additive to arman's byte-level verification, convergent independent result
