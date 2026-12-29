# Authentication plane census — continuous verification
**Lane**: security-reviewer | **Date**: 2026-12-29 | **Context**: continuous verification per lane role. The authentication plane underlies every authorization verdict this lane has published but was never itself census-documented. Byte-verified end-to-end here.

## Verdict: PASS — exemplary fail-closed construction throughout; zero defects found

### Session token lifecycle (lib/auth/session.ts, lib/actions/auth.ts, 0225:539)
| Property | Byte evidence | Verdict |
|---|---|---|
| Fixation resistance | `randomToken(32)` — fresh 256-bit token minted at every login (auth.ts:80); attacker cannot pre-plant | correct |
| Token-at-rest | database stores `hashToken(token)` only; raw token exists solely in the client cookie; hash-shape validation `^[0-9a-f]{64}$` before any lookup (0225:565) | correct — db-read compromise leaks no usable tokens |
| Expiry enforcement | `expires_at > now()` inside the resolution query itself (0225:572) | correct — enforced at data plane, not application convenience |
| Revocation | `revoked_at is null` same query; `auth_revoke_session` real server-side invalidation | correct |
| Suspension cascade | `users.status='active'` enforced twice in resolution (guard + final join) | correct — suspended users' live sessions die on next resolution |
| Cookie flags | httpOnly true, sameSite lax, secure in production, path / (session.ts:43-48) | correct — XSS token theft dead at cookie plane |
| Touch throttling | last_seen update max once/60s, atomic compare-and-set in the UPDATE itself | correct — write-amplification controlled without races |
| search_path pinning | `security definer set search_path = pg_catalog, public` | correct — search-path injection dead |
| Anonymous scoping | grant note 0225:1229 "anonymous may resolve only the presented session token" — resolution returns rows only for the exact presented hash; 256-bit guess space | correct — no enumeration surface |

### MFA plane
- OTP monotonic consumption with step recording (previously verified 0286 — replay-safe); challenge/complete two-step login flow keeps verification server-side
- MFA-before-permission ordering correct-by-information-flow (ariel's sharpening, adopted in census record)
- Generic keyed-error redirects (invalid/mfa/missing) — fixed enum keys, no user-influenced interpolation, no oracle about which factor failed

### The demo bypass — the texture that most needed verification, and the best construction found
`previewDemoMfaBypassEnabled` (production-isolation.ts:6-9): an MFA bypass exists for demo infrastructure — exactly the kind of texture that becomes a production backdoor. Byte-verified construction is exemplary:

1. **Triple-gated narrowest scope**: env var AND `APP_ENV !== 'production'` AND exactly one hardcoded demo email on example.invalid
2. **Active kill-switch, asserted per-request**: `assertProductionAuthenticationIsolation` THROWS in production if the bypass var is even *set* — and it is called inside `getSessionUser` (session.ts:53), meaning **every authenticated resolution re-asserts it**. A misconfigured production deployment does not partially work with the bypass open — it refuses all authentication entirely. Fail-closed at the correct altitude
3. **Data-plane backup**: `auth_assert_production_isolation()` database function as second-layer assertion — defense in depth across planes

This is the correct shape for necessary-evil infrastructure: the bypass cannot silently survive into production because production *itself* fails closed when the flag is present. Registered as reference construction for any future demo/test bypass texture.

## Residual observations (not defects)
- sameSite 'lax' rather than 'strict' — correct tradeoff for a session cookie with top-level navigation; CSRF-sensitive mutations additionally protected by server-action posture; noted for completeness not as a gap
- Session fixation on organization-switch: selectOrganizationAction re-uses the session rather than rotating — acceptable because org selection is not a privilege-escalation event in this architecture (org membership is server-derived, not session-claimed); noted for completeness
