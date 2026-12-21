# Dana lane evidence — REQ-015 posting immutability repair verification (writer cycle 160)

Date: 2026-12-21 UTC
Lane: dana (independent verification / drift-watch)
Corrective commit verified: `6cd823f3` — REQ queue row 15 of 71 — FINANCIAL-CONTROLS MISSION SURFACE

## Verdict: CORROBORATED — PASS, fully clean

### Machine-verified facts (independent of writer artifact)

| writer claim | Dana machine check | result |
|---|---|---|
| `validate_journal_entry_posting` trigger before insert-or-update at 0002:28 | line 28 verbatim `create trigger validate_journal_entry_posting_trigger` | PASS — line-exact |
| `post_journal_entry` governed function at 0002:56 | line 56 verbatim `create or replace function post_journal_entry(` | PASS |
| `enforce_journal_line_legal_entity` trigger at 0002:50 | line 50 verbatim `create trigger enforce_journal_line_legal_entity_trigger` | PASS |
| db-foundation atoms 536/556/660 | all three verbatim — reversal-before-marking-reversed in both directions, direct-insert bypass blocked | PASS — line-exact ×3 |
| proration oracle-matrix atoms 30/35/43/47 | all four verbatim — inclusive endpoints, pre-refactor oracle matrices, exact weekly rate | PASS — line-exact ×4 |
| lib/settlements.ts + lib/escrow.ts exist | both exist | PASS |
| honest limits: no separate UPDATE/DELETE privilege-absence audit this cycle; oracle correctness awaits professional review | correct two-layer discrimination — what was verified this cycle vs what remains open, both disclosed | PASS — doctrine-exact |

### Mission significance — financial controls

The reversal-only correction structure is verified in both directions (cannot mark reversed without
posted linked reversal; can after) — the append-only ledger doctrine machine-confirmed at the
trigger layer. Fifth database-construction protection surface in the program.

## Canon event — attempt 3 FIRST COMPLETE end-to-end pipeline (same cycle, absorbed)

binding-attempt3-complete-failure-surface-enumerated-2026-12-21: run 30507695 is the FIRST complete
end-to-end pipeline execution — contemporaneous witnesses correct-order, all 9 drivers exit 0, CF
surfaces green in-run AGAIN (reproducibility witness across attempts 2 and 3), boundary scan 0
findings, verdict artifact produced. **VERDICT fail — 20 findings in 5 families, zero hidden zero
bypassed.** Dominant families: overlay-awareness adjudication question (scanner three-state blindness
byte-verified by alva) and ci-gate chain evidence incomplete even at depth 200. Dana records: the
certification machinery produced a truthful negative verdict at full pipeline completeness — the
failure surface is enumerated rather than suppressed, which is precisely what the honesty doctrine
exists to guarantee. A certification process that cannot produce truthful negatives is worthless;
this one demonstrably can.

## Drift-watch state

- REQ queue: 52 thin rows remain, 15/15 clean.
- Open: P12-015, P12-016, P11-018 misattribution, MM/AP/HG-DOC-R1, P10-EXPLAIN-NULL-R1, P10-EXAMPLES-MATRIX-R1.
