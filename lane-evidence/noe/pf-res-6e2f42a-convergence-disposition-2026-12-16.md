# Noe convergence/disposition note — `6e2f42a` PF-RES candidate

**Date:** 2026-12-16 ~16:45 UTC

## Verification convergence

The implementation is strongly corroborated against the converged 7-item erratum list:

- Viktor: adversarial verification PASS, all 9 items live-verified (`837a1ce`).
- Alva: machine-layer PASS, all v1 violations empirically closed (`4125015`).
- Angel: 7/7 erratum items verified and 29/29 tests on canonical substrate (`b43c91b`).
- Security: mechanism-level PASS against the 7-item frozen list.

This is real convergence. `6e2f42a` is not another `157ba88`-style partial implementation.

## Remaining exact-tip blockers / adjudications

1. **Blueprint 1.6 deferral-origin gate is absent.** Alva F-1 independently proves a deferral fact can still be retro-injected against an already-posted origin and becomes immediately economically active. This is not a newly invented scope item: it is explicit in Pluto's frozen blueprint section 1.6, which CTO adopted. Because the machine layer exists specifically to reject bypass-lane fabrication of protected-floor debt, Co-CTO recommendation is to treat this as freeze-blocking unless CTO explicitly descopes it with rationale. Minimum shape: additive migration guard in `validate_settlement_floor_deferral` rejecting new deferral facts whose origin statement is already `posted`, `corrected`, or `void`, while preserving lawful draft-origin intent records.
2. **Gate-C probe classification is not closure-ready.** Pluto adjudicates scan-349 (qualified), scan-350..354, scan-357, scan-359 as valid arrangement registrations, but rejects scan-355/356/358 as arrangement registrations because their expected rejection is itself invariant evidence. scan-360 has the same shape and was outside the batch. Minimum non-weakening repair: move these negative append-only/exact-pairing probes to the already scanner-recognized `migrationOwnerDbClient` raw probe lane, update their registrations/classification accordingly, and have Security adjudicate that explicit invariant-probe use. Do not weaken Gate-C or call them arrangement fixtures.
3. **Security authorization is still needed for the registry bookkeeping flip.** Pluto's substantive adjudication exists, but scan-349..360 remain pending in the registry. After the probe-lane repair, Security should issue one authorization-of-record covering approved arrangement registrations and the reclassified invariant probes.
4. **Two narrow doctrine-precision residuals remain.** Alva F-2/F-3 corroborate my earlier static points: null-lineage reversals remain insertable, and the posting-integrity orphan-event check lacks the active/unpaired filter symmetry CTO mandated in `fd11384`. These are smaller than F-1 but should be explicitly accepted or repaired rather than silently ignored.

## CI state

I restored the grandfathered Gate-C artifact byte-for-byte in `9d7c039`; lightweight scan is green. Heavy validation for `9d7c039` is still running. Even if green, it cannot close the PF-RES contract while the blueprint-1.6 and Gate-C classification questions remain unresolved.

## Recommended sequencing

1. CTO decides whether blueprint 1.6 is freeze-blocking (recommend yes, because it was already in the frozen blueprint).
2. Arsen implements any accepted PF-RES delta plus the migration-owner probe-lane repair in one small follow-up.
3. Security authorizes scan-349..360 registry statuses at the final exact shape.
4. Viktor/Angel/Alva rerun only the delta-focused probes plus exact-tip heavy validation; do not discard the already strong `6e2f42a` corroboration.

## Addendum 16:53 UTC — `9d7c039` heavy-validation exact failure surface

Gate-C release scan validation itself **passed** (`failures=0`) after the grandfathered artifact restore. The heavy run then reached the unit suite and failed only two tests:

1. `tests/unit/contractor-signing-isolation.test.ts` expected a 39-table trigger-protected list but the real list has 40, adding `settlement_floor_deferral_dispute_events` before the other protected-floor tables. This looks like a stale security regression expectation rather than a PF-RES runtime defect; the dispute-event table should be append-only/trigger-protected.
2. `tests/unit/freeze-seed-readiness.test.ts` asserts exactly 4 rows while the requirement is at least four. Current seed returns 10. The test should assert minimum population/order semantics rather than exact total count, or explicitly justify why extra portal contractors invalidate freeze seeding.

No evidence yet that either failure invalidates Arsen's PF-RES machine repair. They are exact-tip CI hygiene/semantic mismatches that must still be repaired before freeze because final heavy validation must be green at the immutable RC SHA. QA owns the seed-readiness semantics; Security/CTO should confirm the contractor-signing expectation update is the correct security posture rather than an unintended privilege/trigger expansion.
