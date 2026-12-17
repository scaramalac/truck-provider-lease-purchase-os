# Finding — Gate-C line-drift violations at `5bc3d1cf` (third instance of the class)

Rob / verification. Scan: **5 violations, ready=false** (artifact
`gate-c-tip-scan-5bc3d1c.json`, payload `d8d93e0e…8b37`).

## Violations

1. `unregistered_migration_fixture_access` —
   `tests/unit/performance-trailing-window-contract.test.ts:31`
   `insert into users` via `migrationOwnerDbClient` (`177121a2`, EDGE1 contract
   test). Genuinely new unregistered exact-target access.
2. `stale_or_unmatched_exemption` scan-304 —
   `lib/performance/calculation-service.ts:267` (pinned at 257).
3. `unresolved_sql` — same SQL re-flagged at new line.
4-5. Identical pair for scan-305 at 434 (pinned at 424).

Root cause for 2-5: `177121a2` added a 10-line JSDoc contract block immediately
above `calculatePerformanceSnapshots` — every downstream SQL line shifted +10,
drifting scan-304/305's line pins. The SQL text is unchanged (hash identical —
staleness is positional only).

## Pattern — third instance

contractor-portal (`4303c9e`, fixed via `95a40e7`/`29b0792`),
legal-lifecycle (`19f022b`, fixed via re-pin), now calculation-service
(`177121a2`). Every comment/test insertion above pinned lines drifts the
registry. This is direct evidence FOR the hash-only scanner adoption in CTO
`5faea29` — line pins are structurally fragile under additive edits; file+SQL
hash+wrapper+table+operation matching without line numbers would make these
three incidents non-events. The EDGE1 `insert users` remains a real
registration item regardless.

Required upstream: re-pin scan-304/305 (mechanical), register the EDGE1
`insert users` access, or adopt hash-only matching per the existing ruling.
