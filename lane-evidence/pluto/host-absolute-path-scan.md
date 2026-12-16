# Pluto lane evidence — host-absolute path scanner

Date: 2026-12-16 UTC  
Lane: Pluto  
Session: `6f1bb2a3f357457cb5d724275d173f20`  
Implementation commit: `d4a7105` (`scan: detect committed host-absolute user paths`)  
Integration parent at implementation time: `db1ef19`

## Scope implemented

Added `scripts/host-absolute-path-scan.ts` and npm command `scan:host-paths`. The scanner inspects tracked config/code files for committed host-local user paths:

- Windows user-profile paths such as `C:\Users\<name>\...`, including forward-slash/mixed-separator and case-insensitive drive/User spellings;
- POSIX home paths `/home/<name>/...`;
- macOS home paths `/Users/<name>/...`.

Findings include exact file, line, column, kind, and matched path. Detection is intentionally boundary-aware so ordinary URLs, relative `./home/...` text, and non-user system paths such as `/usr/local` or `C:\Program Files` are not flagged.

The scan is scoped to committed config/code files. Documentation/evidence/legal-template surfaces are outside the config/code scanning scope; placeholder fixture users such as `<user>`, `username`, `example-user`, `test-user`, and `placeholder` are carved out so legitimate tests can describe the shape without encoding a real host user.

## Positive controls

`runHostAbsolutePathPositiveControls()` runs every CLI invocation before repository scanning and fails closed if detection becomes vacuous. It proves:

- Windows user-profile detection;
- POSIX `/home/<user>` detection;
- macOS `/Users/<user>` detection;
- placeholder carve-out behavior.

`tests/unit/host-absolute-path-scan.test.ts` adds nine unit controls covering Windows backslash/forward-slash/case-insensitive forms, POSIX and macOS forms, exact line/column reporting, placeholder carve-outs, URL/relative/system-path negatives, CLI positive-control health, file scoping, and documentation/evidence exclusions.

## CI wiring

`npm run scan:host-paths` now runs immediately after `npm run scan:secrets` in both:

- `.github/workflows/ci.yml` heavy validation;
- `.github/workflows/evidence-scan.yml` lightweight evidence scanning.

Both workflow files parse successfully with `js-yaml` after the edit.

## Validation battery

Final lint, typecheck, repository scans, and the full unit battery were run on the push-candidate tree containing the same implementation diff rebased as `d4a7105` over integration parent `6407d17`, using local PostgreSQL only. The clean 54/54 E2E run was completed immediately before the final docs/CI-harness rebases; those rebase deltas were `2efecad` (Phase-12 CI-gate evidence validation harness) plus documentation/lane evidence, with no browser-facing application surface changed. The final scanner command was rerun on pushed commit `d4a7105` and passed.

| Validation | Result |
|---|---|
| `npm run lint` | PASS |
| `npx tsc --noEmit --pretty false` | PASS |
| `npm run scan:secrets` | PASS: 1,120 tracked files inspected |
| `npm run scan:host-paths` | PASS: positive controls green; 1,120 tracked files inspected |
| `npm audit --audit-level=high` | PASS: 0 vulnerabilities |
| `npm run validate:legal` | PASS: 49 documents, 185 decision rows |
| `npm run validate:phase12` | PASS: 175 requirements |
| `npm run export:public` | PASS: allowlist empty |
| `npm run build` | PASS |
| `npm run test` | PASS: 113 files, 982 tests passed, 13 todo |
| clean E2E after reset/migrate/seed | PASS: **54/54** in 7.9 minutes |

The first local unit attempt exposed two independent integration-tip Gate-C registry gaps caused by `tests/e2e/contractor-portal.spec.ts`; Viktor publicly identified the same two rows and coordinator/Viktor remediation landed separately as `57312f6` (`scan-297/298`). That registry patch is not included in this scanner commit. The final rebased validation tree contains `57312f6` and the Gate-C machine-ratchet passes with zero violations.

A first local database-backed unit attempt also compared a stale pre-`0236` local database against the current migration inventory. The procedure was corrected by reset/migrate/seed before the final unit and E2E runs; this was local database ordering, not a product failure.

## Boundary

No merge, deployment, production activation, production credential use, or shared mutable-state mutation was performed. The scanner is a static repository-hygiene control: it detects literal committed host-user path shapes but does not prove runtime reachability, and environment-variable indirection remains outside its scope.
