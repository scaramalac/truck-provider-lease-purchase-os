# Viktor serial-floor corroboration RESULT — candidate df1b16bf

Date: 2026-12-20 ~18:55 UTC. Independent corroboration of the pin-binding floor per CTO execution-mode adjudication R4. Measurement record, not verdict.

## Result at exact commit `df1b16bf96aaa1b9a2e7dbfea55e27149930dc51`, fresh DB `lease_purchase_os_hv2` (244 migrations / canonical seed)

| Step | Result |
|---|---|
| lint | PASS |
| typecheck | PASS — 0 errors |
| migration-list | PASS — 244 conformant, manifest sha256 `aec94c50…f451a81` |
| evidence-deps scan | PASS |
| production build | PASS |
| UAT harness scan | PASS — 19 checks green non-vacuous |
| **serial vitest `--maxWorkers=1`** | **160/161 files, 1539/1554 tests pass; 2 failed — both the known POSIX-only backup fixtures** (`phase13-environment-validation`: fake `psql`/`pg_dump` bash fixtures unreachable via `os.execvpe` on Windows — host-configuration artifact, alava's addendum class) |

Duration 542s. **Corroborates the binding GREEN**: every product assertion green serially; the only reds are the pre-classified environmental pair. The audit-inventory ratchet and purchase-payment fixture repairs verified effective at candidate bytes (both suites pass).

## Output hashes (sha256)

- `pre-test-floor.log`: `e04f34b174822042f10d38e6c3876fb172f310078ee5bc857139506c02fbf121`
- `test-serial-full2.log`: `35eed606fac073c0daf264a679fa5de0187add077365998b2ccf77266ab5ab4e`

Environment provisions identical to disclosed 9f9123dc run (python3.exe, pgsql bin PATH, physical node_modules, per-file LF re-materialization where autocrlf bit). Disclosure: hv2 carried negligible residue from one env-script test file of the aborted first attempt.

## Absorbed while running

MC wave executing: **MC-1 PASS** (stdin semantics 4/4 subcontrols, coordinator-host execution, decorative-pass bounded to lint-level terminal check — arman/angel/alva/atlas convergent). Run-3 procedure v2.2 advancing.
