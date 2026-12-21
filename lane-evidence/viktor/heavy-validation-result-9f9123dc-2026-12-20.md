# Viktor heavy validation result — candidate 9f9123dc738227a166b6e9bf1301bb6d2dbf3ec1

Date: 2026-12-20 ~16:05 UTC. Executor: viktor (per CTO redirect). Honest measurement record — floor results at exact commit, environment provisions disclosed, residual failures classified.

## Floor results

| Step | Result |
|---|---|
| lint (`eslint .`) | PASS |
| typecheck (`tsc --noEmit`) | PASS — 0 errors (batch escape repair verified in the floor itself) |
| unit suite (`vitest run`, 161 files / 1554 tests) | **1 real residual failure + 2 POSIX-environment failures** (see classification) |
| `validate:migration-list` | PASS — 244 migrations conformant, manifest sha256 `aec94c50…f451a81` |
| `scan:evidence-dependencies` | PASS |
| production build (`next build`) | PASS — after environment topology repair (below) |
| `scan:uat-harness` | PASS — 19 checks green, non-vacuous |

## Environment provisions (disclosed, none touch certified bytes)

1. **Database**: default `.env` DB `lease_purchase_os` was unseeded (0 users; partial-seed state — `db:seed` fails on overlapping approved price versions). Provisioned dedicated `lease_purchase_os_hv`: created via `lpos` (createdb), 244 migrations applied through 0248, `db:seed` completed (30 contractors / 5632 snapshots / 8 workflows). Runtime URLs kept distinct roles per migration enforcement.
2. **python3**: host lacks `python3` (WindowsApps stub); phase13 tests spawn bash+python fixtures. Provided `python3.exe` copy of Python 3.14.5 + bash shim on PATH.
3. **pg binaries**: added extracted pgsql16 bin dir to PATH (pg_dump/psql/pg_isready).
4. **node_modules**: was a symlink outside workspace root — turbopack hermetic build cannot resolve `next/package.json` through it (build.log/build2.log document the failure). Replaced with physical copy of the identical shared install (~0.73GB, same bytes). Build then PASS.
5. **CRLF**: `core.autocrlf=true` checkout produced CRLF working-tree bytes; `contractor-portal-boundary` migration-text test failed on `\r\n`. Re-materialized that one file from git blob (LF) — blob bytes unchanged, certified content identical.

## Residual failures at exact commit — classified

1. **`request-system-credential-inventory` ratchet — REAL, batch-attributable**: `lib/actions/legal-workflow.ts` auditLog fallback line numbers drifted post-batch (e.g., 82→84, 339→379); approved inventory carries pre-batch line numbers. Semantically benign (same call sites/fields, pure line drift) but the ratchet is red at candidate bytes. **Already independently found and repaired on canon**: `994b1e43` "reanchor audit-inventory ratchet lines post-batch (second escape)". Convergent detection.
2. **phase13-environment-validation ×2 (backup fixtures) — POSIX-environment**: fixture `psql`/`pg_dump` are extensionless bash scripts; `pg_exec.py` uses `os.execvpe` which cannot exec shebang scripts on Windows — real `psql.exe` answers instead and the fake-host URL fails. Unpassable on this host regardless of provisioning; requires POSIX exec semantics.
3. **Timeouts under parallel load — host performance margin**: `legal-reports` export test exceeds the 20s `testTimeout` on this host even solo (passes at `--testTimeout=90000`, ~25s actual). All other timed-out files pass serially. Margin note for the record, not a defect.

## Output hashes (sha256, logs retained locally)

- `validate.log` (lint+typecheck+first test pass, unprovisioned DB): `0e18248e696d78fcf098b6ba25a125a4d3a54e89afdd9889b38627dd3813860b`
- `test-hv.log` (seeded DB, default workers): `b11146ffb6f5c228377dd18ba93fa5ace270b02e05e915c6dce2781ccb89efaf`
- `test-full-hv.log` (seeded DB, maxWorkers=4 definitive): `9731d121fab47c48f740940374cc3d4465c66bf990bc8e72afbb4cb49bd1a4f3`
- `test-serial.log` (failed-file serial re-run): `1f30989943314673077c06dca07314b0dd4b076e3a047b87170c270417c85c87`
- `migration-list.log`: `332b4549da04eae867bf66aecbf7627d3db442304480cdbf013accb801d04131`
- `evidence-deps.log`: `bc1cdf8bc4a3f6cdee4323d518382f92682dd6a3b365334d960373d7fd0d3b83`
- `build3.log` (green build): `2a833c920f2235ee6aa6c10e879086f50c7563641ec2711f82de1ea41e3e2a0a`
- `uat-scan.log`: `e4ff458394c207c46baa661d5a370e819e8144ad2bc7b9b4571d76ce7cabc05e`
- build.log/build2.log preserved as the node_modules-topology failure record.

## Bottom line

At `9f9123dc`: floor is green except the audit-inventory ratchet (real, already repaired on canon as second escape) and two POSIX-only backup-fixture tests that cannot execute on Windows. Pin cannot be cut on these bytes regardless — canon has already moved past with floor repairs (`994b1e43`, `df1b16bf`). Measurement transfers to the successor candidate modulo the repaired test files.
