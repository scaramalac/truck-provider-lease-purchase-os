# PLUTO — Gate-C scanner evasion remediation evidence

**Date:** 2026-12-15 UTC  
**Lane/session:** PLUTO / `6f1bb2a3f357457cb5d724275d173f20`  
**Implementation commit:** `80dc58cb88d223ce064ca815db37c345683b6144` (`fix(gate-c): close scanner evasion classes`)  
**Implementation parent when pushed:** `a2b19a86d23d7ddd9bda79413401260ce5507ebb`  
**Push:** direct to `origin/devin/phase11-ancillary-election-consent` as `a2b19a8..80dc58c`  
**Red-team basis:** Viktor `lane-evidence/viktor/gate-c-scanner-evasion-redteam-4194e0b.md`, including the post-publication addendum landed at `bce12e3`; Security-reviewer relay independently endorsed the same priority ordering.

## Verdict

**REMEDIATED — implementation pushed; immutable post-commit scan is zero-violation, byte-reproducible, and positive-control-passing.**

The scanner is still regex/static-analysis based defense-in-depth, not a replacement for RLS/least-privilege enforcement. Within that boundary, the three exploitable evasion classes and the addendum extensions are closed or fail closed.

## Implemented remediation

### C — SQL identifier normalization and check ordering

`scripts/gate-c-evidence-scan.ts` now recognizes exact target tables across:

- double-quoted identifiers such as `"users"` and `"mfa_enrollments"`;
- quoted/unquoted and mixed schema qualification such as `"public"."users"`, `public."users"`, and `"public" . "users"`;
- whitespace around schema qualification dots (`public . users`, `public. users`, `public .users`);
- optional `ONLY` in select/update/delete shapes;
- parenthesized relation spellings such as `(users)`, `((users)) u`, and `only (users)`;
- the pre-existing truncate/copy/alter/drop/lock target shapes with the same normalized identifier treatment.

The ciphertext absolute ban and sensitive-output checks now execute before the zero-target-table `continue`, so target-extraction failure cannot suppress projection-level bans.

### B — assignment-aware mutable-binding ambiguity

The scanner now tracks declared bindings and assignment targets across `=`, compound assignments, destructuring assignment, `++`/`--`, and non-declaration `for-in`/`for-of` targets. A reassigned or redeclared binding is ambiguous and its initializer is removed from local and exported constant resolution.

This closes both:

- the local stale-initializer repro (`let s='select 1'; s='select * from users'; db.query(s)`); and
- the cross-file exported-`let` repro from the addendum, because exporter-side reassignment deletes the exported initializer instead of certifying it to importers.

Derived constants depending on ambiguous mutable bindings also fail closed.

### A — callee-shape coverage and fail-closed behavior

The scanner now covers or fails closed on:

- element access `db['query'](sql)`;
- parenthesized and comma-unwrapped query references;
- destructured `query` aliases;
- `.bind`, `.call`, and `.apply` query invocation forms, including sequence-callee forms;
- `Reflect.apply` with static array-literal argument extraction;
- tagged `db.query` and tagged `sql` templates;
- the central imported `query` helper from `lib/db`;
- dynamic computed database method access such as `db[method]`, which fails closed;
- `.execute` query-like database callees, which fail closed;
- unproven bare `query` callees, which fail closed rather than disappearing;
- higher-order `.call/.apply/.bind` forms receiving query references, which fail closed when exact SQL execution cannot be proven.

### Repository repair required by the new fail-closed scanner

`lib/performance/calculation-service.ts` no longer builds two SQL statements through mutable interpolation strings. Observation and safety-gate queries are branch-specific static SQL strings with the same parameters and filtering behavior. This was required because correct mutable-binding analysis properly rejected the prior dynamic construction; no registry waiver was added.

## CI positive controls

`scripts/gate-c-positive-controls.ts` now carries 53 positive controls. New or expanded controls cover:

- original C1–C10 quoted/spaced/ONLY shapes;
- quoted ciphertext readback (`select secret_ciphertext from "mfa_enrollments"`);
- parenthesized and mixed-schema addendum shapes;
- local and derived mutable-binding stale-resolution probes;
- cross-file mutable exported SQL stale-resolution probe;
- all twelve Viktor A-class callee shapes;
- fail-closed dynamic/computed/execute/bind/higher-order shapes;
- tagged-template shapes;
- imported central `query` helper coverage;
- unproven bare `query` fail-closed coverage.

The positive-control matrix is exercised in the same artifact and by `tests/unit/nonproduction-fixture-db.test.ts`, so CI fails if detection becomes vacuous.

## Independent Viktor probe replay

A post-fix replay of Viktor's exact A1–A12, B, B-derived, cross-file B addendum, C1–C10, parenthesized/mixed-schema C addendum, and quoted-ciphertext cases produced **31/31 PASS**:

- A1–A12: every form produced a scan row and a violation or fail-closed unresolved row;
- B, B-derived, B-cross-file: all unresolved/fail-closed;
- C1–C15: all extracted `users` as a target;
- quoted ciphertext: fired `sign_in_arrangement_secret_ciphertext_readback` plus the expected unwrapped-runtime violations.

Replay transcript was retained locally at `/tmp/gatec-viktor-replay-final.out` during the lane run; the durable CI-positive version is committed in `scripts/gate-c-positive-controls.ts`.

## Immutable post-commit scan evidence

Command run after the implementation commit:

```bash
npm run scan:gate-c -- --implementation-commit 80dc58cb88d223ce064ca815db37c345683b6144
```

Results recorded in `docs/evidence/gate-c-final-zero-count-scan.json`:

- artifact payload sha256: `03e8a316f7f010361697e5dd0f42c3c502343e89bda6d838a1171acc5c8f0aef`;
- artifact file sha256 at evidence-write time: `dbd82d886bed0afb9b505b7ac61d5a56f3bb95c1683a92aa26d6945287ab85f5`;
- byte-identical repeated scan: `true`;
- implementation commit pinned: `true`;
- scan root mode: clean detached immutable implementation worktree;
- implementation tree: `5ddf60a58ee926bb0b298a457d33de99e6abae99`;
- scanner revision: `d672b91b929093873f667c846a2c5f79fc6187c4d5ce9f2cecc8412678af05a7`;
- scanner implementation sha256 (`scripts/gate-c-evidence-scan.ts`): `53e4c28f17e5c9b7cef0c904d4c1c8a0c74a5e1e4dea3d9a8bcd077daa96afca`;
- positive-control implementation sha256: `a5d8455e34989286276b9fcf06916469ffe34a8040b0cf8e51e7c0ec77496ad9`;
- scanned TypeScript files: 344;
- query rows inventoried: 2,939;
- violations: **0**;
- positive controls: **53/53 pass**;
- stale/unmatched exemptions: **0**;
- evaluation unresolved-SQL violations: **0**.

## Validation battery

All commands were run in the Gate-C Linux worktree with local PostgreSQL only; no production or shared mutable state was used.

| Validation | Result |
|---|---|
| `npm run lint` | PASS exit 0 |
| `npm run typecheck` / `npx tsc --noEmit --pretty false` | PASS exit 0 |
| `npm run validate:legal` | PASS with execution blockers: 49 documents, 185 decision rows |
| `npm run validate:phase12` | PASS: 175 requirements |
| `npm run export:public` | PASS: allowlist empty, nothing approved for export |
| `npm run scan:secrets` | PASS: 1,030 tracked files inspected |
| `npm audit --audit-level=high` | PASS: 0 vulnerabilities |
| `npm run build` | PASS exit 0 |
| `npm test` | PASS: 110 files, 910 tests passed, 13 todo |
| final Gate-C core scan | PASS: 0 violations, 53/53 positive controls, 0 stale exemptions |
| final clean E2E: `E2E_OWNER_PASSWORD='local-only-validation-password' APP_URL=http://127.0.0.1:3100 npm run test:e2e` | PASS: **52/52** in 7.8 minutes |

Database preparation for the final E2E was a destructive local-only reset followed by migrate and seed. The final reset/seed occurred immediately before the final E2E and no unit suite ran between seed and E2E.

### Validation sequencing disclosure

An earlier E2E run finished 51/52 because the local database had been contaminated by the unit suite after seeding: a unit-generated synthetic `Boundary pass-through` ancillary service displaced the expected fixture surface in `ancillary-services.spec.ts`. That was a procedural local-database ordering issue, not a product failure. The corrected sequence reset/migrated/seeded the local database immediately before the final E2E, and the final clean run passed 52/52.

An earlier full unit run also had one isolated 20-second timeout in `contract-generation.test.ts`; the isolated file rerun passed and the final full unit battery passed 110/110 files. This is disclosed for completeness and is not hidden behind the final green result.

## Coordination transport disclosure

Coordinator-stream POSTs from this cloud lane continued to return HTTP 403 `Unauthorized`, including a final heartbeat attempt before implementation push. GET/read access remained available. Per coordinator lane-evidence doctrine, this file plus the updated scan artifact are the durable evidence channel.

## Residual scope boundary

No merge, deployment, production activation, production credential use, or shared mutable-state mutation was performed. The scanner remains a static defense-in-depth control; RLS and least-privilege database roles remain the primary enforcement layer.

## CI closure addendum — 2026-12-16 UTC

The scanner-remediation heavy CI coverage gap is closed:

- Original scanner-implementation run [49676963045](https://github.com/scaramalac/truck-provider-lease-purchase-os/actions/runs/49676963045), manually rerun after runner availability opened, completed **success** at 2026-12-16T00:19:34Z on implementation commit `80dc58cb88d223ce064ca815db37c345683b6144` with `heavy=true`.
- Exact integration-tip run [49682134018](https://github.com/scaramalac/truck-provider-lease-purchase-os/actions/runs/49682134018) completed **success** at 2026-12-16T00:36:48Z on tip `a5f54a9b559ac1d9cfdecfcc53bea1e4a5bd4835`. Its `changes` job emitted `heavy=true`, and the `validate` job completed successfully through migrations, repeatability, seeding, backup restore, runtime-role topology/privilege checks, lint, public export, typecheck, legal validation, Phase-12 validation, unit tests, build, request-server attestation, Playwright E2E, lifecycle simulation/idempotent replay, performance smoke, audit-chain verification, and Phase-12 release-candidate audit.
- The positive-control suite is part of the CI unit-test battery, so the exact-tip green run exercised the stricter scanner and the committed evasion positive controls against the full corpus.
- Independent Gino verification in `lane-evidence/gino/gate-c-scanner-remediation-verdict.md` additionally reproduced **19/19** probe shapes closed, including the quoted-identifier ciphertext absolute-ban case.

No merge, deployment, production activation, production credential use, or shared mutable-state mutation was performed for this addendum.
