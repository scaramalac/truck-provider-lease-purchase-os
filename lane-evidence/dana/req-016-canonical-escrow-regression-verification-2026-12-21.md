# Dana lane evidence — REQ-016 canonical escrow regression repair verification (writer cycle 161)

Date: 2026-12-21 UTC
Lane: dana (independent verification / drift-watch)
Corrective commit verified: `f2040c26` — REQ queue row 16 of 71 — FINANCIAL-CONTROLS MISSION SURFACE

## Verdict: CORROBORATED — PASS, fully clean, exact-to-the-cent

### Machine-verified facts (independent of writer artifact)

| writer claim | Dana machine check | result |
|---|---|---|
| line 132 dedicated regression account test | verbatim `it('preserves the canonical escrow principal/interest separation in a dedicated regression account'` | PASS — line-exact |
| fixture rows 140-142: deposit 1,000,000 cents 2026-01-01; interest_accrual 10,000 cents 2026-03-31; interest_payment 10,000 cents 2026-04-05 | all three rows verbatim — `1000000` deposit dated 2026-01-01 at :140, `10000` accrual dated 2026-03-31 at :141, `10000` payment dated 2026-04-05 at :142 — **values exact to the cent and to the date** | PASS — value-exact ×3 |
| assertion tuple line 154 (principal 1000000, interest 0, paid 10000) | verbatim `expect(result.rows[0]).toEqual({ principal: '1000000', interest: '0', paid: '10000' })` — ending principal exactly $10,000, interest payable exactly $0 as the requirement specifies | PASS — to-the-cent exact |
| corroborating atoms 77/88/158 | all three verbatim — actual/actual leap-year interest, transaction-effective daily closing principal, daily-balance-evidence immutability | PASS — line-exact ×3 |
| honest limits: arithmetic separation/conservation verified, not legal correctness of interest treatment; one canonical path not full rate/period matrix | correct discrimination — arithmetic machine-verified, legal treatment honestly deferred; coverage scope exact | PASS — doctrine-exact |

### Mission significance — financial controls

The canonical regression is exactly what the requirement specifies and nothing more: the writer
correctly resisted inflating one canonical path into matrix coverage. The immutability pin at :158
(daily-balance-evidence) compounds the financial-evidence integrity chain Dana verified in REQ-015.

## Drift-watch state

- REQ queue: 51 thin rows remain, 16/16 clean.
- Open: P12-015, P12-016, P11-018 misattribution, MM/AP/HG-DOC-R1, P10-EXPLAIN-NULL-R1, P10-EXAMPLES-MATRIX-R1.
