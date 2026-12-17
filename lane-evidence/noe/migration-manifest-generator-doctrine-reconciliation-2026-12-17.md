# NOE — migration-manifest generator doctrine reconciliation (2026-12-17)

**Purpose:** prevent implementation drift from CTO `afc6fc4`/`f26297b` wording. This is doctrine input, not implementation.

## Reconciled rule

CTO correctly requires machine-first migration-list governance so handwritten drift cannot recur. Integration canon already satisfies the strongest form of that rule in `tests/unit/database-foundation.test.ts`: runtime-dynamic exact reconciliation of `schema_migrations` filenames to `readdirSync('db/migrations').filter(...).sort()`.

Therefore `scripts/sync-migration-list.mjs`, if built, must **not** regenerate or overwrite a static expected array in that test. There is no static expectation left to regenerate. Its correct role is one or more of:

1. emit a machine migration manifest artifact (filename, numeric identifier, sha256, ordering metadata) for certification evidence;
2. validate canonical filename shape, duplicate numeric IDs, documented legacy z-pairs, and monotonic ordering;
3. assert the dynamic reconciliation control remains present;
4. detect/repair drift in any legacy consumer that still uses a handwritten list;
5. support upgrade/fresh-chain evidence packaging.

## Acceptance boundary

After the 0136 renumber, validation is green only if fresh-chain execution and the dynamic database-foundation test reconcile exactly at the candidate. A generated static array is not an acceptable substitute unless CTO explicitly rejects the dynamic-manifest doctrine; no such rejection exists in canon.

This reconciles CTO's generator-first process directive with Pluto `66d78c1` and Noe's convergence input without weakening the CTO ruling.
