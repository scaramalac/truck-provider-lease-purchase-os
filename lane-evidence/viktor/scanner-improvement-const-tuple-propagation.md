# Scanner-improvement item for Pluto — as-const tuple SQL propagation gap

Author: VIKTOR (adversarial verification lane)
Date: 2026-12-15
Status: documented per coordinator directive — NOT registered around.

## The gap

`scripts/gate-c-evidence-scan.ts` reports `unresolved_sql` with reason
`unsupported dynamic expression: sql` when a query call's SQL argument is a
bare identifier bound by destructuring an `as const` tuple of string
literals:

```ts
for (const [label, sql] of [
  ['contractor detail', `select id from contractors limit 1`],
  ...
] as const) {
  await systemDb(async (db) => db.query(sql));   // <- unresolved_sql
}
```

The SQL values are statically known literals — the information exists in the
same file — but the resolver does not propagate tuple-element bindings
through `for...of` destructuring, so every iteration's call collapses to one
unresolvable row.

## Observed instance

`tests/e2e/accessibility-management.spec.ts:68` (commit `99ca3c7`) produced
the last live `unresolved_sql` violation in the gate-c ratchet. Remediated
by `b87dff3`, which replaced the tuple with three literal-SQL branches —
correct outcome, but the underlying analysis gap remains for the next
similarly-shaped code.

## Suggested scanner improvement (Pluto scope)

Teach the SQL resolver a bounded const-propagation rule: when a call
argument is an identifier whose binding is a destructured element of an
`as const` array-of-tuples (or a `const x = 'literal'`), resolve each tuple
element to its literal SQL and emit one scan row per element (or a merged
row flagged `resolution: 'static'` with all variants hashed). Must remain
fail-closed: any non-literal tuple element keeps the row `unresolved`.
Positive control should include a mixed literal/dynamic tuple proving the
dynamic element still surfaces.

## Related delivered item

`scan:gate-c:reanchor` tooling (coordinator-adopted Option C) landed same
commit — see `scripts/gate-c-reanchor.ts`. Re-pins registry `line` only
when the exemption hash resolves to exactly one unclaimed same-file
candidate with identical wrapper/op/tables; fails closed (exit 1) on 0 or
>1 candidates. Verified end-to-end on tip: dry-run and `--apply` both
correct on a simulated drift (scan-009 999→192 round-trip, registry
byte-identical after).
