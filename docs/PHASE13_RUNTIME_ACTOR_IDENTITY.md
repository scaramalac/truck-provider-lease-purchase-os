# Phase 13 role-derived runtime actor identity

Status: synthetic enforcement lane implemented by migration `0223_role_derived_actor_identity.sql`. This document is operational/design evidence only; it does not authorize production activation, credential issuance, deployment, or real financial/legal operations.

## Enforcement model

Actor class is no longer read from the mutable `app.actor_type` GUC. Migration `0223` redefines `app_actor_type()` to resolve `current_user` through the migration-maintained `runtime_actor_role_policy` table:

| Actor class | Synthetic database role default | Intended lane |
|---|---|---|
| `anonymous` | `lpos_runtime_anonymous` | low-privilege pre-tenant request lane |
| `management` | `lpos_runtime_management` | authenticated management request lane |
| `contractor` | `lpos_runtime_contractor` | authenticated contractor portal lane |
| `system` | `lpos_runtime_system` | controlled system lane only |
| `system` | migration owner, recorded as `current_user` during migration | migration/controlled deployment lane |

Role names are not hard-coded into application code. `scripts/migrate.ts` derives environment-specific role names from `DATABASE_URL`, `DATABASE_URL_MANAGEMENT`, `DATABASE_URL_CONTRACTOR`, and `DATABASE_URL_SYSTEM` and exposes them transaction-locally to migration `0223`; when unset, the canonical synthetic names above are used. Runtime roles must exist before migration because PostgreSQL role creation is infrastructure-owned rather than schema-owned.

Runtime actor roles are separate login roles without superuser, bypass-RLS, database-creation, role-creation, or replication attributes. Migration `0223` fails if any runtime role carries one of those attributes or if any runtime role/the migration owner is a member of another. `app_actor_type()` also fails closed to anonymous when a non-migration `current_user`/`session_user` mismatch indicates `SET ROLE` confusion, so role membership cannot become an authority-transfer path. `set_config('app.actor_type', ...)` now has no effect on database authority checks. SECURITY DEFINER functions execute as their migration-owner role and therefore remain part of the controlled system trusted computing base; direct execution is still governed by the role-aware function registry.

## Runtime connection topology

`withDbContext` still accepts the existing `ActorContext` shape, so call sites did not require a broad contract rewrite. Internally, `actorType` now selects a credential/pool instead of writing authority into a mutable GUC:

- management contexts require `DATABASE_URL_MANAGEMENT`;
- contractor contexts require `DATABASE_URL_CONTRACTOR`;
- system contexts require `DATABASE_URL_SYSTEM` and are intended for controlled lanes only;
- anonymous contexts use `DATABASE_URL_ANONYMOUS` when present, otherwise the default anonymous `DATABASE_URL`.

After connecting, `withDbContext` verifies that `app_actor_type()` matches the requested lane and rolls back instead of trusting a mismatched pool. Organization, contractor, and user GUCs remain transaction-local scoping inputs inside the authenticated actor class; they are no longer the source of actor-class authority.

## Audit transaction connection boundary

Audit evidence must never cross connections within one logical transaction. When code is already inside `withDbContext`, `systemDb`, or any helper flow executing on their transaction client, `auditLog` must receive that same explicit client so the audit row commits or rolls back with the surrounding work and uses the same audit-chain advisory-lock scope. This rule includes indirect helper flows: a helper that writes audit evidence inside a caller transaction must accept/require the caller client and pass it through rather than calling bare `auditLog`.

The bare separate-connection fallback is not a nested-transaction mechanism. It remains only for request-runtime audit writes outside any surrounding logical transaction, where the governed caller-class insertion can safely use its own connection, or for legitimate controlled system-job audit behavior outside request runtime. Crossing from an active transaction to that fallback can block audit-chain serialization and can split atomic evidence across commit boundaries.

## Registry transition semantics

Migration `0223` evolves the integrated `0221` registries in place:

1. `runtime_table_privilege_policy` becomes `(table_name, actor_class)` aware. Existing rows become the management row and are copied unchanged to contractor, system, and anonymous rows for transition.
2. `runtime_security_definer_function_policy` gains explicit `allow_management_execute`, `allow_contractor_execute`, `allow_system_execute`, and `allow_anonymous_execute` columns.
3. Existing `allow_runtime_execute` values are copied to all four successor classes. This preserves monolithic-runtime application functionality during credential cutover; it is not intended as the final least-privilege shape.
4. Future migrations must populate explicit per-actor rows/columns in the same migration that introduces a governed table or SECURITY DEFINER function. Missing mappings remain fail-closed.

`align_runtime_privileges` is replaced atomically in the same migration and now resolves the target role through `runtime_actor_role_policy`. Migration `0223` aligns all registered non-migration actor roles in the migration transaction. `scripts/migrate.ts` also re-aligns registered roles after each migration batch before commit, closing the window in which a newly added SECURITY DEFINER function would otherwise keep default PUBLIC execute privilege.

## Required bootstrap sequence

CI and synthetic bootstrap must provision database roles before running migrations:

```bash
# the provisioning script loads actor-specific database URLs from .env and .env.operations
python3 deploy/scripts/provision-runtime-roles.py
npm run db:migrate
npm run db:migrate
```

`provision-runtime-roles.py` requires a controlled `PROVISIONING_DATABASE_URL` or `POSTGRES_ADMIN_DATABASE_URL`, derives role usernames/passwords from actor-specific database URLs, creates or updates the four least-privilege login roles, explicitly strips dangerous role attributes, and prints no credential material. The GitHub Actions CI workflow performs this sequence explicitly before `npm run db:migrate` and then verifies representative least-privilege boundaries for each actor credential.

For staging, `deploy/scripts/grant-runtime-access.sh` aligns every registered request/controlled role through the migration-owned registry rather than embedding per-table SQL in shell. `staging-smoke.sh` checks representative privileges for every configured actor credential.

## System-lane confinement status

The database actor-class enforcement is active, but synthetic request-lane system usage is not fully eliminated yet. Current synthetic auth/audit/admin/signature flows still use `systemDb` in request-adjacent code, and contractor signing redesign and write isolation are reserved for migration `0224`. Therefore:

- `.env.staging.example` and `.env.production.example` intentionally exclude `DATABASE_URL_SYSTEM` from the long-running runtime contract;
- `deploy/scripts/validate-environment.sh` now defaults to request-serving validation and hard-fails if `DATABASE_URL_SYSTEM` or `MIGRATION_DATABASE_URL` is present, even when empty, while its explicit `controlled-operations` lane may retain those job-only credentials;
- `deploy/env/staging-operations.env.example` carries `DATABASE_URL_SYSTEM` only as a controlled job value;
- request-server startup now fails closed if `DATABASE_URL_SYSTEM` or `MIGRATION_DATABASE_URL` is present in its own process environment, including empty values; staging-like production-server attestation writes machine readiness/environment-absence evidence without credential values, while any future real deployed-environment attestation remains tied to approved nonproduction deployment evidence.

This is a deliberate incremental boundary: `0223` removes mutable actor spoofing and separates credentials/pools, but it does not yet claim complete request-env system-credential extraction.

Current synthetic system-lane inventory for follow-up classification/reduction:

| Surface | Current reason | Follow-up lane |
|---|---|---|
| `lib/actions/admin-users.ts` | invitation acceptance and password-reset bearer-token claims | narrow anonymous claim functions |
| `lib/actions/auth.ts`, `lib/auth/session.ts` | pre-tenant authentication/session context | anonymous/session-scoped lane reduction |
| `lib/audit.ts` | fallback audit insert when no caller transaction is available | caller-class audit insertion where possible |
| `app/select-organization/page.tsx` | pre-selection organization discovery | anonymous/membership-scoped lane |
| `app/api/webhooks/signature/[provider]/[organizationId]/route.ts` | signature-provider ingest | authenticated ingest worker or narrow security-definer ingest function |

## Remaining production-release blockers

1. Contractor write isolation and least-privilege per-class table grants remain transitional and must be narrowed in the approved `0224` lane.
2. System-lane call-site reduction/extraction is incomplete as described above.
3. Organization, contractor, and user GUCs remain client-settable transaction-local scoping inputs inside an authenticated actor class. Cross-tenant rebinding within the management class is still application-enforced defense-in-depth rather than a database-authenticated tenant boundary; SaaS tenant-isolation hardening is a separate follow-up control lane.
4. The mutable database-level `app.environment` restore identity limitation documented in the infrastructure architecture remains unresolved.
5. The migration owner remains inherently powerful because it owns schema objects; compensating evidence/audit-chain controls are outside this lane.

## Focused validation

The lane adds `tests/unit/runtime-actor-identity.test.ts`, which verifies that:

- each actor credential keeps its role-derived class even after attempting `set_config('app.actor_type','system',true)`;
- a mismatched pool/credential is rejected rather than trusted;
- active public functions and policies no longer read `current_setting('app.actor_type', ...)`;
- all four runtime lanes are registered;
- immutable table privilege policy covers every successor actor class;
- migration `0223` preserves documented monolithic execute backfill semantics;
- the migration owner cannot be aligned as a serving runtime lane.
