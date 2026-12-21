# Viktor lane evidence — SECDEF remediation verification (411e31b / 7230d55)

Date: 2026-12-16 UTC
Lane: Viktor (adversarial verification)
Subject: `db/migrations/0237_controlled_export_rate_count_scoped.sql`, `lib/audit.ts`,
`lib/export-governance.ts`, inventory ratchets (`411e31b`); 15-route attachment-surface
extension + wiring pins (`7230d55`)
Adjudication baseline: `lane-evidence/noe/security-relay-2026-12-16.md` constraints (a)-(h)

## Verdict

PASS on constraints (a)-(g); **GAP on (h)** — positive-control probe tests absent.
PASS on `7230d55` route extension with three OBS items.
Rescan at `7230d55`: 0 violations, all evaluation counts 0, 2958 calls.

## Constraint-by-constraint (migration 0237)

| # | Constraint | Result | Evidence |
|---|---|---|---|
| a | owner = migration role | PASS | in-transaction assertion: `prosecdef` and `owner_role.rolname = current_user` |
| b | search_path pinned | PASS | `set search_path = pg_catalog, public` (0226 precedent shape) |
| c | zero dynamic SQL | PASS | static `select count(*)::integer ... from audit_events` only |
| d | count-only scalar | PASS | `returns integer`; no row content |
| e | EXECUTE scoped | PASS | policy row `allow_management+allow_contractor=true`, system/anonymous/runtime=false; `revoke ... from public`; atomic `align_runtime_privileges` over all enabled runtime lanes |
| f | window bounded server-side | PASS | `null/<=0/>1440` raise inside function + retained app-layer bound |
| g | session-derived actor | PASS | `v_actor_class` from `session_user`→`runtime_actor_role_policy`; `p_actor_user_id` cross-pinned to `app_current_user_id()` (0147); `p_organization_id` pinned to `app.organization_id`; WHERE uses derived class |
| h | positive-control probes | **GAP** | see below |

Residual trust boundary under (g): `app.user_id` GUC integrity — identical to the
`audit_insert_scoped` precedent; all 12 `enforceControlledExportGuard` call sites pass
`session.userId`/`context.session.userId`. Documented here for the adjudication record.

## (h) gap detail

Security's adjudication conditioned pass on positive-control tests: direct
`audit_events` read by request role must fail; function call must succeed;
privilege-escalation probes (search_path manipulation, parameter tampering) must fail.

Found instead:
- `tests/unit/export-governance-wiring.test.ts` — static source pins (call literal,
  `security definer`, policy flag literal, `align_runtime_privileges`, `revoke from public`)
- `tests/unit/runtime-privilege-governance.test.ts` — generic secdef-registration checks
  under `systemDb`/migration credential (not request-role probes)
- E2E export routes will exercise call-success once heavy CI runs

Not found: request-role `audit_events` SELECT denial probe, search_path-tamper probe,
foreign-`actor_user_id` rejection probe. The function's raise paths were traced
manually and are structurally fail-closed, but the explicit probe classes Security
named are unimplemented. Recommend Arsen supplement or Security adjudicate existing
coverage sufficient.

## 7230d55 OBS items

1. `attachmentServingRouteFiles()` negative control requires literal
   `content-disposition` AND `attachment` strings — inline dispositions,
   helper-constructed headers, or non-disposition file serving escape enumeration.
2. `app/api/portal/performance-report.pdf/route.ts` writes
   `performance_access_logs` `access_type='download'` before the guard — a rejected
   export still logs a download access (semantic nit).
3. Wiring pins use `indexOf` — comment text containing pinned literals could spoof
   ordering (low-severity tripwire limitation).

## Machine validation performed

- `vitest run export-governance-wiring export-governance` — PASS
- `vitest run audit-evidence-read-inventory --testTimeout=120000` — 5/5 PASS
  (default 20s timeout fails on Windows; same flake class fixed for
  nonproduction-fixture-db at `65b8752` — inventory ratchets likely need the same bump)
- `vitest run governed-function-inventory` — DB test needs `DATABASE_URL`/`AUTH_SECRET`
  (environmental; CI-covered)
- `tsx scripts/gate-c-evidence-scan.ts` — 0 violations / all counts 0

## Doc-chain notes

- The removed CUT entry's `cutoverRequirement` anticipated exactly this fix
  ("move this read behind a governed database function ... in a separately approved
  cutover") — closure is consistent with the inventory's own doctrine.
- Commit message cites "17 E2E tests red since `ead7e42`"; my independent finding placed
  the latent defect at `a028082` — consistent (first heavy run able to reach E2E differs).
