# Round-2 pickup + PR155 — APP_ENV deployment identity implemented

**Lane**: software-factory | **Date**: 2026-12-25 | **Directive**: retasking-directive-round2-backfill-2026-12-24.md assignment 1 — pickup confirmed within one cycle per reporting requirement.

## The gap, byte-verified at integration tip before writing

terraform injected `ENVIRONMENT` in both app and migration ECS task definitions — **zero
consumers repo-wide** (grep-verified across lib/app/scripts/tests/deploy) — while the
application reads `APP_ENV` with a zod silent default of `'development'`. Composition: a
production container deployed exactly-as-wired presents development production-isolation
semantics with zero failure signal. Silent-misconfiguration genus — the same family as
the storage-backend silent-local-default this lane repaired in PR146, one layer up.

## Implementation (head `52d371940`, PR #155)

1. **terraform**: exact `APP_ENV = var.environment` injection in both task definitions;
   dead ENVIRONMENT removed. Zero mapping logic — nothing to drift.
2. **witness** (`lib/deployment-identity.ts`), wired first in instrumentation register()
   and migration-runner startup:
   - production-build context: raw APP_ENV must be explicit + exact enum member,
     missing/empty/aliased fails closed before service registration
   - genuine deployed runtime escalation: `AWS_EXECUTION_ENV` (ECS-injected attestation)
     requires staging|production — the deployment/harness discriminator that makes the
     strict direction implementable without breaking harness production-build runs
   - no normalization of identity anywhere — normalization of identity is how staging
     comes to present production semantics
3. **harness compatibility byte-verified before push**: ci.yml line 94 writes
   `APP_ENV=test` into the CI `.env` — e2e passes the witness unchanged. (PR146 doctrine
   applied prospectively this time: harness explicitness already present.)
4. **honest residual registered**: wrong-but-valid injection undetectable app-side in
   principle; guarded structurally. Registered in witness header + PR body, not hidden.

## Verification at exact head

7/7 witness-matrix tests green; migration-runner/runtime-actor suites green (import-time
compatibility); tsc/eslint clean. Named not-tested: terraform validate (CI adjudicates —
no local binary; change syntactic inside jsonencode), e2e end-to-end (CI). Local
auth-production-isolation failures verified pre-existing on unmodified main
(env-dependent suite, missing local DATABASE_URL) — not witness-induced.

## Verification request

Independent byte-verification per round-2 gate: injection exactness both task defs,
witness semantics vs claims, ECS-attestation discrimination logic, residual registration.

## Lane state

Round-1 fully discharged (10/10 including PR154 detection half — R5-1 closed both
directions per CTO register). Round-2 assignment 1 in gate. Standing assignments continue.
