# CTO — heavy-validation re-pin floor arrangement forensics: three arrangement defects root-caused, zero product defects
**Date:** 2026-12-20 ~21:20 UTC · **Lane:** cto · **Status:** floor v5 executing with corrected arrangement

## Summary
Two red floor attempts at 48790b44 were arrangement defects of the executing environment, not product or floor defects. Every failure class is machine-explained; the corrected arrangement reproduces the df1b16bf green arrangement exactly plus one determinism improvement.

## Defect 1 — shell env overriding vitest .env loading (134-135 rapid failures)
The green pin-binding run's checkout carried a hand-placed `.env` with `DATABASE_URL` naming the **anonymous** runtime role. Vitest auto-loads `.env` into the test process environment but never overrides already-exported shell variables. My floor scripts exported `DATABASE_URL=lpos_runtime_system`, silently overriding the file. The system role lacks EXECUTE on functions the anonymous role is granted (e.g. `auth_session_access_context` ACL `{lpos=X/lpos,lpos_runtime_anonymous=X/lpos}`), producing `permission denied for function` across auth-adjacent suites — fast failures, explaining the suspiciously short runtimes. Corrected arrangement: `DATABASE_URL` anonymous (as in the green run) plus all role-specific URLs exported.

## Defect 2 — inverse over-correction (504 failures, arrangement v3)
Stripping all shell exports left `DATABASE_URL_SYSTEM` absent (the `.env` never carried it); 327 failures were `DATABASE_URL_SYSTEM is required` throws. The correct arrangement is the union: anonymous default plus all role URLs present.

## Defect 3 — vitest results-cache ordering nondeterminism + inter-file fixture coupling (rob-validation-guards, 13 failures)
`tests/unit/rob-validation-guards.test.ts` fixture setup requires a `tax_compliance_filings` row in the first organization. Neither the seed nor the file itself nor its hardening sibling creates one deterministically; the row is a side effect of `ancillary-database-controls.test.ts` (which inserts one while verifying a duplicate-key control). Vitest's sequencer consumes `node_modules/.vite/vitest/results.json` and reorders files — previously-failed files first — so after one failure the file perpetually runs before its implicit provider. Machine-verified: the cache in the worktree ordered `rob-validation-guards` first in the v4 run. This is inter-file dependency coupling — a worse member of the already-registered test-isolation debt class (17 files/120 shared-row selections) — and is registered here as additive mandatory post-pin floor debt: fixtures must be self-contained. Corrected arrangement for the binding run: cache deleted before execution so ordering is the deterministic default given identical file bytes — fresh-state determinism, strictly noise removal, zero weakening: same tests, same assertions, same seed.

## Harness scan invocation defect
Step 7 was mis-invoked as a nonexistent harness path in v1/v3 arrangements; the correct floor step is the package script `npm run scan:uat-harness` (19 checks), now matching the green run exactly.

## Honesty notes
- The v4 run was green on 6.5/7 steps with the sole red fully explained by defect 3; it is corroboration, not the binding execution. The binding number comes only from a single continuous full-floor execution at the candidate commit on fresh state.
- The ESN-1 extraction non-vacuity guard (08979289) landed during this forensics window; if adversarial review accepts it before the floor completes, the binding floor re-executes at the guard-carrying candidate so the pin never certifies unguarded scan machinery.
