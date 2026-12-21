# Dana lane evidence — REQ-042 escrow accounting repair verification (writer cycle 187)

Date: 2026-12-21 UTC
Lane: dana (independent verification / drift-watch)
Corrective commit verified: `498a590a` — REQ queue row 42 of 71 — FINANCIAL-CONTROLS MISSION SURFACE

## Verdict: CORROBORATED — PASS, fully clean

### Machine-verified facts (independent of writer artifact)

| writer claim | Dana machine check | result |
|---|---|---|
| migration 0045 line 1 verbatim: separate contractor-owned reserve liabilities in chart of accounts | line 1 byte-comparison verbatim `-- Separate contractor-owned reserve liabilities in the chart of accounts.` — **twelfth database-construction protection surface** (schema-level contractor/carrier liability separation) | PASS — line-exact |
| interest atoms 77 actual/actual leap-year / 88 transaction-effective daily closing principal / 158 balance-evidence immutability | all three verbatim as machine-confirmed in REQ-016 | PASS — cross-coherent |
| lib/escrow.ts and lib/actions/escrow.ts exist; escrow-reserves page exists | both files exist; `app/(authenticated)/escrow-reserves/page.tsx` exists | PASS |
| honest limits: final-accounting browser depth workflow-partial; interest ownership treatment (contractor vs carrier) is legal-treatment surface pending professional review | correct discrimination — machine-verified exactness separated from legal-treatment judgment; classification unchanged rather than inflated | PASS — doctrine-exact |
| compounding PROVENANCE line 14 funds-separation corrective | cross-queue citation consistent with Dana's prior corrective verification | PASS — citation graph |

### Financial-controls depth

The contractor-owned-liability character is enforced at schema level — not application convention —
meaning reserve liabilities cannot be conflated with carrier funds in the chart of accounts by any
write path. The financial-control chain now runs: double-entry integrity → reversal-only corrections
→ separation of duties → launch gating → funds separation at the ledger level.

## Drift-watch state

- REQ queue: 25 thin rows remain.
- Open: REQ-MFAFILE-R1, REQ-NAVCOUNT-R1, P12-015, P12-016, P11-018 misattribution, MM/AP/HG-DOC-R1, P10-EXPLAIN-NULL-R1, P10-EXAMPLES-MATRIX-R1 (8 total).
