# Phase 13 authentication control-plane foundation

Status: synthetic AUTH-A schema foundation implemented by migration `0225_auth_control_plane_foundation.sql`. This document is design/validation evidence only; it does not authorize production deployment, credential issuance, contractor activation, settlement posting, escrow movement, or real financial/legal operations.

## Scope boundary

`0225` is additive registry evolution, one new function-internal login-challenge table, governed authentication/identity functions, and machine-enforced privilege-registry completeness. It intentionally does **not** implement the broad CUT application cutover and does **not** implement AUTH-B request-environment enforcement; those remain separate controlled integration slices. The single security-adjudicated exception is the production-isolation guard, whose synthetic-identity detection is cut over to the new narrow attestation function.

MFA verification assurance remains application-tier-bound and is a named production blocker. Database functions enforce account/session state and monotonic OTP-step consumption only; they do not independently prove TOTP possession. MFA secret values are opaque versionable packages so a later reviewed encryption/key-custody design can replace internals without route redesign.

## Dependency evidence and authoritative transition constraint

Security's authoritative correction is that anonymous `no_access` on existing auth/session/identity tables is AUTH-B-only after CUT. Direct anonymous request-runtime dependencies verified before implementation are:

| Surface | Direct anonymous tables before CUT |
|---|---|
| `lib/actions/auth.ts` login/MFA actions | `users`, `auth_login_attempts`, `mfa_enrollments`; session rows through `createSession` |
| `lib/auth/session.ts` | `users`, `auth_sessions`, `organization_memberships` |
| `app/mfa-setup/page.tsx` | `mfa_enrollments` |
| `app/(authenticated)/administration/page.tsx` | `roles` |

Related bearer-token claim surfaces currently use controlled system-lane fallbacks rather than anonymous direct table access: `password_reset_tokens` through `confirmPasswordResetAction`, and `auth_invitations` through `acceptInvitationAction`. `getUserContext` and organization selection also use controlled system-lane lookups for `organizations`, `contractor_users`, `user_roles`, `permissions`, and `role_permissions`. Those dependencies are CUT inputs, not a reason to make anonymous direct access the target state.

`lib/auth/production-isolation.ts` is the one adjudicated application exception in this slice: it no longer direct-queries `users`. The application retains its existing environment gate and calls anonymous-executable migration-owned `auth_assert_production_isolation()` only when `APP_ENV=production` and the preview bypass flag is off; enabled preview bypass in production remains a separate fail-closed configuration error. The function has no parameters or caller-controlled environment input, moves active `%@example.invalid` / `synthetic %` synthetic-identity detection inside the database boundary, and raises only the opaque error `production authentication isolation check failed`. The transitional `users` row remains necessary for the other direct anonymous dependencies listed above until broad CUT/AUTH-B.

Contractor auth/identity narrowing is deferred in AUTH-A because the inventory is short of exact transitive proof for every contractor-lane database callback and helper. The integrated `0224` contractor business/evidence write isolation is unchanged; this deferral applies only to auth/session/identity/RBAC tables. AUTH-B remains the enforcement slice after CUT.

## Registry completeness and transitional business-table blocker

`runtime_table_privilege_policy` now supports `legacy_mutable`, explicit transitional `mutable`, `mutable_no_delete`, `no_access`, and system-only `control_plane` in addition to the existing append/read modes. Alignment first revokes table and stale column privileges, then re-grants exactly the registered shape for the mapped actor class. It fails closed when any current or future public table lacks a row for that actor, when a registry row references a missing table/column/function, when a control-plane table uses `legacy_mutable`, or when a non-system actor uses `control_plane`.

Inventory-derived `legacy_mutable` rows preserve the pre-`0225` broad direct mutable reality for ordinary tenant-scoped business tables. Explicit `mutable` is reserved for control-plane rows with a verified current delete dependency, such as controlled synthetic MFA/reset fixture cleanup and webhook retention cleanup; it is still transitional and AUTH-B-gated. Anonymous rows are linked to the explicit machine-readable blocker `anonymous_business_table_mutable_access`; all transitional business-table rows are linked to `business_table_privilege_classification` or that anonymous-specific blocker. Per-table business classification is a required production-hardening lane before production authorization. Auth/session/identity/RBAC/throttle/control-plane tables are explicitly excluded from `legacy_mutable`.

Machine completeness exposed previously unregistered trigger-protected tables. `ancillary_service_catalog` and `ancillary_service_charge_events` are ordinary business/evidence tables, so AUTH-A preserves their pre-existing effective broad privilege shape as transitional `legacy_mutable` rather than silently narrowing a business lane. `signature_webhook_intake` is webhook control-plane state and instead receives explicit `no_access` request-runtime rows plus controlled-system transitional access.

## Representative before/after privilege matrix

“Before” is the effective integrated pre-`0225` posture for these tables: ordinary unregistered tables received broad table-level `SELECT/INSERT/UPDATE/DELETE` from role alignment, subject to existing RLS. “After” is the registry-aligned `0225` posture. `S/I/U/D` means select/insert/update/delete; `S/I/U` means delete denied; `S` means read-only; `—` means no direct table access.

| Table or class | Anonymous before → after | Contractor before → after | Management/system after |
|---|---|---|---|
| `users` | `S/I/U/D` → `S/I/U` | `S/I/U/D` → `S/I/U` | `S/I/U` |
| `auth_sessions` | `S/I/U/D` → `S/I/U` | `S/I/U/D` → `S/I/U` | `S/I/U` |
| `mfa_enrollments` | `S/I/U/D` → `S/I/U` | `S/I/U/D` → `S/I/U` | management `S/I/U`; system `S/I/U/D` transitional fixture lifecycle |
| `password_reset_tokens` | `S/I/U/D` → `S/I/U` | `S/I/U/D` → `S/I/U` | management `S/I/U`; system `S/I/U/D` transitional fixture lifecycle |
| `auth_invitations` | `S/I/U/D` → `S/I/U` | `S/I/U/D` → `S/I/U` | `S/I/U` |
| `organization_memberships` | `S/I/U/D` → `S` | `S/I/U/D` → `S/I/U` | `S/I/U` |
| `roles` | `S/I/U/D` → `S` | `S/I/U/D` → `S/I/U` | management `S`; system `S/I/U` |
| `auth_login_attempts` | `S/I/U/D` → `S/I` | `S/I/U/D` → `S/I/U` | management column-limited `S`; system `S/I/U` |
| `auth_login_challenges` | did not exist → `—` | did not exist → `—` | management `—`; system non-token column-limited `S` |
| ordinary business tables | `S/I/U/D` → `S/I/U/D` transitional `legacy_mutable` | same | same |

This matrix is intentionally transitional, not the target least-privilege boundary. CUT moves request paths onto governed functions; AUTH-B then removes request-runtime auth/identity table access and request-path system-credential dependence.

## Governed function boundary

New SECURITY DEFINER functions are registered explicitly per actor. Internal helpers such as `auth_password_matches`, `auth_session_user_id`, `auth_session_has_permission`, and `auth_insert_audit` are executable by no runtime role. Anonymous can execute only narrow login/session/claim/MFA functions plus the no-parameter production-isolation attestation. Management can execute tenant-authorized administration functions. Contractor and controlled system do not receive direct execute access to these auth functions.

Password verification validates exact 60-character bcrypt `$2a$` shape, substitutes a constant dummy hash for malformed/null/missing stored hashes, collapses malformed/no-user/wrong-password/inactive/throttled cases into externally empty login results, and never returns password hashes or token hashes. MFA ciphertext is returned only after successful password verification and only as an opaque package.

`auth_login_challenges` stores only SHA-256 challenge-token hashes, is forced-RLS control-plane state, and has no direct serving-role write access. Login challenges are consumed atomically and cannot be replayed. Session touch writes are bounded to at most one update per 60-second window.

## Remaining production blockers

1. CUT application cutover is not implemented in this slice.
2. AUTH-B enforcement, request-runtime removal of `DATABASE_URL_SYSTEM`, and readiness failure for residual request-path `systemDb` imports are not implemented in this slice.
3. Anonymous and contractor auth/identity direct table access remains transitional until CUT/AUTH-B as mandated by the security correction.
4. Ordinary business-table `legacy_mutable` classification remains open under `business_table_privilege_classification`, with anonymous direct mutable access additionally registered as `anonymous_business_table_mutable_access`.
5. MFA assurance is application-tier-bound; database OTP-step handling is state/monotonicity control, not cryptographic proof.
