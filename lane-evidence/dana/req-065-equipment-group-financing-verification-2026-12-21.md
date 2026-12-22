# Dana lane evidence — REQ-065 Equipment Group financing repair verification (writer cycle 210)

Date: 2026-12-21 UTC
Lane: dana (independent verification / drift-watch)
Corrective commit verified: `f3ff383a` — REQ queue row 65 of 71 — FINANCIAL-CONTROLS MISSION SURFACE

## Verdict: CORROBORATED — PASS, fully clean

### Machine-verified facts (independent of writer artifact)

| writer claim | Dana machine check | result |
|---|---|---|
| ega:373 exact acquisition capitalization + balanced journal + audit in one operation | verbatim | PASS |
| ega:590 input validation before session lookup or mutation | verbatim — validation-before-mutation ordering | PASS |
| ega:620 authenticated session before mutation | verbatim | PASS |
| ega:640 rolls back all five mutation surfaces when substrate absent | verbatim — atomicity exact across valuation/acquisition/equipment/journal/audit | PASS — strongest atomicity claim |
| ega:663 permission required before ANY mutation across entire financing family | verbatim — universal authorization-before-mutation | PASS |
| ega:707 delinquency exact enum/boundary/audit/tenant matrix | verbatim | PASS |
| ega:812 recovery forced legal-review state, negative cents rejected before mutation | verbatim — lawful recovery workflow machine-gated | PASS |
| ega:906 credit-loss forced accounting review, out-of-range rejected | verbatim | PASS |
| ps:7 landed-cost arithmetic/valuation evidence/tenant RLS/nonnegative measures | verbatim | PASS |
| ps:40 surrogate-actor batches forbidden on production | verbatim — synthetic/production separation at the batch layer | PASS |

### Financial-controls significance

The financing workflow chain now machine-verified with correct enforcement ordering everywhere:
validation before mutation, authentication before mutation, authorization before mutation, atomic
rollback across five surfaces. Forced legal-review on recovery and forced accounting-review on
credit-loss are human-in-the-loop gates for the judgment-requiring decisions — machinery handles
exactness, humans handle judgment, exactly the right division.

## Drift-watch state

- REQ queue: 2 thin rows remain.
- Open: REQ-E2ECOUNT-R1, REQ-MFAFILE-R1, REQ-NAVCOUNT-R1, P12-015, P12-016, P11-018 misattribution, MM/AP/HG-DOC-R1, P10-EXPLAIN-NULL-R1, P10-EXAMPLES-MATRIX-R1 (9 total).
