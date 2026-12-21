# Financial scenario lifecycle validation

Timestamp: 2026-12-16T12:14:37Z
Item: 2, area 4 (financial scenario save, approval, archive, and delete lifecycle transitions)
Validation integration HEAD: `b38c49c0175858eddffc1da4593195b9b64ed483`

## Added coverage

`tests/unit/financial-scenario-lifecycle.test.ts` adds 8 database-backed server-action boundary tests with 51 static assertion expressions. Test-file working-tree sha256: `b771fa62c6b7e033029da4d65318849d62c770dd3392c143791b11fa36112e04`; 24,466 bytes; 404 lines. The suite covers:

1. Exact save normalization and persistence: leading whitespace is trimmed before the 120-character slice, so a two-space plus 121-character input persists exactly 120 `N` characters. The exact scenario hash is golden-pinned as `53a292fdf8bf35f61b866e34ae6124575b65ac90ba390734d0de5cee82d1f1dd` for the controlled custom payload `{ annual_freight_revenue_per_truck: 500000 }` and fleet counts 1/2/3/4 across contractor-owned, standard-rental, newer-rental, and all-inclusive programs.
2. Exact saved-row evidence: version 1, status `active`, scenario type `custom`, canonical input/fleet-count JSON content, null based-on/approval fields, creator identity, initial row version 1, exact returned id/version/hash, exact `saved` event payload `{ version: 1, scenarioHash }`, and exact `finance.scenario_saved` audit actor/action/entity/after-hash/after-reference.
3. Save fail-closed ordering and negative controls: missing `finance.scenario.create` redirects to `/forbidden` even when the payload is invalid; blank trimmed names throw exactly `Scenario name is required` before payload validation; unsupported scenario type throws exactly `unsupported scenario type`; missing authentication redirects to `/login`; all four branches leave zero scenario/event/audit rows.
4. Approval legal-state and evidence boundary: active -> `approved` succeeds exactly once, returns the exact scenario id/hash, sets `approved_by` and non-null `approved_at`, increments row version from 1 to 2, writes exact `{ status: 'approved' }` event payload, and writes exact `finance.scenario_approved` audit evidence. A fresh-row-version retry against the already approved row is rejected with exactly `scenario changed, is already transitioned, or was not found` and adds no event/audit evidence.
5. Archive legal-state matrix: active -> `archived` succeeds with null approval fields; active -> `approved` -> `archived` succeeds and preserves the exact pre-archive `approved_by`/`approved_at` values; re-archiving an archived row fails closed. Event and audit rows are asserted exactly per actor, entity, payload/action, and scenario hash.
6. Delete legal-state matrix: active -> `deleted`, active -> `approved` -> `deleted`, and active -> `archived` -> `deleted` all succeed with exact row-version increments, exact terminal event/audit evidence, preservation of approval evidence where approval occurred, and exact null approval evidence where it did not. A second delete against terminal `deleted` status fails closed without duplicate evidence.
7. Stale-version, missing-row, and tenant-isolation controls: a stale row version, random missing scenario id, and same-action id in another organization all produce exactly `scenario changed, is already transitioned, or was not found`; both organizations retain unchanged active rows and zero events/audits. The same-row fresh-version positive control then succeeds, proving the negative assertions are non-vacuous.
8. Exact transition permission mapping: `finance.scenario.approve`, `finance.scenario.archive`, and `finance.scenario.delete` are independently required. A management actor holding only the other two lifecycle permissions is redirected to `/forbidden` before mutation for each action, leaving the scenario active at row version 1 with zero events/audits.
9. Row-version input boundary: 0, -1, 1.5, NaN, and positive infinity throw exactly `financial scenario row version is required` before session lookup or database mutation.

## Fixture/control-plane arrangement

Each behavior fixture creates an isolated synthetic operating-company organization, custom synthetic management role, explicit role-permission mappings, active synthetic invalid-domain user, active organization membership, organization-scoped user role, and unexpired MFA-verified synthetic session. Lifecycle scenarios used as arrangement input are synthetic rows with deterministic sha256 fixture hashes. No production identifiers, contractor data, vendor data, credentials, or real customer rows are used. No database enforcement trigger is disabled.

Gate-C scan-control registrations `scan-343` through `scan-346` pin the exact roles, role-permissions, users, and auth-session arrangement inserts used by this suite. They are arrangement-only registrations pending security-reviewer spot adjudication; behavior execution and post-state assertions occur outside `migrationFixtureDb` on the management request-runtime lane. The suite complements `tests/unit/admin-optimistic-concurrency.test.ts`: that upstream test pins the concurrent approval race, while this suite pins the complete direct-action lifecycle matrix, exact evidence rows, tenant isolation, validation ordering, and permission boundaries.

## Validation results

Validation subject: QA worktree rebased onto integration commit `b38c49c0175858eddffc1da4593195b9b64ed483`; host `win32`; Node `v24.15.0`; synthetic isolated database `lease_purchase_os_qa3`, migrated through `0241_admin_row_version_optimistic_concurrency.sql`; no production data or credentials.

Integration movement: initial validation was performed at `91db9256a86ee0a0586263c5106370e6ac018d48`. Before push, upstream advanced through `b9b5d35b187a952ddd3df9b5c278e62817102ab3` to `b38c49c0175858eddffc1da4593195b9b64ed483`. Neither upstream delta modified `lib/actions/financial-scenarios.ts`, scenario validation/store modules, financial-scenario tests, or migrations. The later delta reanchored unrelated Gate-C auth-shell registrations and changed an Equipment Group fixture actor role; no financial-scenario or scan-343..346 overlap resulted. Final validation results below are from the rebased worktree.

- `NODE_OPTIONS="--require C:/Users/scara/AppData/Local/Temp/qa-pg-runtime-rewrite.js" npx vitest run tests/unit/financial-scenario-lifecycle.test.ts --reporter=verbose --pool=threads` — exit 0; execution witness: 1 test file passed, 8/8 tests passed, duration 32.84s.
- `NODE_OPTIONS="--require C:/Users/scara/AppData/Local/Temp/qa-pg-runtime-rewrite.js" npx vitest run tests/unit/financial-scenario-lifecycle.test.ts tests/unit/financial-scenarios.test.ts --reporter=dot --pool=threads` — exit 0; execution witness: 2 test files passed, 20/20 tests passed, duration 24.01s.
- `npm run typecheck` — exit 0.
- `npx eslint tests/unit/financial-scenario-lifecycle.test.ts scripts/gate-c-evidence-registry.ts` — exit 0.
- `npm run scan:secrets` — exit 0; execution witness: 1665 tracked files inspected.
- `npm run scan:host-paths` — exit 0; execution witness: 1665 tracked files inspected.
- `npm run scan:ci-concurrency` — exit 0; execution witness: push concurrency remains per-SHA with push cancellation disabled.
- Gate-C repository evaluator plus positive controls — exit 0; execution witness: 0 repository violations, positive controls passed, 59 controls evaluated; runtime-lane exact-target access count 12/12 approved, zero stale/unmatched exemptions, and zero unjustified target-free migration-fixture callbacks. The command used `validateGateCRegistry`, `analyzeRepository`, `evaluateGateCRepositoryScan`, and `runGateCPositiveControls` and failed closed on any violation or positive-control failure.

## Local lane caveat

The workstation's pre-existing PostgreSQL cluster does not expose administrator authority to provision the documented CI runtime roles, and those pre-existing synthetic role passwords are unavailable to this lane. Focused local execution therefore used a non-committed driver-level shim for request-runtime database URLs, mapping them to the local migration-owner login while preserving the logical actor type/organization/user transaction context. Arrangement remained on `migrationFixtureDb`; action behavior and post-state evidence assertions used the management request-runtime lane. This validates organization-scoped behavior, RLS-visible row selection, real session/authority resolution, lifecycle mutation atomicity, and audit/event evidence semantics, but it does not prove authentication as the exact least-privilege CI runtime logins. CI provisions the canonical separated runtime roles and remains the exact-lane gate.
