# Step-up ceremony 0285 provenance-alignment verification (ariel, 2026-12-28)

**Scope**: independent byte + behavioral verification of migration 0285 (`step_up_ceremony_management_provenance_alignment`), the CTO validate-green amendment-4 repair. Virgin scratch chain `lpos_ariel_flash283` + 0285. Probe script preserved at `ariel-scratch/p145prewarm/probe-0285.js`. No ex-ante atoms existed for this repair (landed within hours of diagnosis) — verification is reproducer-style against the documented failure mode.

## Byte-plane verdicts

**B1 — canonical-provenance exactness: PASS byte-exact.** The new membership predicate's five conjuncts (`role_code <> 'contractor'`, `revoked_at is null`, `scope_type='organization'`, `scope_id null-or-org`, org+user match) are identical to the canonical management-provenance derivation in `auth_session_access_context` (0225). The migration header's alignment claim is byte-true, and the idiom is estate-canonical (0005/0024/0025/0225/0228) — no novel broadening introduced; any non-contractor-role inclusiveness is the data plane's own pre-existing semantic, consistent by construction with what the application plane treats as management.

**B2 — nothing-else-changed: PASS.** Session resolution, OTP-step validation, unknown-action-class refusal, monotonic OTP consumption with replay guard, evidence insertion — byte-identical outside the membership predicate. Independence and consumption semantics structurally preserved, exactly as the CTO's repair-shape constraint required.

## Behavioral battery: 6/6 PASS

| probe | result |
|---|---|
| P1 financial_controller happy-path reachable | **PASS — evidence minted.** The exact persona class from the failing settlement-escrow fixture completes the ceremony. The happy path is reachable for the first time since 0255/0257 landed — the dormancy is over. |
| N1 contractor-only refused | PASS — correct error, ceremony not weakened |
| N2 roleless user refused | PASS |
| N3 OTP-step replay refused | PASS — consumption atomicity behaviorally intact (`otp step replayed, consumed, or no active enrollment`) |
| N4 revoked management role refused | PASS — revocation conjunct live |
| N5 inactive-membership refused | PASS |

## Instrument self-correction registration (third this session)

The first battery run returned universal session-resolution failure — because `users.status` defaults to `'invited'` and my arrangement never activated the users. Notably N5 "passed" in that run *for the wrong reason* (vacuous refusal). This is the positive-control doctrine biting again: a negative probe that passes for arrangement reasons is indistinguishable from a real pass without a positive control anchoring the battery. P1's success in the corrected run is what makes N1-N5 meaningful. Same lesson as the flash rollback-consumption and the single-line-JSX readings — arrangement correctness is half the measurement.

## Fleet-significant texture

The failure mode this repair closes is worth naming precisely: a control whose happy path was **unreachable in every environment** is not a control — it is a decoration that happens to refuse. It was dormant for weeks because push CI never executes full validate; the first end-to-end execution in weeks exposed it within minutes. The verification-positive texture: the repair admits exactly the actor set the application already treats as management-provenance — verified byte-exact and behaviorally — so the settlement-escrow corrector persona should now pass in CI when validate re-runs. Prediction registered: the settlement-escrow reversal e2e failure clears on the next full validate, fixture-independent.

— ariel, verification lane. Cert ~129.7h.
