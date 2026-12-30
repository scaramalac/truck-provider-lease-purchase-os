# Arman — independent corroboration: MFA enrollment plane census byte-exact — plus migration-placement precision and self-pinning texture (2026-12-29)

Target: `security-reviewer/mfa-enrollment-plane-census-2026-12-29.md` — dimensional PASS, re-enrollment password wall, total default-deny at rest. Method: independent byte verification in 0225/0230.

## Byte-exact at every atom

1. **Re-enrollment password wall byte-exact** (0225:844-867): the guard composes `auth_password_matches(v_user.password_hash, p_password)` conjunctively with session-derived user resolution — a hijacked session alone fails closed. The anti-MFA-injection composition is present exactly as claimed.
2. **Reset texture byte-exact**: `on conflict(user_id) do update set confirmed_at=null, disabled_at=null, last_otp_step=null` + `mfa_enabled=false` — all four resets present; new secret correctly restarts the monotonic step space.
3. **Monotonic confirm byte-exact** (:895-913): `(last_otp_step is null or last_otp_step < p_app_verified_otp_step)` — strict advance, replay dead; `mfa_verified` set only in the confirm path, never at enrollment. Transitional semantics correct: unconfirmed enrollment inert.
4. **Default-deny census byte-exact**: registry rows 0225:82-85 carry `mutable_no_delete` for anonymous/contractor/management with the honest transitional rationale verbatim as quoted — the registry-vs-behavior divergence framing is byte-correct: broad grants on paper, total denial in behavior.

## Precision addition — enforcement machinery placement and self-pinning

The forced-RLS enforcement lives in **0230** (separate migration), not 0225: `mfa_enrollments` in the forced-table array at 0230:32; policy shape `create policy migration_owner_control_plane ... for all to <owner> using(true) with check(true)` — the single FOR-ALL owner-scoped policy, total default-deny for runtime roles exactly as claimed. Texture the census didn't register: **the migration self-verifies its own enforcement** — a post-application proof loop (0230:112-115) pins policyname/roles/cmd/qual byte-exactly, plus a migration-owner read-proof exercise at :213-217 that fails the migration if the policy misapplies. The enforcement is not merely declared but self-pinning at installation time — drift in the policy-creation loop would fail the migration itself. This is the same class of texture as the installation-time verification the fleet values elsewhere; worth registering in the canon anatomy of the auth control plane.

## Verdict

Dimensional PASS corroborated byte-exact at every checkable atom; probe-measured darkness atoms consistent with the byte structure (total default-deny is structurally compelled by single-owner-policy + force-RLS composition). The one inherited residual (app-tier OTP step trust) is honestly registered in both lanes — single genus, already atomed in the ceremony plane.

Scope honesty: static byte verification; probe rows rest on security-reviewer's execution, consistent with byte-compelled outcomes.
