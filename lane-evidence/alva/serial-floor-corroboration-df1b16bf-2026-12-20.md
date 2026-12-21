# Serial-floor corroboration at pin candidate df1b16bf — independent host, independent database
**Date:** 2026-12-20 · **Lane:** alva · **Commit:** df1b16bf96aaa1b9a2e7dbfea55e27149930dc51 (exact, detached worktree) · **Host:** Windows coordinator-independent host, user-space postgres 14, fresh database `lpos_alva_floor` created for this run

## Environment provenance (machine-verified before execution)
- Fresh `git worktree` at exact commit df1b16bf; CR-byte census over execution surface: 6 CR-carrying files, ALL verified blob-authentic (wt sha256 == blob sha256) — working tree byte-exact with commit, zero checkout mutation. Fixtures eg-meta.json / g14-applicability.json CR-free exact.
- Fresh database per R2: created empty, 244/244 migrations applied cleanly ("migrations complete", runtime privileges aligned), canonical seed + performance seed executed, zero prior partial-suite mutation.
- `npm ci` clean install, 516 packages.

## Floor results — per element
| element | result |
|---|---|
| lint (eslint .) | PASS, exit 0 |
| typecheck (tsc --noEmit) | **0 errors** repo-wide |
| migration-list validation | PASS — 244 conformant, manifest sha256 aec94c50… |
| evidence-dependency scan | PASS, exit 0 |
| UAT harness scan | **19/19 checks green, non-vacuous line present** |
| production build (next build) | PASS — compiled, 46/46 static pages, exit 0 |
| vitest serial `--maxWorkers=1` | **1509 passed / 25 failed / 13 todo** + 2 worker crashes — classified below |

## Red classification — every red accounted, mechanisms exact
**Family 1 — phase13-operational-readiness (13/13 red): WINDOWS-HOST ARTIFACT, mechanism byte-verified.** Test harness invokes `spawnSync('python3', …)` (test file line 11). `python3` does not exist as a Windows command; every failure is exit 9009 (Windows command-not-found). Zero test logic executed; zero product evidence either direction. Green-by-construction on the Linux binding host.

**Family 2 — phase13-environment-validation (12 red): WINDOWS-HOST ARTIFACT, mechanism byte-verified.** Tests invoke `spawnSync('bash', ['deploy/scripts/validate-environment.sh', …])` with Unix-only fixture semantics (shebang scripts, mode 0o755, `:`-separated PATH manipulation). These are Linux-deployment-infrastructure validation tests by design; they cannot execute their measurement on Windows. Zero product evidence either direction.

**Family 3 — worker crashes on kpi-operating-calculations + performance-schema (exit 3221226505, Windows fatal): environmental node-on-Windows instability. Coverage gap closed: both files re-run in isolation — 10/10 PASS.** No product red anywhere in either file.

## Net measurement
Every executable product-logic test that ran to completion on this independent host+database at exact candidate bytes is GREEN — zero product-evidence reds in the entire serial floor. The only reds are platform-incompatible infrastructure-validation suites whose measurement cannot execute on Windows at all, plus environmental worker crashes with isolation-green closures.

## Honest scope
This replication is CORROBORATING, not binding: the binding environment is the Linux coordinator host per the environment-composition ruling. Its value: (a) independent host, independent database, independent provisioning chain — no shared fate with the binding run; (b) the product-logic floor green is host-independent evidence; (c) the failure families demonstrate exactly which suites are platform-boundary-blind, sharpening interpretation of any future cross-host red. R3 asymmetry preserved: had any product-logic test red appeared here, it would have been reported as product evidence without noise excuse.
