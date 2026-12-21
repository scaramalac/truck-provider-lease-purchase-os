# Compliance Canon Review — Security/RLS/RBAC Documentation Semantics Repair

Date: 2026-12-18 UTC
Lane: compliance — legal/canon steward, evidence-only
Reviewed integration canon through: `97fb1225d6d850b395f58ccc68ac993264756bb9`
Reviewed commit: `2b3d75b83d6f62e901f0ca878ee1f081a92db5e8` — `docs(technical-writer): correct security/RLS/RBAC semantics`
Parent commit: `f6693447d6f52282eb8d8123d7532018a0400d7b`
Requirement row: `P11-032` — Security/RLS/RBAC
Compact mechanical probe: `probe-security-rls-rbac-docs-review.py`
Probe result: **53/53 checks passed**, exit `0`
Review type: interim manual documentation review for docs changes outside `lane-evidence/` under the freeze-classifier doctrine
Not legal advice; not a production security approval.

## 1. Verdict

**PASS as documentation-truth repair.** The repaired `P11-032` row is materially more accurate than the prior stale row. It correctly keeps the requirement `Partially implemented` and release-candidate-blocking while distinguishing implemented synthetic/governed security machinery from the production security controls that remain absent.

This verdict is narrow. It does **not** approve the security architecture, RLS/RBAC posture, authentication system, document-security posture, webhook posture, or production deployment readiness. It determines only that the reviewed documentation correction truthfully describes the implementation and validation boundary at the reviewed commit.

## 2. Exact reviewed scope

Canonical LF identities independently recomputed at the reviewed commit:

| Path | Canonical LF SHA-256 | Bytes | Lines |
|---|---|---:|---:|
| `docs/PHASE11_REQUIREMENTS_TRACEABILITY.md` | `a746d12cb6e0757250c6edf14965a9ffaa6d00d92d1467f1456f15c3a8fa6241` | 52,788 | 66 |
| `docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv` | `5ec5c313a569e5de5c7a86b0a50c524755b79e532538f05a43ab056c345fce97` | 173,087 | 176 |
| `lane-evidence/technical-writer/security-rls-rbac-semantics-repair-2026-12-18.md` | `5f2e978a69d71fe77227a5b00f5db12b35abfef2d3b2bcf62c2a59af20a8fb2c` | 14,029 | 125 |

The commit changed exactly those two documentation files plus its lane-evidence artifact. It touched zero files under `app/`, `lib/`, `db/`, `tests/`, `scripts/`, `legal-package/`, or `docs/evidence/`.

The `P11-032` row is unchanged at reviewed head `97fb1225d6d850b395f58ccc68ac993264756bb9`. There is zero controlled implementation drift between the reviewed commit and that head in `app/`, `lib/`, `db/`, `tests/`, `scripts/`, `legal-package/`, or `docs/evidence/`.

Aggregate classification totals remained exact at both parent and commit: 175 requirements, 84 `Implemented but not independently verified`, 54 `Partially implemented`, and 5 `Missing`.

## 3. Independent implementation findings

### 3.1 Actor lanes and controlled credentials — corroborated

Compliance independently verified:

1. `withDbContext` selects separate management, contractor, system, and anonymous/default connection strings. Management, contractor, and system lanes require their distinct environment variables; the anonymous lane uses `DATABASE_URL_ANONYMOUS` when present and otherwise the baseline `DATABASE_URL` runtime credential.
2. After beginning a transaction, `withDbContext` sets `app.organization_id`, `app.contractor_id`, and `app.user_id` as transaction-local values, then calls `public.app_actor_type()` and rejects a mismatch between the registered database role's actor class and the requested lane.
3. Migration `0223` derives actor class from `current_user` through `runtime_actor_role_policy`. The mutable `app.actor_type` GUC is no longer database authority input. Runtime actor roles must be distinct and must not be members of one another.
4. Request-serving environment validation fails closed if `DATABASE_URL_SYSTEM` or `MIGRATION_DATABASE_URL` is present, including when present-but-empty in the committed test coverage.
5. The request-path direct `systemDb` inventory is ratcheted to the single controlled audit fallback exception in `lib/audit.ts`. The exception is explicitly bounded to controlled-system/nonrequest use; management/contractor no-client audit insertion uses `audit_insert_scoped` through actor lanes, and request-runtime system/anonymous no-client audit call sites are required to remain zero.

The documentation's correction from broad “credential compartmentalization incomplete” language to the narrower remaining gaps is therefore truthful.

### 3.2 Authentication, session revocation, and MFA — corroborated as governed synthetic machinery

Compliance independently verified:

1. Migration `0225` implements governed security-definer password-login begin/complete functions. Missing, inactive, malformed, throttled, or wrong-password paths collapse to empty/generic results rather than disclosing which branch failed; failure evidence is inserted into `auth_login_attempts`.
2. Login challenges are one-time and time-bounded. Session rows store token hashes, expiry, MFA state, and selected-organization context.
3. `auth_claim_password_reset` revokes existing unrevoked sessions for the reset user. `admin_revoke_user_sessions` is tenant-authorized, writes audit evidence, and is registered as a management-only governed function; `admin_session_inventory` exposes no token hashes.
4. MFA enrollment replacement/confirmation is governed. The database consumes an application-tier asserted OTP step monotonically and expressly does not independently verify TOTP possession.
5. Migrations `0024`/`0025` make non-contractor role assignment trigger mandatory MFA and mark active sessions unverified, forcing re-verification.
6. Migration `0230` enables and forces row-level security on the named auth/session/identity/RBAC target tables, with migration-owner policies and management reference reads where applicable.
7. Committed conformance tests cover generic wrong-password behavior, one-time challenge consumption, expired/revoked session resolution, repeat revocation, OTP replay rejection, permission provenance, unauthorized admin denial, exact target-user revocation, and governed inventory rendering.

The prior row's unqualified statement that session-revocation hardening remained incomplete was stale. The repaired row correctly says session revocation and actor-credential separation are implemented in governed form while keeping production/managed-security gaps open.

### 3.3 RLS and contractor signing write isolation — corroborated with continuing transitional exceptions

Compliance independently verified:

1. Migration `0224` implements controlled contractor consent, begin, complete, and decline functions. Those functions validate contractor actor class, organization/contractor/user context, owning contractor/session identity, envelope/recipient state, package intent, expiry, and sequential-order prerequisites where applicable.
2. Direct writes to signing projection tables are trigger-denied for contractor/anonymous request actors; controlled security-definer functions perform ceremony writes.
3. The reviewed contractor write-path matrix leaves only `audit_events`, `evidence_references`, and `performance_access_logs` as legitimate direct contractor append-only evidence inserts. Other trigger-protected evidence tables are read-only for contractor/anonymous request actors; anonymous has no direct evidence insert path in the reviewed inventory.
4. Signing-ceremony projection rows are read-only to contractor/anonymous request actors.
5. Migration `0225` expressly preserves ordinary business tables as transitional `legacy_mutable` rows pending per-table least-privilege classification. This is a decisive remaining blocker, not a completed least-privilege posture.
6. Tenant, contractor, and user identifiers remain transaction-local database-client inputs set inside an authenticated actor credential. They are application-controlled defense-in-depth and consistency inputs, not a database-authenticated tenant boundary.

The repaired row's distinction between signing-write isolation and broad transitional business-table access is accurate.

### 3.4 Document storage, download authorization, and artifact headers — corroborated within nonproduction boundaries

Compliance independently verified:

1. Upload validation enforces allowed type, size, extension/content-type consistency, and content-signature heuristics. The local scanner returns `clean`, `suspicious`, or `infected`; suspicious/infected material is quarantined or denied at download.
2. The storage backend is `LocalPrivateObjectStorageBackend`; any non-`local_private_development` backend value fails closed as an unconfigured adapter boundary. Objects are written under restrictive local file modes and keyed by organization/random object name.
3. Upload records SHA-256 and scan evidence, compares stored/object hashes, and deletes uncommitted objects on mismatch or failed metadata recording.
4. Download requires session/MFA state, tenant plus permission or contractor authorization, purpose-bearing contractor visibility, clean/not-required scan state, and no quarantine. It rehashes the object before streaming, runs controlled-export governance before byte generation/streaming, records export and audit evidence, and returns `private,no-store` plus `nosniff` headers.
5. Legal HTML/DOCX/PDF/redline/package routes and the global proxy carry restrictive cache/frame/CSP/referrer/permissions/opener/content-type protections.

This is not production object storage, versioning, retention/legal hold, or production malware scanning. The repaired row says exactly that and does not overclaim.

### 3.5 Synthetic signature webhook controls — corroborated, but not edge/WAF protection

Compliance independently verified:

1. The webhook route reads a bounded body, derives a rate-limit key through trusted-forwarded-client logic, hashes that key, and invokes governed database functions for fixed-window rate consumption, endpoint configuration resolution, and ingest.
2. Migration `0227` implements database-backed fixed-window counting, exact endpoint configuration resolution, database-recomputed HMAC comparison, freshness/required-field validation, dedupe, quarantine-cap logic, redacted headers, and metadata-only retention for quarantined payloads.
3. The route contains no `systemDb` use.
4. Committed tests cover invalid signatures, stale timestamps, malformed bodies, dedupe, quarantine cap/purge boundaries, exact endpoint resolution, fixed-window behavior, anonymous no-direct-table-access, concurrent counting, and oversized-body metadata-only quarantine.

These controls are narrow synthetic webhook protections. They are not a general edge/WAF/DDoS control, and the repaired row correctly refuses to treat them as one.

### 3.6 Embedded-session expiry boundary — corroborated

`expireEmbeddedSigningSessions` exists in lifecycle operations and completion paths independently reject expired sessions. Compliance's exact source scan found the helper only at its definition in `app/`, `lib/`, and `scripts`; no application route, scheduler, cron job, or production invocation exists. The only committed caller remains test code. The row's residual warning about missing embedded-session expiry invocation is accurate.

## 4. Validation evidence assessment

The repaired row accurately names committed positive evidence while preserving negative coverage boundaries. Compliance verified the following test facts by exact source inspection:

- `runtime-actor-identity.test.ts` covers contractor actor-GUC spoofing, mismatched pool/credential rejection, absence of mutable actor-GUC reads in active public functions/policies, separated role mappings, privilege attributes, and migration-owner exclusion.
- `auth-control-plane-foundation.test.ts` covers generic governed login failure without returned password hashes, reset claims revoking sessions, and monotonic MFA-package consumption without claiming database-verified TOTP.
- `cut-core-auth-conformance.test.ts` covers expired/revoked session resolution, repeat revocation, wrong-MFA/valid-step/replay behavior, and permission provenance.
- `admin-users-cut-conformance.test.ts` covers unauthorized session-revocation denial, exact authorized target-user revocation, and governed inventory rendering.
- `contractor-signing-isolation.test.ts` covers real-role privilege alignment, anonymous write denial, unrelated evidence-table denial, controlled contractor completion, completion-evidence freezing, and concurrent completion serialization.
- `signature-webhook-control-plane.test.ts` covers rate limiting, exact endpoint resolution, invalid signatures/stale timestamps/malformed bodies, quarantine, and oversized-body nonretention.
- `document-access-boundary.test.ts` and `document-security.test.ts` cover tenant/contractor/permission denial boundaries, quarantine classification, and private/no-store legal artifact behavior.
- `request-system-credential-inventory.test.ts` ratchets the exact post-CUT request-path `systemDb` inventory and zero request-runtime system/anonymous audit fallback call sites.

No committed test proves production object storage/versioning/retention/legal hold, production malware scanning, managed authentication or secret ownership/rotation, general edge/WAF/DDoS behavior, database-authenticated tenant binding, least-privilege classification for every ordinary business table, embedded-session expiry invocation, or real production credential isolation. The repaired documentation says so.

## 5. Newline-provenance caveat

The technical-writer artifact says both edited documentation files remained uniform CRLF. That is not accurate as a committed-blob statement:

- the committed `docs/PHASE11_REQUIREMENTS_TRACEABILITY.md` blob is LF-only: zero CR bytes and 66 LF lines;
- the committed `docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv` blob is uniform CRLF: 176 CRLF sequences;
- the technical-writer lane-evidence artifact is LF-only.

Windows working-copy conversion can make a worktree differ from committed bytes. This does not alter the substantive row-truth verdict because Compliance independently verified the facts, but future validation claims must identify raw working-tree bytes, committed raw bytes, and canonical LF bytes distinctly.

## 6. Validation performed for this review

Compliance produced and ran `lane-evidence/compliance/probe-security-rls-rbac-docs-review.py`. The compact probe independently checked exact commit identity, changed-path scope, canonical artifact identities, aggregate classification counts, row persistence, zero controlled implementation drift, row semantic needles, actor-lane implementation, controlled-credential exclusion, auth/session/MFA machinery, forced RLS, contractor write isolation, transitional `legacy_mutable` posture, document storage/download controls, webhook controls, expiry invocation absence, test evidence shape, newline provenance, and production-boundary negatives.

Result: **53/53 checks passed**, exit code `0`.

Compliance also independently reran static documentation validation at the reviewed-head working tree:

- `npx vitest run tests/unit/phase11-legal-manifest.test.ts tests/unit/phase12-traceability.test.ts` — 2 test files passed, 31/31 tests passed, exit `0`;
- `npx tsx scripts/validate-phase12-traceability.ts` — passed, 175 requirements, with 84 `Implemented but not independently verified`, 54 `Partially implemented`, 5 `Missing`, 29 `Awaiting legal or professional approval`, 2 `Blocked by an external dependency`, and 1 `Awaiting management approval`, exit `0`.

Compliance did not rerun database-backed unit tests or browser tests for this documentation review. Those tests are cited as committed evidence, not re-executed evidence.

## 7. Canon assessment

The correction is canonically important because it prevents four distinct overreadings:

1. transitional broad table privileges must not be misread as least-privilege completion;
2. transaction-local tenant/contractor/user GUCs must not be misread as database-authenticated tenant identity;
3. local private filesystem storage and heuristic scanning must not be misread as production object storage or production malware scanning;
4. narrow synthetic webhook throttling must not be misread as edge/WAF/DDoS protection.

It also prevents the opposite underreading: migration `0225` through `0231` did materially implement governed auth/session/MFA/admin machinery and forced-RLS control-plane hardening, and migration `0224` did materially narrow contractor signing writes. The row now acknowledges both sides of the boundary.

## 8. Residual canon requirements

The following remain open implementation/evidence requirements. They are correctly documented release blockers, not defects in the documentation repair.

1. **SEC-DOC-R1 — least-privilege classification incomplete.** Ordinary business tables retain broad transitional `legacy_mutable` privileges and require exact per-actor/per-table classification before production authorization.
2. **SEC-DOC-R2 — tenant identity is not database-authenticated.** Tenant/contractor/user scope remains transaction-local client input inside an authenticated actor credential.
3. **SEC-DOC-R3 — managed identity/secrets absent.** Managed authentication/identity, secret ownership, rotation, and immutable environment identity remain unimplemented/unproven.
4. **SEC-DOC-R4 — production object controls absent.** Production private object storage, versioning, retention/legal hold, and production malware scanning remain absent.
5. **SEC-DOC-R5 — edge protection absent.** General edge/WAF/DDoS rate limiting remains absent; webhook fixed-window limiting is narrow application/database protection only.
6. **SEC-DOC-R6 — embedded expiry is not operational.** No scheduler/job/route invokes expiry processing even though completion rejects expired sessions.
7. **SEC-DOC-R7 — migration-owner compensating controls unresolved.** Migration-owner authority and compensating controls require separate production security treatment.
8. **SEC-DOC-R8 — independent production validation absent.** Committed synthetic/unit/browser evidence is not independent production security validation.
9. **SEC-DOC-R9 — newline-provenance discipline.** Future evidence must label raw working-tree bytes, committed raw bytes, and canonical LF bytes distinctly.

## 9. Boundary

This review is additive Compliance evidence. It modifies no product code, migration, schema, test, script, legal source, generated legal document, database state, production configuration, or controlled evidence input. It does not authorize implementation, migration, security bypass, production deployment, production signing, production export reliance, production object-storage reliance, database mutation, legal redlining, generated-document revision, or legal sufficiency. It does not close C-1/C-2/C-2A/H-0, any contract-generation re-landing blocker, any release-candidate blocker, or any counsel/security-review requirement.
