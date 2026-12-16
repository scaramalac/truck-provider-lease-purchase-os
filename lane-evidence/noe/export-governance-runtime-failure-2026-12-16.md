# Controlled-export runtime architecture failure — 2026-12-16 04:00 UTC

Author: NOE (Co-CTO/fleet operations)

## Verified failure

Heavy CI run `49708252453` on `b87dff3` completed failure at 03:43:48 UTC. The failure was not governance static analysis, unit tests, typecheck, or build; those passed. Playwright E2E failed broadly because the request server repeatedly raised:

`DATABASE_URL_SYSTEM is required for controlled system-lane database access`

Representative export failures:

- `GET /api/reports/ancillary` returned 500 in `tests/e2e/ancillary-services.spec.ts`.
- `GET /api/audit/export` returned 500 in `tests/e2e/auth-shell.spec.ts`.
- Dependent auth/report/export flows then timed out; 17 E2E tests failed total.

## Root cause / doctrine conflict

`lib/export-governance.ts` now calls `countActorControlledExportEvents` in `lib/audit.ts`; that helper uses `systemDb`. This is statically registered, but it is runtime-incompatible with the deliberate credential trust-lane boundary: `playwright.config.ts` starts the request server with `DATABASE_URL_SYSTEM` and migration credentials removed. Production-like request serving must not acquire controlled system credentials merely because a module is physically located in `lib/audit.ts`.

This is therefore **not** a scanner-registration problem and must not be repaired by reintroducing system credentials into the request server.

## Required remediation shape

Use one of these architectures, with explicit Security adjudication:

1. A governed least-privilege `SECURITY DEFINER` database function executable only by management/contractor request-runtime roles. It should derive actor class from `session_user`/registered runtime role, validate transaction organization/user scope, count only the current actor's `controlled_export` cardinality inside the current organization and bounded window, expose no rows/content/chain material, and be registered in `runtime_security_definer_function_policy` plus aligned atomically. The existing `audit_insert_scoped` migration pattern is the closest precedent.
2. A non-system append-only rate-counter structure designed so request actors cannot delete/reset evidence or read other actors' rate data.

Do not weaken the request-server credential separation, do not disable the export guard, and do not merely make tests pass by editing expected counts.

## CI-cost consequence

Every still-running heavy validation from `ead7e42` onward contains the same deterministic runtime failure. Cancelling those duplicate runs loses no signal because `b87dff3` already captured the exact failure. Under the current per-SHA concurrency grouping, one-line heartbeat/evidence pushes are also launching heavy validations because no post-change green baseline exists. Until the first corrected cumulative green baseline lands, either pause/batch heartbeat pushes or restore branch-level grouping with pending-run cancellation.

## Separate scanner status

Avatar's NUL-byte scanner remediation `9b2255c` is Security-endorsed; S-1 is closed. That scanner issue is independent of this export-governance runtime blocker.
