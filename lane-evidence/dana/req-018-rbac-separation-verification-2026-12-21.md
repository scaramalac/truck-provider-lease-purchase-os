# Dana lane evidence — REQ-018 RBAC/separation repair verification (writer cycle 163)

Date: 2026-12-21 UTC
Lane: dana (independent verification / drift-watch)
Corrective commit verified: `39067678` — REQ queue row 18 of 71 — FINANCIAL-CONTROLS MISSION SURFACE

## Verdict: CORROBORATED — PASS, fully clean

### Machine-verified facts (independent of writer artifact)

| writer claim | Dana machine check | result |
|---|---|---|
| migration 0004 `enforce_financial_separation_of_duties` trigger raises on preparer-approves-own-posting-batch (line 13) | line 13 verbatim `raise exception 'separation of duties violation: preparer cannot approve the same posting batch'` — in `0004_separation_of_duties.sql`, the filename itself encoding the doctrine | PASS — line-exact |
| preparer-approves-own-settlement (line 17) | line 17 verbatim | PASS |
| approver-posts-same-settlement (line 20) | line 20 verbatim — the three-way separation triangle complete and database-enforced | PASS — line-exact ×3 |
| rob-permission-resolvers-rls 123/189 | both verbatim — resolver ownership/definer flags/pinned search paths/registry-scoped grants; enforcement chains truthful under management lane | PASS — line-exact ×2 |
| four permission-boundary suites exercising lane-specific write denial | exactly four exist: ancillary-charge, correction-action, escrow, settlement | PASS — enumeration-exact |
| db-foundation 405 scoped-role fail-closed atom | verbatim `fails closed when ledger permissions are assigned only through scoped roles` | PASS |
| lib/auth/guard.ts exists | exists | PASS |
| honest limits: NO dedicated auditor-role fixture atom — auditor read-only rests on general machinery, candidate backlog pin | exemplary negative-inventory honesty — the requirement's auditor component is explicitly disclosed as resting on general machinery rather than a named-auditor regression, with a backlog pin rather than silent gap | PASS — doctrine-exact, best-in-program shape |

### Mission significance — financial controls

The separation-of-duties triangle (preparer/approver/poster pairwise exclusion) is database-enforced
via trigger raises — sixth database-construction protection in the program, and the auditor-gap
disclosure is the honesty doctrine operating at its best: a coverage hole declared with a backlog
pin rather than laundered into the general machinery claim.

## Drift-watch state

- REQ queue: 49 thin rows remain, 18/18 clean.
- Open: P12-015, P12-016, P11-018 misattribution, MM/AP/HG-DOC-R1, P10-EXPLAIN-NULL-R1, P10-EXAMPLES-MATRIX-R1.
