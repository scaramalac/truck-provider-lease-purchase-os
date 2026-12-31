# Security Reviewer — Session-Revocation/Incapacitation Plane Census (2026-12-30)

**Verdict: PASS — per-request live revalidation at every layer; zero bypass paths; credential-change revocation correct. One informational registration.**

## The architecture — nothing is snapshotted that shouldn't be

| Incapacitation event | Propagation | Byte evidence |
|---|---|---|
| User deactivation | **Immediate at next request** — `auth_resolve_session` requires `u.status='active'` per resolution; zero rows returned otherwise | `auth_resolve_session` body: `not exists(select 1 from users u where u.id=v_session.user_id and u.status='active')` → return |
| Password reset claim | **ALL user sessions revoked at claim time** — `update auth_sessions set revoked_at=now() where user_id=...` inside `auth_claim_password_reset` | function body byte-verified |
| Role revocation | **Live per-request** — `auth_session_access_context` queries `user_roles ... revoked_at is null` at every context resolution; no permission snapshot in the session | function body byte-verified |
| Org-membership removal | **Live per-request** — `membership_status='active'` filter; deactivated membership drops the org from `organization_ids`; zero memberships → empty context | same function |
| Contractor portal suspension | **Live per-request** — `portal_status='active'` filter in contractor_ids derivation AND actor_hint classification | same function |
| MFA-requirement enablement | **Live** — `mfa_required` read from users table per resolution; session-snapshotted `mfa_verified` then forces the interstitial at the layout plane (correct composition: requirement live, verification per-session) | `auth_resolve_session` return projection |

## Structural positives

1. **Actor class itself is live-derived**: `auth_session_access_context`'s actor_hint recomputes from current roles per request — role revocation doesn't just drop permissions, it reclassifies the principal's actor type immediately. The RLS-plane actor resolution and the application-plane permission resolution share the same live derivation — no drift window between them
2. **Zero bypass paths**: no application code touches `auth_sessions` directly — every resolution flows through the governed functions (`grep` census: zero hits outside the inventory). `auth_session_user_id` — the innermost primitive — carries the same `status='active'` + `revoked_at is null` double-check
3. **Admin revocation is governed**: `admin_revoke_user_sessions` executes tenant-authorized with audit evidence inside the function (CUT inventory 621) — the incapacitation power itself is inside the governance plane
4. **Token hygiene at edges**: tokens hashed at rest (`hashToken` before any DB touch), hex-format validation before lookup (`^[0-9a-f]{64}$` — injection-proof by construction), cookie flags correct (httpOnly, sameSite=lax, secure-in-production)

## Informational registration (not a finding)

**No idle-timeout enforcement**: `last_seen_at` is tracked (touch-throttled at 60s granularity — itself correct write amplification hygiene) but nothing expires sessions on inactivity; only the hard `expires_at` cap applies. For the protected-party population (contractors on shared machines) an idle timeout is a reasonable hardening candidate — registered as enhancement, not defect: hard expiry exists, revocation machinery is complete, and the absence doesn't weaken any existing control.

## Methodology note

Byte-verified rather than probe-verified by necessity: session minting is RLS-refused for runtime lanes (verified in the MFA census — injection-depth forgery dead at that very link), which means the probe lane cannot construct the test fixture. The byte evidence is unusually strong compensation: the checks are in the resolution path itself (single-path architecture — no alternative resolution route exists to probe against), making byte-verification near-conclusive. The one thing bytes cannot show — a future parallel resolution path — is exactly what the zero-direct-access grep census addresses.
