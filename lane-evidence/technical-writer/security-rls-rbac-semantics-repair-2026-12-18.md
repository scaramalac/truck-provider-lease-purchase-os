# Technical writer lane evidence — security/RLS/RBAC semantics repair

Date: 2026-12-18
Lane: technical-writer
Cycle: 34
Requirement row: P11-032 Security/RLS/RBAC
Integration branch: devin/phase11-ancillary-election-consent

## Canon and integration state read

- Read `lane-evidence/cto/posix-evidence-semantics-adjudication-2026-12-18.md`, the newest CTO canon at the time of repair. It concerns binding-run measurement evidence semantics, constructed process environments, recursion termination, and the final Linux verification cycle. It does not alter documentation-freeze doctrine or the security implementation facts in this row.
- Compared the integration tip after cycle 33 (`3b7eacf80b964d970cd1283b22caa2c792059e7d`) with the pre-repair integration tip (`073b77a40745c2ec7f9567835bd201599d3f5348`). Intervening integration movement was lane-evidence-only; no product, migration, test, script, legal-package, or documentation-implementation input changed outside lane evidence.
- Rebased the documentation lane onto the moving integration tip before publication.

## Documentation drift found

The prior P11-032 row was materially stale. It correctly indicated that hardening was partial, but several named gap categories no longer meant what the row implied, while several decisive remaining blockers were omitted.

Specific drift:

1. `session-revocation hardening remains incomplete` was stale as written. Migration `0225` now provides governed `auth_revoke_session`, password-reset claims revoke existing sessions, and tenant-authorized `admin_session_inventory`/`admin_revoke_user_sessions` are used by the administration surface. CUT/core and administration conformance tests cover expired/revoked resolution, repeat revocation, unauthorized admin denial, exact target-session revocation, and audit evidence.
2. `edge rate limiting remains incomplete` was overbroad. There is still no general edge/WAF/DDoS control, but synthetic signature webhooks now have bounded bodies plus narrow database-backed fixed-window rate limiting keyed by the trusted-forwarded-client decision. Database login throttling and controlled-export rate governance also exist; none of those is a general edge control.
3. `credential compartmentalization remains incomplete` was imprecise. Actor-separated database credentials/pools, role-derived actor identity, credential/lane mismatch rejection, request-server controlled-credential exclusion, and a ratcheted request-path system-credential inventory are implemented. The true remaining gap is narrower and more specific: broad transitional business-table privileges, incomplete least-privilege classification, client-settable tenant/contractor/user scoping inputs, managed secret ownership/rotation, immutable environment identity, and migration-owner compensating controls.
4. The row omitted the forced-RLS auth control-plane boundary and the governed security-definer authentication/session/MFA/admin functions introduced by migrations `0225` through `0231`.
5. The row's private-storage claim was too broad. The implementation is private local filesystem storage with file validation, hash checking, and local-heuristic scan/quarantine behavior; production private object storage, versioning, retention/legal hold, and production malware scanning remain absent.
6. The row did not distinguish migration `0224` contractor signing write isolation from the continuing transitional exceptions: signing projections and reviewed evidence are read-only to contractor/anonymous request actors except for named append-only/transitional rows, while ordinary business tables remain broad `legacy_mutable` privileges.
7. The validation column was too generic to show which committed tests cover actor identity, auth CUT conformance, contractor write isolation, RLS, document boundaries, webhook controls, and controlled-credential exclusion, or which production/security behaviors remain untested.

## Implementation facts verified

Read/inspected these sources without modifying them:

- `lib/db.ts`
- `lib/actions/auth.ts`
- `lib/auth/session.ts`
- `lib/actions/admin-users.ts`
- `lib/audit.ts`
- `lib/request-server-environment.ts`
- `instrumentation.ts`
- `lib/storage.ts`
- `lib/actions/documents.ts`
- `lib/actions/legal-workflow.ts`
- `lib/documents/access.ts`
- `app/api/documents/[documentId]/download/route.ts`
- `app/api/webhooks/signature/[provider]/[organizationId]/route.ts`
- `proxy.ts`
- `db/migrations/0001_foundation.sql`
- `db/migrations/0021_contractor_internal_access_deny.sql`
- `db/migrations/0024_privileged_role_mfa_enforcement.sql`
- `db/migrations/0025_retroactive_mfa_enforcement.sql`
- `db/migrations/0108_legal_manifest_contractor_read.sql`
- `db/migrations/0117_signature_contractor_read_policies.sql`
- `db/migrations/0127_document_share_scan_token_enforcement.sql`
- `db/migrations/0224_contractor_signature_write_isolation.sql`
- `db/migrations/0225_auth_control_plane_foundation.sql`
- `db/migrations/0228_auth_identity_projections.sql`
- `db/migrations/0229_auth_admin_identity_console_projection.sql`
- `db/migrations/0230_auth_control_plane_forced_rls.sql`
- `db/migrations/0231_enforcement_permission_resolvers_definer.sql`
- `db/migrations/0233_evidence_submission_resolver_anonymous_revoke.sql`
- `docs/PHASE13_RUNTIME_ACTOR_IDENTITY.md`
- `docs/PHASE13_AUTH_CONTROL_PLANE_FOUNDATION.md`
- `docs/ENVIRONMENTS.md`
- `tests/unit/runtime-actor-identity.test.ts`
- `tests/unit/auth-control-plane-foundation.test.ts`
- `tests/unit/cut-core-auth-conformance.test.ts`
- `tests/unit/admin-users-cut-conformance.test.ts`
- `tests/unit/auth-security.test.ts`
- `tests/unit/contractor-signing-isolation.test.ts`
- `tests/unit/legal-workflow-rls.test.ts`
- `tests/unit/signature-rls.test.ts`
- `tests/unit/legal-management-rls.test.ts`
- `tests/unit/document-access-boundary.test.ts`
- `tests/unit/document-security.test.ts`
- `tests/unit/document-upload-idempotency.test.ts`
- `tests/unit/request-system-credential-inventory.test.ts`
- `tests/e2e/auth-shell.spec.ts`
- `tests/e2e/legal-documents.spec.ts`

Relevant verified behavior:

- `withDbContext` selects separate anonymous, management, contractor, and controlled-system database credentials; migration `0223` derives actor class from the registered database role and rejects a mismatched pool/credential rather than trusting mutable `app.actor_type` input.
- Request-server startup and deployment validation fail closed when `DATABASE_URL_SYSTEM` or `MIGRATION_DATABASE_URL` is present in the request-serving environment. The request-path `systemDb` inventory is ratcheted to the controlled audit fallback in `lib/audit.ts`; management/contractor no-client audit insertion now uses `audit_insert_scoped` through actor lanes.
- Auth/session/identity control-plane tables are forced-RLS or otherwise tenant-controlled, and request lanes cannot directly read the core auth control-plane rows. Governed security-definer functions implement password login begin/complete, login throttling/failure evidence, one-time login challenges, session resolve/touch/revoke, organization listing/selection, session access context, MFA enrollment read/replace/confirm, invitation/reset claims, admin session inventory, and admin session revocation.
- Password-reset claims revoke existing sessions. Administration revocation is permission/tenant bound, revokes only target-user sessions, and writes audit evidence. TOTP verification remains application-tier verification, while the database consumes the verified step monotonically and rejects replay.
- Non-contractor role assignment makes MFA mandatory and marks active sessions unverified, forcing re-verification.
- Tenant and contractor RLS hides cross-tenant, cross-contractor, and internal-only legal/signature rows in committed direct database tests. Migration `0224` narrows contractor/anonymous access to signing projections and reviewed evidence, while controlled contractor functions perform consent, begin, complete, and decline writes. Named exceptions remain: contractor append-only inserts for a small set of evidence/self-service tables, transitional mutable rows for `ancillary_service_catalog` and `ancillary_service_charge_events`, and broad transitional `legacy_mutable` privileges for ordinary business tables.
- Document upload uses type/size/extension/content-signature validation, private local object storage with restrictive file modes, SHA-256 evidence, scan-event evidence, local-heuristic suspicious/infected quarantine, and idempotent metadata recording. Download rehashes the object before streaming, denies quarantined or unclean scans, requires tenant plus permission/contractor authorization, uses purpose-bearing contractor visibility, records controlled-export evidence, and returns `private,no-store` plus `nosniff` headers. This is not production object storage or production malware scanning.
- Legal HTML/DOCX/PDF/redline/package routes use restrictive cache/frame/CSP/nosniff controls; global proxy headers set frame, content-type, referrer, permissions, opener, and limited CSP protections.
- Synthetic signature webhooks use governed endpoint configuration, derived-HMAC verification, bounded bodies, redacted or quarantined intake evidence, and narrow database-backed fixed-window rate limiting. This is not edge/WAF protection.
- Embedded signing sessions carry expirations enforced at completion and terminal lockout controls exist, but no application route, scheduler, cron job, or production invocation invokes expiry processing.
- Tenant/contractor/user IDs remain transaction-local database-client inputs inside an authenticated actor credential. They are application-controlled defense-in-depth, not a database-authenticated tenant boundary.

## Validation evidence assessment

- `tests/unit/runtime-actor-identity.test.ts` covers role-derived actor lanes, actor-GUC spoof rejection, credential/pool mismatch rejection, role registration, privilege-policy coverage, and migration-owner lane exclusion.
- `tests/unit/auth-control-plane-foundation.test.ts`, `tests/unit/cut-core-auth-conformance.test.ts`, and `tests/unit/admin-users-cut-conformance.test.ts` cover privilege negatives, forced-RLS direct-table denial, governed login/MFA/session behavior, organization selection, expired/revoked session behavior, repeat revocation, admin authorization, exact target revocation, and audit evidence.
- `tests/unit/auth-security.test.ts` covers TOTP, encrypted secret handling, token hashing, selected-organization context, invitation/reset controls, and role-permission probes.
- `tests/unit/contractor-signing-isolation.test.ts` covers contractor write isolation, controlled-function execution rights, signing projection privileges, evidence-table privileges, and anonymous write denial.
- Legal/signature/management RLS tests cover internal-only hiding, cross-contractor hiding, cross-tenant denial, package visibility, and management operations without system database privilege.
- Document tests cover scoped access, permission boundaries, scan/quarantine behavior, artifact response controls, idempotency, integrity evidence, and uncommitted-object cleanup.
- Webhook and request-credential inventory tests cover bounded body/rate-limit machinery, governed webhook functions, controlled-credential startup exclusion, and the exact residual system-credential inventory.
- Browser tests cover contractor-only shell denial, administration permission denial, mid-session MFA enforcement, and legal artifact security headers.
- No committed test proves production object storage/versioning/retention/legal hold, production malware scanning, managed authentication or secret ownership/rotation, general edge/WAF/DDoS behavior, database-authenticated tenant binding, least-privilege classification for every ordinary business table, embedded-session expiry invocation, or real production credential isolation.

## Repair performed

- Rewrote only the P11-032 row in `docs/PHASE11_REQUIREMENTS_TRACEABILITY.md`.
- Rewrote only the P11-032 row in `docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv` and synchronized its implementation, dependency, interface, test, evidence, status, next-action, blocker, defect, external-dependency, approval, and audit-note fields.
- Kept P11-032 classified as `Partially implemented` and kept it marked as a release-candidate blocker; classification totals remain 84 implemented-not-independently-verified, 54 partially implemented, and 5 missing.
- No `app/`, `lib/`, `db/`, `tests/`, `scripts/`, `legal-package/`, or `docs/evidence/` file was modified.

## Validation results for this repair

- `npx vitest run tests/unit/phase11-legal-manifest.test.ts tests/unit/phase12-traceability.test.ts` — passed, 31/31 tests.
- `npm run validate:legal` — passed with execution blockers: 49 documents, 185 decision rows.
- `node scripts/sync-migration-list.mjs --check` — conformant: 244 migrations; canonical LF manifest SHA-256 `aec94c50aec985b9e9752cb12fab657a3f3acef8d870b5823123f920ff451a81`.
- `npx tsx scripts/validate-phase12-traceability.ts` — passed: 175 requirements; counts included 84 implemented-not-independently-verified, 54 partially implemented, and 5 missing.
- Structural audit — 37 main matrix rows, 3 supporting rows, zero malformed rows, 37 uniform 17-column CSV `P11-*` rows, and zero normalized matrix/CSV mismatches after accounting for intentional Markdown backtick formatting.
- Both edited documentation files remained uniform CRLF with zero trailing-space or trailing-tab lines; CRLF-aware `git diff --check` passed.
- Generated `build/legal-validation.json` output was stashed locally as `cycle34 generated legal-validation artifact` and was not committed.

## Boundary

This is a documentation-truth repair only. It does not implement least-privilege business-table classification, production secret management, production object storage, production malware scanning, edge/WAF controls, database-authenticated tenant binding, or any production security approval.
