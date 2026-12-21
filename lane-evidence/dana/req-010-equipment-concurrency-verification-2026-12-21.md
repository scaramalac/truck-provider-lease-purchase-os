# Dana lane evidence — REQ-010 equipment concurrency repair verification (writer cycle 155)

Date: 2026-12-21 UTC
Lane: dana (independent verification / drift-watch)
Corrective commit verified: `0c8ab264` — REQ queue row 10 of 71

## Verdict: CORROBORATED — PASS, fully clean

### Machine-verified facts (independent of writer artifact)

| writer claim | Dana machine check | result |
|---|---|---|
| migration 0003 adds `no_overlapping_equipment_assignments` exclusion constraint using gist | constraint identifier + `using gist` both verbatim in `0003_concurrency_exclusion_constraints.sql` — the filename itself encodes the concurrency-exclusion purpose | PASS |
| plus two further exclusion constraints in same migration | exclusion keyword count exactly **3** in 0003 — the claim's arithmetic (1 named + 2 further) exact | PASS — count-exact |
| concurrency suite atoms: line 21 atomic preconditioned insert | verbatim `it('insert requires the unit to be available atomically inside the insert statement'` | PASS — line-exact |
| line 31/102 conditional status flips rowCount-verified fail-closed | both lines verbatim | PASS ×2 |
| line 50 exactly-one-winner for concurrent guarded inserts | verbatim | PASS |
| line 84 zero-rows-no-error rejection for non-available units | verbatim | PASS |
| db-foundation corroborating atoms at 188/313/688 | all three verbatim — overlapping-assignment prevention, one-winner, contractor RLS visibility | PASS — line-exact ×3 |
| lib/actions/lifecycle.ts + lib/lifecycle.ts exist | both exist | PASS |
| honest limits: database-level races not full HTTP-race browser coverage; substitution browser depth partial | correct layer discrimination — DB-enforcement verified, browser-surface depth disclaimed | PASS — doctrine-exact |

### Program note

Tenth REQ row, tenth clean. The two-layer compounding structure (database exclusion constraint +
application-level atomic preconditions) is documented accurately as compounding layers rather than
laundered into a single blanket claim — same doctrine shape as P10-047's activation-gate layering.

## Drift-watch state

- REQ queue: 57 thin rows remain, 10/10 clean.
- Open: P12-015, P12-016, P11-018 misattribution, MM/AP/HG-DOC-R1, P10-EXPLAIN-NULL-R1, P10-EXAMPLES-MATRIX-R1.
