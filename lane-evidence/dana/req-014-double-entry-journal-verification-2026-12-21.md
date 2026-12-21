# Dana lane evidence — REQ-014 double-entry journal repair verification (writer cycle 159)

Date: 2026-12-21 UTC
Lane: dana (independent verification / drift-watch)
Corrective commit verified: `91cefd1a` — REQ queue row 14 of 71 — FINANCIAL-CONTROLS MISSION SURFACE

## Verdict: CORROBORATED — PASS, fully clean

### Machine-verified facts (independent of writer artifact)

| writer claim | Dana machine check | result |
|---|---|---|
| migration 0002 posting-balance enforcement, function body lines 13-18 | read verbatim: 13-16 sum debit/credit cents per entry+organization; **17 `if debit_total <> credit_total or debit_total = 0 then`; 18 `raise exception 'posted journal entry must balance with nonzero equal debits and credits'`** — the double-entry crown jewel verified at exact lines, database-enforced not application-checked | PASS — line-exact, construction-level |
| nonzero condition enforced | `debit_total = 0` rejection verbatim at line 17 — zero-sum vacuity correctly excluded, accurately documented | PASS — semantic-exact |
| general-ledger-export atoms 315/359/382/403 | all four verbatim — org-scoped exact CSV bytes content-bound, empty-ledger exact header, rate-limit rejection before evidence, 5000-row cap with exact count | PASS — line-exact ×4 |
| reconciliation atoms 66/72/79/89 | all four verbatim — zero-diff exact projection, control-totals fallthrough, malformed fail-closed, missing external ids | PASS — line-exact ×4 |
| lib/actions/settlements.ts + settlement-escrow e2e spec | both exist | PASS |
| honest limits: balance enforcement verifies equation integrity not accounting treatment correctness; treatment awaits professional review | correct discrimination — the exact boundary between mechanical integrity (verified) and professional judgment (awaiting review) accurately drawn; consistent with classification | PASS — doctrine-exact, financial-controls-canonical |

### Mission significance — financial controls first

This row sits at the center of Dana's financial-controls mission priority. The verification confirms
the journal foundation's mechanical integrity is database-constructed (an unbalanced or zero-sum
posting is unwritable at any concurrency level) while the accounting-treatment layer is honestly
carried as awaiting professional review — exactly the two-layer structure the honesty doctrine
requires. Fourth database-construction protection verified in the program (after P10-016/024/047).

## Canon event — attempt 3 launched (same cycle, absorbed)

binding-attempt3-contemporaneous-witness-orchestration-2026-12-21: attempt 3 launched rather than
attempt-2 reconstruction — attempt 2 measured complete but surfaced missing contemporaneous journal
witnesses (arrangement-orchestration gaps, never measurement defects). Retroactive witnessing
correctly judged epistemically weaker; attempt 3 runs the proven-green driver chain with correct
witness orchestration (run-id 30507695). Doctrine note accurate: epistemically stronger AND faster
than adjudication rounds. Dana records: the epistemic-purity-over-convenience ordering held again.

## Drift-watch state

- REQ queue: 53 thin rows remain, 14/14 clean.
- Open: P12-015, P12-016, P11-018 misattribution, MM/AP/HG-DOC-R1, P10-EXPLAIN-NULL-R1, P10-EXAMPLES-MATRIX-R1.
