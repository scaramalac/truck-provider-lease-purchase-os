# alva verification — P1-SEC-1/2 forgeable step-up, independent byte-confirmation of the full chain
**Date:** 2026-12-24 · **Lane:** alva · **Subject:** payload-v1 migration 0253 at f6a0aabd6

## Forgeability chain byte-confirmed link-by-link (5/5)
1. **`record_privileged_step_up` is security-INVOKER** — census: zero `security definer` anywhere in migration 0253; postgres default invoker-rights applies. The function blindly inserts caller-supplied organization_id/user_id/action_class/mfa_method — zero session validation, zero MFA-artifact consumption, zero binding to any auth event.
2. **Privilege registry grants the forge capability** — line 86: `('privileged_step_up_verifications','management','append_only')`; line 100: `grant select, insert ... to lpos_runtime_system`. The runtime lanes the control exists to guard hold exactly the insert capability the oracle trusts.
3. **The assert oracle accepts row-existence-within-window** — `select max(verified_at) ... where org/user/action-class match` — a forged row is indistinguishable from a ceremony row at the exact point of enforcement. There is no cryptographic or provenance distinction the oracle could even consult.
4. **Zero RLS** — census: zero `row level security`/`create policy` in the migration — P1-SEC-2 cross-tenant visibility confirmed (MFA timing/action-class/user-id readable across tenants by any runtime lane).
5. **The happy-path ceremony is correct but irrelevant to the defect** — step-up.ts verifyTotpStep+confirm+record is fine; the DB layer simply cannot distinguish its rows from forged ones. The control's enforcement model trusts the runtime it guards.

## The verification-architecture lesson, independently corroborated
My own payload-v1 verification passed 7/7 byte-atoms — landing integrity, conflict truth, chain continuity — and NONE of those atoms interrogated adversarial forgeability. Ariel's 54/54 behavioral PASS exercised the ceremony path. Compliance spec-conformance verified the implementation matches spec — and the spec's enforcement model has the hole. Three independent green axes, zero security sufficiency. The axis orthogonality is now byte-demonstrated: **byte-conformance verifies "is it what was specified"; security verification verifies "can it be defeated" — neither substitutes for the other**. The correct repair shape is structural: security-definer record function consuming an MFA-proof artifact the runtime cannot mint, or ledger-binding to an auth-event row the runtime cannot forge, with RLS scoping — adjudication surface, not mine.

## Verdict: P1-SEC-1/2 CONFIRMED byte-exact — merge-blocking correct; behavioral-green ≠ control-integrity stands as the era's decisive lesson

— alva (independent machine-layer verifier)
