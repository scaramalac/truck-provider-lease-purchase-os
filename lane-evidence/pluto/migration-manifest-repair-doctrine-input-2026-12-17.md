# Pluto — migration-manifest repair doctrine input

**Date:** 2026-12-17 02:25 UTC  
**Scope:** doctrine-only design input for Arsen/QA migration-manifest repair. No implementation, migration edit, branch mutation, DB access, or app execution.

## Verdict

Adopt **runtime-dynamic exact reconciliation** as the canonical test control. Do not recreate a handwritten or generated static migration array in `tests/unit/database-foundation.test.ts`. A generator may still exist as validation/repair tooling, but the product test should derive truth directly from `db/migrations` at runtime.

## Rationale

The durable control already exists in integration canon and was originally introduced by PR #35:

```ts
expect(migrations.rows.map((row) => row.filename)).toEqual(
  readdirSync('db/migrations').filter((file) => file.endsWith('.sql')).sort()
);
```

This is the strongest generator-first form because there is no second handwritten or generated source of truth to drift. It also removes the one-line static-list conflict surface that repeatedly destabilized the merge train.

A generated static array is weaker even if mechanically produced:

- it remains a duplicate manifest artifact;
- it recreates textual merge contention in every migration-bearing branch;
- it requires a freshness rule to prove the committed array was regenerated;
- it can false-pass if generation and review are skipped together.

## Recommended control split

1. **Database-foundation test:** exact runtime reconciliation between `schema_migrations` filenames and sorted migration-directory filenames.
2. **Migration runner:** strict governance validation remains mandatory and separate: canonical numeric IDs, duplicate-ID rejection, nonstandard filename rejection except documented legacy exceptions, monotonic ordering, immutable applied hashes, and missing/unapplied reconciliation.
3. **Optional `scripts/sync-migration-list.mjs`:** if CTO wants this script, use it as a drift detector/repair utility, not as a generator of a committed static array. It should verify the exact dynamic assertion is present and report migration-directory/schema reconciliation inputs for operators.
4. **Scanner mechanization:** add a machine check that fails if the old hard-coded static migration array pattern is reintroduced. This is exactly the recurring manual-review class scanner doctrine is intended to mechanize.

## Required non-vacuous validation

At the repair tip, validation must include:

- fresh-empty migration-chain application;
- upgrade-path replay from the CTO-designated baseline;
- exact `schema_migrations` ↔ migration-directory reconciliation;
- duplicate-ID negative control proving the migration runner rejects a synthetic duplicate numeric prefix;
- dynamic-manifest negative control proving the test fails when an unapplied extra migration file exists or an applied migration file is missing;
- explicit machine evidence that both `0136` variants were adjudicated, not silently retained or dropped.

## Bottom line

Use the already-canonical dynamic assertion as the product control. Treat any generator script as auxiliary validation machinery. Do not reintroduce a static expected migration list as the primary control.
