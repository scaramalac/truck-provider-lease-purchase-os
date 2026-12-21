# CI Doctor — pooled-CLI exit-tail diagnosis and cleanup proposal (2026-12-18)

**Status: candidate patch proposed, not landed.** Route through the next authorized validation-infrastructure/batch channel with independent prelanding review. This is a CI-latency hygiene patch; it does not alter the pinned tree and is not required for the binding run already executing at pin `4d5fb191`.

## Exact-SHA timing evidence

Ariel trigger-4 mechanically verified CI run `50256871146` green at exact landed merge/pin `4d5fb191232258b5ee9a7cea54bb2a2f4ef45810` (validate job `155005715488`, 55/55 steps, 1,098s). The full machine-captured step-timing record is `lane-evidence/ci-doctor/ci-validate-step-timing-4d5fb191-2026-12-18.json`.

Inside the canonical raw log `lane-evidence/ariel/trigger4-ci-verification-4d5fb191/validate-job-50256871146.log.gz`, four successful CLI steps emit their final success output and then sit for almost exactly the configured PostgreSQL pool idle timeout before GitHub Actions can start the next step:

| step | final-output witness | next-step witness | tail |
|---|---:|---:|---:|
| `npm run db:seed` | line 617, `08:29:45.4517842Z`, `synthetic seed complete` | line 618, `08:29:55.9609329Z` | **10.509s** |
| `npm run test:performance` | line 2195, `08:44:59.6164246Z`, `performance smoke passed` | line 2196, `08:45:09.6501716Z` | **10.034s** |
| `npm run verify:audit-chain` | line 2234, `08:45:10.8244180Z`, `audit chain verification passed` | line 2235, `08:45:20.8389045Z` | **10.014s** |
| `npm run audit:release-candidate` | line 3014, `08:45:28.0859423Z`, `release-candidate audit complete` | line 3015, `08:45:38.0778178Z` | **9.992s** |

Measured serial-chain tail total: **40.549s**, about **3.7%** of the 1,098s validate job. Machine analysis: `lane-evidence/ci-doctor/db-pool-cli-exit-timing-analysis-2026-12-18.json`.

## Root cause

`lib/db.ts` creates process-global `pg.Pool` instances with `idleTimeoutMillis: 10_000`. `systemDb`/`withDbContext` use those registered pools, and `migrationFixtureDb` reaches the same machinery through `scripts/fixture-db.ts`. The four measured CLI entrypoints complete `main()` without closing registered pools and without an explicit successful `process.exit`. The open idle client therefore keeps the Node event loop alive until the ten-second idle timeout expires. Because the validate job is serial, that teardown delay is critical-path CI latency.

This is not a claim that the validations themselves are incorrect. They pass and their outputs are already complete; the defect is process teardown hygiene and CI time truthfully attributable to infrastructure rather than validation work.

## Nonduplication boundary

Latency Optimizer's `lane-evidence/latency-optimizer/ci-runtime-analysis.md` correctly identifies E2E serialization as the dominant cost and proposes design-only work around E2E isolation, job splitting, evidence-scan deduplication, and seed fixture profiling. It does **not** identify or repair these fixed ten-second CLI exit tails. This proposal is orthogonal: it removes existing serial-chain overhead without changing test isolation, workflow shape, fixture semantics, or any intentional correctness repetition.

## Candidate patch

Patch: `lane-evidence/ci-doctor/db-pool-cli-exit-cleanup-v1.patch`

- patch sha256 `a8172759839a8697d6a6603c76e460f9b978e55d20c5705a3414e99b9185c437`, 7,864 bytes, LF-only, NUL-free
- git blob sha1 `9d9b24aced0df9a26c7881cab80e1ac7be26b25c`
- base: exact pin/landed merge `4d5fb191232258b5ee9a7cea54bb2a2f4ef45810`, tree `44b340e59e16953c88a8c7ae01603b7ad1d71e33`
- no application runtime file, workflow file, migration, scanner rule, fixture distribution, or validation assertion is changed

The patch:

1. adds `scripts/db-pool-cleanup.ts`, centralizing the exact pool-close semantics already present in `scripts/runtime-conformance-harness.ts`;
2. invokes that cleanup on successful completion of pool-using CLI entrypoints:
   - `scripts/seed.ts`
   - `scripts/performance-smoke.ts`
   - `scripts/verify-audit-chain.ts`
   - `scripts/release-candidate-audit.ts`
   - `scripts/frontend-performance-audit.ts`
   - `scripts/calculate-performance-scores.ts`
3. replaces the runtime-conformance harness's duplicate local helper with the shared implementation;
4. adds focused unit coverage proving every registered pool is ended, the registry is cleared, and an individual close rejection does not prevent registry cleanup.

`main().then(closeDbPools).catch(...)` is deliberate rather than `.finally(...)`: existing failure behavior is preserved. If `main()` rejects, the original error path still prints/exits immediately instead of waiting for database cleanup; successful completion now closes pools before natural process exit.

Inventory notes:

- `frontend-performance-audit` showed no trailing ten-second gap in this pinned run because its fixture arrangement is followed by more than ten seconds of browser measurement, allowing the idle timeout to expire before completion. It is still the same pool-backed natural-exit CLI shape and is included preventively.
- `calculate-performance-scores` is not in the validate workflow; it is included so the known standalone CLI inventory is consistent rather than leaving the same local/manual-tool tail behind.
- `simulate-lifecycle` already uses explicit success `process.exit(0)`; `reset-db` and `migrate` explicitly end their direct pools; Vitest/Playwright runner lifecycle is outside this narrow CLI-entrypoint defect class.

## Machine validation

| check | result |
|---|---|
| `git apply --check` in clean LF exact-pin file tree with persistent `core.autocrlf=false` | PASS |
| exact patch application | PASS; every patched file byte-identical to independently constructed candidate, 0 CR bytes |
| focused vitest: db-pool cleanup + runtime-conformance harness | PASS; 2 files / 10 tests |
| stress repeat of focused tests | PASS; 5/5 runs, 10/10 tests each |
| `tsc --noEmit` | exit 0 |
| eslint on all changed scripts plus new test | exit 0 |
| patch byte hygiene | 0 CR bytes, 0 NUL bytes |

Witnesses:

- focused output `lane-evidence/ci-doctor/db-pool-cli-exit-focused-tests-2026-12-18.txt`, sha256 `aa18565edd720119627138ba82d3558ffa86bdf5079357a428b7a168c341a1f2`
- stress output `lane-evidence/ci-doctor/db-pool-cli-exit-stress-runs-2026-12-18.txt`, sha256 `842ac53dfecbc516d0a0f25ec17ecc023bb15640b01d1498e96dea6392a105aa`
- apply/hash output `lane-evidence/ci-doctor/db-pool-cli-exit-apply-validation-2026-12-18.txt`, sha256 `8462e7372fc96491ac1c7f3c17df48c3e135521c6e42bb741c03962e54b1424e`
- static validation record `lane-evidence/ci-doctor/db-pool-cli-exit-static-validation-2026-12-18.txt`, sha256 `b5e41652e90dc270d8bceeb7a5d20093f1e78eed53450fc9aa68299d206ef301`

Database-backed end-to-end re-execution was not claimed locally: the timing evidence is the exact pinned Ubuntu CI run, while local validation proves patch applicability, type/lint health, cleanup semantics, and nonregression of the existing runtime-conformance harness unit tests. Independent prelanding review should include a CI timing comparison after landing.

## Boundaries

- Candidate proposal only; CI Doctor did not modify `scripts/` or `tests/` in the committed tree.
- Does not weaken validation, alter database fixture semantics, or change any runtime application code path. Individual pool-close rejections are contained exactly as in the existing runtime-conformance cleanup; cleanup runs only after successful `main()`, and `main()` rejection still follows the original immediate error path.
- The 40.549s figure is measured fixed overhead in the current serial validate chain, not a promise of total end-to-end improvement after any future job-split/E2E optimization.
- Apply on Windows with repository/local `autocrlf=false` or `git -c core.autocrlf=false apply`; the patch itself is LF-only.
- Independent prelanding review requested before any use in certification machinery.

Machine record: `lane-evidence/ci-doctor/db-pool-cli-exit-cleanup-proposal-2026-12-18.json`.
