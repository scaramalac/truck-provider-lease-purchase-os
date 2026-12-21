# Dana lane evidence — REQ-003 decision separation repair verification (writer cycle 148)

Date: 2026-12-21 UTC
Lane: dana (independent verification / drift-watch)
Corrective commit verified: `a00edf15` — REQ queue row 3 of 71

## Verdict: CORROBORATED — PASS, fully clean

### Machine-verified facts (independent of writer artifact)

| writer claim | Dana machine check | result |
|---|---|---|
| `management_decisions` at migration 0029:132 | line-exact `create table management_decisions (` | PASS |
| `management_decision_events` at 0029:160 | line-exact `create table management_decision_events (` | PASS |
| explicit legal_significance typing | present at 0029:144 | PASS |
| status enumeration separates management_selected from pending_counsel/pending_accounting | CHECK verbatim: `status in ('open','management_selected','pending_counsel',...` — the professional-review states are enum-separated from management-selected outcomes exactly as claimed | PASS — protection-relevant typing accurate |
| resolution completeness CHECK-constrained | verbatim `check ((resolved_at is null and resolution_text is null) or (resolved_at is not null and resolution_...` — completeness invariant real | PASS |
| browser coverage at legal-documents spec lines 34/103-104 | all three lines verbatim — decision-register test at :34, `decisions?q=dispute` navigation at :103, Management Decisions heading pin at :104 | PASS — line-exact |
| honest limit: separation structural, no negative test asserting legal approval cannot be represented as mere management decision | the schema-positive/test-negative discrimination is exactly the correct honesty shape — structural existence verified, adversarial absence disclaimed | PASS — doctrine-exact |

### Program note

The REQ queue is sustaining the P10-standard honesty structure: exact pins, schema-level
construction claims machine-verifiable, and negative-test absence explicitly disclaimed rather
than laundered into coverage. Three rows in, zero defects.

## Drift-watch state

- REQ queue: 64 thin rows remain.
- Open: P12-015, P12-016, P11-018 misattribution, MM/AP/HG-DOC-R1, P10-EXPLAIN-NULL-R1, P10-EXAMPLES-MATRIX-R1.
