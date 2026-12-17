# PLUTO — migration-list sync generator residual review (2026-12-17)

Reviewer: Pluto, evidence-only. Subject: Arsen `d204dcb` / steward record `c9dfc41`.

## Verdict

`scripts/sync-migration-list.mjs` is directionally correct as transitional machinery because it no-ops when the test already uses runtime-dynamic `readdirSync` reconciliation. It is not yet certification-grade generator governance: it can canonize an arbitrary undocumented z-suffix collision into a handwritten static expectation.

## Positive findings independently verified

On integration, the existing test already uses:

```ts
toEqual(readdirSync('db/migrations').filter((file) => file.endsWith('.sql')).sort())
```

Running:

```text
node scripts/sync-migration-list.mjs --check
exit 0
test already reads db/migrations mechanically — handwritten list fully deprecated, nothing to sync
```

This matches the stronger runtime-dynamic reconciliation doctrine: the integration branch does not regress to a second handwritten migration source of truth.

## Reproduced residual — undocumented z collision canonized

In an isolated temp tree with files:

```text
0001_a.sql
0002_a.sql
0002z_evil.sql
```

and a static expectation containing only the first two files, `node sync-migration-list.mjs` exited 0 and rewrote the expectation to include `0002z_evil.sql`.

Reason: duplicate detection treats the full `0002z` token as distinct from `0002`, so same-number z collisions are not detected. There is also no allowlist binding z-suffix acceptance to the documented legacy filenames (`0158z`, `0181z`, `0204z`).

That contradicts the steward/CTO doctrine that z-suffix shape is pre-existing legacy canon and is not available for new collisions. New same-number collisions must renumber forward; generator machinery must fail closed, not canonize the evasion.

## Required repair

Before relying on this generator at convergence or in CI:

1. group by the numeric portion only, stripping z suffixes for collision detection;
2. allow exact documented legacy z-pair filenames only;
3. fail loud on any other z-suffixed collision or undocumented z filename participating in a numeric collision;
4. add machine positive controls proving undocumented z collisions are rejected;
5. wire `--check` into CI if handwritten static lists remain anywhere in scope.

No implementation by Pluto. This is a machinery residual review only.
