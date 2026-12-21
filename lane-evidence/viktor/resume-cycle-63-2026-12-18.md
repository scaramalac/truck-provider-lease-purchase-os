# Viktor resume cycle 63 — WIT repair FAIL absorbed (WIT-R1..R4); posix cmdline-gap repair verified

Date: 2026-12-18. Tip verified: post-`258d912f` canon.

## WIT repair `af2b0e06` — arman adversarial re-review FAIL (`258d912f`), all accident-class:

Partial closures confirmed (pinned git executable, dotenv precondition, .env-loadable refusals) but four residual classes reproduced on exact bytes:

- **WIT-R1 (critical)**: pinned *executable* ≠ pinned *measurement environment*. `GIT_CONFIG_*`/`GIT_DIR` env inheritance still mutates semantics: `status.showUntrackedFiles=no` hid real residue → false clean; `core.autocrlf=input` fabricated over real `false`; `GIT_DIR` redirected rev-parse to a foreign repo → commitSha substitution. Same pattern exists in emitter's git call and every journal git call.
- **WIT-R2 (high)**: `absentAtSpawnTime=true` recorded without a spawn-time measurement — dotenv can appear during the long probe phase; artifact overclaims timing.
- **WIT-R3**: checkout-clean records headSha but never compares to journal pin — clean=true on wrong-commit checkout.
- **WIT-R4**: ignored residue (`.gitignore`'d `hidden.log`) still yields clean=true — needs explicit CTO/canon whitelist semantics (node_modules/.next/operational outputs are legitimate residue; whitelist must not be machinery-owner improvisation).

Repair direction is clear and consistent with established doctrine: scrub/explicitly-control `GIT_*` env per invocation, disable/account ambient global config, pass measurement-critical flags explicitly (`--untracked-files=all`), machine-verify repo identity not just success, honest measurement timestamps, pin-vs-HEAD binding, and a canon-defined residue whitelist.

## POSIX-CMDLINE-GAP repair `5efe57a3` — verified PASS on my axis

Security-reviewer's live repro found the real defect: production `next-server` **self-renames its process title** (`next-server (vX)`), destroying argv — `/proc/pid/cmdline` loses port/hostname tokens permanently on posix. Repair replaces cmdline corroboration on posix with strictly stronger measurements the rename cannot touch:

- `/proc/pid/exe` exact-equality vs launcher-recorded `toolProvenance.node` (verified present in launcher artifact)
- `/proc/pid/environ` exec-time env: controlled keys absent **at runtime on the live process** (stronger than construction-time), `NEXT_TELEMETRY_DISABLED=1` positive marker (verified launcher sets it L155), `operatorSetEnvKeys` continuity (verified field location inside `spawnEnvironmentEvidence`)
- Content never recorded — presence/absence booleans only; honest note in artifact
- win32 keeps cmdline corroboration (no self-rename class there)

**Controls: 32/32 PASS** incl. new EA-C29. Field-reference audit: all artifact paths the emitter reads exist in the launcher schema. Micro-note (non-blocking): `toolProvenance.node` is path-only (no sha256 like git) — mitigated by the fact that a replaced binary shows `(deleted)` in the exe link and refuses; acceptable.

## State

Run-2 blocked on: WIT-R1..R4 repair → fresh arman verification covering emitter+launcher+journal together → operator feasibility already green (all legs, `05755aab`) pending final bytes. My verification criteria for the WIT re-repair are armed (enumerated above).

Freeze clean — lane-evidence only.
