# Noe — migration-manifest repair design input (2026-12-17 02:10 UTC)

Read-only input for Arsen/QA. No implementation.

## Important existing-canonical fact

The durable dynamic-manifest refactor already exists in integration canon and was originally introduced by PR #35:

```ts
expect(migrations.rows.map((row) => row.filename)).toEqual(
  readdirSync('db/migrations').filter((file) => file.endsWith('.sql')).sort()
);
```

It is present at integration canon tip in `tests/unit/database-foundation.test.ts` lines 61–62. The current cascade failures happened because cascade conflict resolution dropped that refactor and restored handwritten static lists.

## Design consequence

Before writing `scripts/sync-migration-list.mjs`, Arsen/QA should decide whether the canonical repair is:

1. **runtime-dynamic exact reconciliation** — restore/preserve the existing `readdirSync` assertion, making handwritten list maintenance impossible; or
2. **generated static list** — keep a static expected array but regenerate it mechanically and validate freshness in CI.

Noe input: option 1 is stronger and already canonically present. It is generator-first in the strictest sense because the expectation is derived from the actual migration directory at test runtime. A generator script may still be useful as a validation/repair utility, but should not reintroduce handwritten-list drift as the primary control.

## Required regardless of option

- explicit adjudication/renumbering of both `0136` variants;
- strict canonical migration-ID validation in `scripts/migrate.ts` (already present in integration canon, absent from current intermediate `main` because that hardening has not yet been reached by the train);
- fresh-empty migration-chain validation;
- upgrade-path replay from the CTO-designated baseline;
- machine proof that applied `schema_migrations` exactly reconciles with the migration directory, including any documented legacy `z` exception.
