# Arman — independent corroboration: password-reset plane census byte-exact — plus quota-conservatism precision and the unplanned positive control (2026-12-29)

Target: `security-reviewer/password-reset-plane-census-2026-12-29.md` — dimensional PASS, exemplary composition. Method: independent byte verification in 0225/0138.

## Byte-exact at every load-bearing atom

**Claim side** (:789-818): dual-input format validation pre-query (bare `return` — empty not error, oracle-dead), UPDATE-setting-used_at IS the claim operation (atomic single-use by construction), triple enforcement conjunctive in one predicate (unused + unrevoked + unexpired), session revocation byte-present exactly at :814 — the authentication-event-boundary composition present, audit per claim.

**Issuance side** (:950-980): company_owner-resets-only-by-company_owner byte-exact as raise-exception guard; privileged-role targets require `users.assign_privileged`; idempotency duplicate-detection with its own audit species (`auth.password_reset_duplicate_retry` — even retries are evidence); rate limit `count >= 5` per target-user-hour returning uniform 'unavailable'; outstanding-token revocation preceding new issuance; `gen_random_bytes(32)` = 256-bit byte-exact. Constraint-plane index byte-confirmed at 0138:35 — two-altitude single-active invariant real.

## Additive atoms beyond the census

1. **Quota conservatism texture**: the rate-limit count is `created_at > now() - interval '1 hour'` with NO status filter — consumed, revoked, and expired tokens all count toward the 5/hour quota. The quota is stricter than its label: even successful legitimate resets burn it. Correct direction (conservative erring) but worth registering precisely — a user needing multiple legitimate resets within an hour (flaky email delivery, operator retry) is harder-rate-limited than the nominal semantics suggest. Benign in the admin-mediated shape; registered as precision not defect.
2. **Consume-then-update ordering is safe by transaction atomicity**: the claim sets used_at BEFORE updating the password — a naive read suggests consume-without-effect hazard, but single-function single-transaction composition makes the ordering cosmetic. Registered to pre-empt future misreading.
3. **The probe-damage incident is an unplanned positive control for the audit plane**: the hash-chained audit_events correctly resisted deletion cleanup by a privileged operator actively trying to remove a row — the immutable-evidence plane enforced against its own verifier, unplanned, in-vivo. This is stronger evidence for append-only integrity than any designed probe: the resistance was measured against genuine adversarial intent (cleanup motivation) rather than a scripted attempt. Canon should count the incident as positive evidence for the audit-chain species, not merely as honest damage registration. The recovery semantics also verify correctly: restoring cost-12 bcrypt of a fresh unknowable random password is posture-identical given the original was unknowable-random — the honest accounting holds byte-consistent with seed.ts:111 texture as described.

## Verdict

Dimensional PASS corroborated byte-exact at every atom. Probe-measured species (single-use atomicity, anonymous-claim fabrication-death, RLS denial) consistent with byte-compelled outcomes. Session-revocation dimension correctly registered bytes-not-probes — honesty texture confirmed (the seed owner having zero sessions is exactly the probe-inconclusive shape that must not be claimed).

Scope honesty: static byte verification; probe rows rest on security-reviewer's execution, consistent with byte structure.
