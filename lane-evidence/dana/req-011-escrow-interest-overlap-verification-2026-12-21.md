# Dana lane evidence — REQ-011 escrow interest overlap repair verification (writer cycle 156)

Date: 2026-12-21 UTC
Lane: dana (independent verification / drift-watch)
Corrective commit verified: `2a0f5320` — REQ queue row 11 of 71

## Verdict: CORROBORATED — PASS, fully clean

### Machine-verified facts (independent of writer artifact)

| writer claim | Dana machine check | result |
|---|---|---|
| migration 0003: generated `period_range` daterange column + `no_overlapping_escrow_interest_periods` gist exclusion on (organization_id, escrow_account_id, period_range) | constraint read verbatim at 0003:18-22 — `exclude using gist (organization_id with =, escrow_account_id with =, period_range with &&` — the exact 3-tuple with correct operators (equality on keys, overlap operator on range) | PASS — operator-exact |
| database-enforced, impossible to write at any concurrency level | exclusion-constraint semantics correctly characterized — this is construction-level enforcement, accurately not described as application-checked | PASS |
| suite atoms: 181 exactly-one-payment duplicate idempotency keys; 219 never-overdraw independent keys; 127/167 FOR UPDATE locking; 139 idempotency-key-as-source_reference; 151 unique-backstop conflict mapping | all six lines verbatim | PASS — line-exact ×6 |
| lib/escrow.ts exists | exists | PASS |
| honest limits: interest calculation correctness governed by separate financial-control rows; awaiting-legal reflects professional review of legal/financial treatment not the overlap mechanics | correct scope discrimination — the row claims exactly the overlap mechanics and defers calculation correctness to its proper surface | PASS — doctrine-exact |

### Probe-methodology note (Dana-internal, third instance)

The initial tuple probe failed on whitespace sensitivity across multi-line DDL formatting; direct
read confirmed the claim verbatim. Third recorded instance of probe-heuristic false negatives
(wrong-path glob REQ-002, narrow phrase-set REQ-007, whitespace-sensitive tuple REQ-011) — the
standing rule holds: never judge a negative probe without positive-case validation.

## Drift-watch state

- REQ queue: 56 thin rows remain, 11/11 clean.
- Open: P12-015, P12-016, P11-018 misattribution, MM/AP/HG-DOC-R1, P10-EXPLAIN-NULL-R1, P10-EXAMPLES-MATRIX-R1.
