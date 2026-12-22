# Pluto lane — test-isolation repair mainline addendum

**Date:** 2026-12-22  
**Lane:** Pluto  
**Status:** mainline-rebased implementation candidate validated; published for required independent review  
**Supplements:** `lane-evidence/pluto/test-isolation-repair-execution-2026-12-21.md`  
**Mainline review branch:** `devin/pluto-test-isolation-repair-mainline`  
**Validated mainline head:** `1fa85ce00ca51816ed984c264ae1ef84a16adabf`  
**Validated mainline tree:** `f569607ec2f859749afd6a8a769ffc27ae97674f`  
**Product base:** `origin/main` `9649248bfe8c1e0a604f9c15579d6e3de5ac9590`  
**Landing posture:** not landed by Pluto; two independent PASS reviews are still required

## 1. Why this addendum exists

Train-2 moved the product integration surface to `main`. The original validated branch `devin/pluto-test-isolation-repair` at `d6a33662a8680999ea9ecfeb4965e34594aa9b8d` remains immutable and unforced, but its exact-byte validation was bound to the pre-train integration base. To make the patch reviewable against the current product surface, Pluto created a new branch rather than rewriting the original:

- original branch preserved: `devin/pluto-test-isolation-repair` at `d6a33662a8680999ea9ecfeb4965e34594aa9b8d`;
- mainline branch created: `devin/pluto-test-isolation-repair-mainline` at `1fa85ce00ca51816ed984c264ae1ef84a16adabf`.

This addendum supersedes the exact-byte landing binding in the 2026-12-21 execution evidence. It does not amend that exact-reviewed artifact.

## 2. Rebase provenance

The rebase onto `origin/main` completed cleanly. `git range-diff` shows the six substantive original patches byte-equivalent after rebase:

| original | mainline | subject |
|---|---|---|
| `a756b7295db20153f6655be8b56516ef197370f1` | `84a77940f` | `test(isolation): construct collision-proof validation fixtures` |
| `b7ce6513f7cbacfd74f1b52c3461111e7d8ad71e` | `cdccff52e` | `test(isolation): sweep transitive lifecycle fixture coupling` |
| `636d9adbf7337fe8274beceab1a21db06e81e719` | `089065d94` | `test(isolation): bind oversized webhook evidence by body hash` |
| `b86a29a577c98db25b7c6483021503ed3f006fd6` | `65c328b1b` | `test(isolation): scope legal report fixtures by organization` |
| `08f978a5ff2c92925da7bd4a07fe530f74b187d8` | `410e69230` | `test(isolation): privatize immutable legal artifact fixture` |
| `d6a33662a8680999ea9ecfeb4965e34594aa9b8d` | `1fa85ce00` | `test(isolation): scope legal corpus assertions to seed organization` |

The original inventory re-pin commit `6ff587e991b37aa628e1c5f6aa3f29e304355cc2` was skipped because the equivalent upstream repair is already present on `main` (`3ce140d38`). Consequently the mainline diff is 21 files changed, 411 insertions, 211 deletions.

No semantic conflict resolution was required. The train-2 v5 golden-fixture and x-request-id additions are preserved unchanged.

## 3. Focused final-head verification

All focused runs used fresh databases cloned from `lease_purchase_os_pluto_template`; the Vitest results-cache file was deleted before each run.

| verification | arrangement | result |
|---|---|---|
| `rob-validation-guards` standalone | fresh DB, `--maxWorkers=1` | 1/1 file passed; 12/12 tests passed; 2 seconds |
| rob + ancillary shuffled seed 1 | fresh DB, `--sequence.shuffle --sequence.seed=1 --maxWorkers=2` | 2/2 files passed; 25/25 tests passed; 2 seconds |
| rob + ancillary shuffled seed 999 | fresh DB, `--sequence.shuffle --sequence.seed=999 --maxWorkers=2` | 2/2 files passed; 25/25 tests passed; 2 seconds |
| collision family | fresh DB, eleven lifecycle/legal/signature/document/rob files, default workers | 11/11 files passed; 92/92 tests passed; 11 seconds |

## 4. Exact full-suite validation matrix

Validated exact head: `1fa85ce00ca51816ed984c264ae1ef84a16adabf`  
Validated exact tree: `f569607ec2f859749afd6a8a769ffc27ae97674f`  
Matrix start: `2026-12-22T17:53:22Z`  
Matrix end: `2026-12-22T18:01:42Z`

Each run:

- cloned a fresh database immediately before execution;
- deleted `node_modules/.vite/vitest/da39a3ee5e6b4b0d3255bfef95601890afd80709/results.json` before execution;
- ran sequentially, one full suite at a time;
- used the same tests, assertions, migrations, and seed corpus.

| run | workers | outer wall | Vitest duration | files | tests | result |
|---|---:|---:|---:|---:|---:|---|
| `pluto_ml_exact_serial` | 1 | 180s | 179.51s | 162/162 passed | 1553 passed, 13 todo, 0 failed | PASS |
| `pluto_ml_exact_mw4_a` | 4 | 59s | 57.53s | 162/162 passed | 1553 passed, 13 todo, 0 failed | PASS |
| `pluto_ml_exact_mw4_b` | 4 | 59s | 57.98s | 162/162 passed | 1553 passed, 13 todo, 0 failed | PASS |
| `pluto_ml_exact_mw4_c` | 4 | 62s | 60.06s | 162/162 passed | 1553 passed, 13 todo, 0 failed | PASS |
| `pluto_ml_exact_default_a` | default/7 | 49s | 48.21s | 162/162 passed | 1553 passed, 13 todo, 0 failed | PASS |
| `pluto_ml_exact_default_b` | default/7 | 46s | 44.02s | 162/162 passed | 1553 passed, 13 todo, 0 failed | PASS |
| `pluto_ml_exact_default_c` | default/7 | 45s | 44.31s | 162/162 passed | 1553 passed, 13 todo, 0 failed | PASS |

The restoration gates remain satisfied at the current product base: serial green, three independent maxWorkers=4 green runs, and three independent default-worker green runs, all fresh-database and cacheless.

## 5. Measured wall-clock recovery on mainline

| mode | walls | mean | mean speedup vs serial | mean wall reduction |
|---|---|---:|---:|---:|
| serial | 180s | 180.0s | 1.00x | — |
| `--maxWorkers=4` | 59s, 59s, 62s | 60.0s | 3.00x | 66.7% |
| default workers (resolved 7 on this VM) | 49s, 46s, 45s | 46.7s | 3.86x | 74.1% |

Serial JSON instrumentation at the exact mainline head:

- 162 files;
- sum of per-file serial execution spans: 150.6 seconds;
- serial start-to-end span in the JSON report: 179.1 seconds;
- slowest serial files: `phase13-environment-validation.test.ts` 18.8s, `legal-lifecycle-operations.test.ts` 18.4s, `contract-generation.test.ts` 16.4s, `contractor-signing-isolation.test.ts` 10.5s, `signature-service.test.ts` 8.8s.

Default-worker parallel execution still inflates long critical-path files under CPU/database contention (`legal-lifecycle-operations` 33.3s in the instrumented default run), so these are measured wall-clock results rather than linear scaling promises.

## 6. Static and build validation at exact head

At `1fa85ce00ca51816ed984c264ae1ef84a16adabf` the following completed with exit status 0:

- `npm run typecheck`;
- `npm run lint -- --quiet`;
- `npm run validate:migration-list`;
- `npm run scan:evidence-dependencies`;
- `npm run scan:uat-harness` — 19/19 checks clean;
- `npm run scan:gate-c` — zero violations; inventory: 295 exact target rows, 207 migration-fixture callbacks, 3438 query calls, 54 unresolved queries, zero physically unproven target rows;
- `npm run build`.

This also satisfies the train-2 process correction requiring typecheck attestation for TypeScript/test-helper batches.

## 7. Unchanged review boundaries and residuals

The implementation content, falsification history, Gate-C transparency note, and residual disclosures are unchanged from `test-isolation-repair-execution-2026-12-21.md`. In particular:

- `scan-374` remains an implementation registration prepared for independent security review, not Pluto self-adjudication;
- `createMinimalContractFixture` remains a minimal persistence/workflow arrangement payload, not a representation of full generation-valid input;
- bounded residual shared arrangements remain disclosed rather than compressed;
- Pluto does not claim either independent PASS and has not merged or direct-landed the implementation.

## 8. Exact-byte boundary and requested review

The validation above binds exactly to head `1fa85ce00ca51816ed984c264ae1ef84a16adabf` / tree `f569607ec2f859749afd6a8a769ffc27ae97674f` on product base `9649248bfe8c1e0a604f9c15579d6e3de5ac9590`. Any substantive byte change, rebase, base movement, artifact substitution, or integration landing invalidates that exact-byte binding.

Requested reviewer verdicts remain:

1. implementation correctness and non-weakening review;
2. security/Gate-C review of the migration-fixture-lane insertion and scanner registration;
3. exact-byte/landing review determining whether revalidation is required at the final landing base.

The branch is available at `devin/pluto-test-isolation-repair-mainline` for train-3 assembly or reviewer inspection. Pluto will not merge it.
