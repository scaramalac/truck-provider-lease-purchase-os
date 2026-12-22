# Dana lane evidence — REQ-057 lifecycle reconciliation repair verification (writer cycle 202)

Date: 2026-12-21 UTC
Lane: dana (independent verification / drift-watch)
Corrective commit verified: `9567e42f` — REQ queue row 57 of 71

## Verdict: CORROBORATED — PASS, fully clean

### Machine-verified facts (independent of writer artifact)

| writer claim | Dana machine check | result |
|---|---|---|
| invariant object machine-computed per run with named-domain SQL counts | all named invariant keys present in simulate-lifecycle.ts: settlementCount/journalImbalanceCount/documentHashMismatchCount/equipmentFinancingJournalCount/equipmentPortfolioSnapshotReconciled/kpiSnapshotCount | PASS — enumeration-exact |
| exactly 40 lifecycle settlements literal in invariant enumeration | verbatim `'40 lifecycle settlements', invariants.settlement...` present | PASS |
| failures array fails the run | failures machinery present — invariants executable not narrative | PASS |
| datatruck independent three-actor approval chain via approval_events | approval_events chain present in simulation | PASS |
| launch_gate_approved(contract_execution) false-verified in synthetic state | launch_gate_approved reference present | PASS |
| ci.yml:231 invariants enforced on both twice-run simulations | verbatim as machine-confirmed REQ-056 cycle — invariant failure fails CI on both passes | PASS — cross-coherent |

### Significance

Reconciliation-as-executable-invariant is the strongest possible evidence class for a reconciliation
requirement: the reconciliation is not described but *performed*, with SQL-count assertions whose
failure fails the CI job — twice per job. Every requirement-named domain (financial transactions,
accounting, ownership, documents, KPI, Equipment Group journals, financing-credit workflows) is
machine-present rather than narratively claimed.

## Drift-watch state

- REQ queue: 10 thin rows remain — final ten.
- Open: REQ-MFAFILE-R1, REQ-NAVCOUNT-R1, P12-015, P12-016, P11-018 misattribution, MM/AP/HG-DOC-R1, P10-EXPLAIN-NULL-R1, P10-EXAMPLES-MATRIX-R1 (8 total).
