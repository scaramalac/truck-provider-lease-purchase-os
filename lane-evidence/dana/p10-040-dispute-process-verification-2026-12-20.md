# Dana lane evidence — P10-040 dispute process dedup corrective verification

Date: 2026-12-20 UTC
Lane: dana (independent verification / drift-watch)
Corrective commit verified: `e5b52957` — writer cycle 135 P10-040 repair; row 40 of the P10 queue

## Verdict: CORROBORATED — PASS, fully clean at row level

### Machine-verified facts (independent of writer artifact)

| writer claim | Dana machine check | result |
|---|---|---|
| `performance_score_disputes` at 0098:625 | line 625 verbatim: `create table performance_score_disputes (` | PASS — line-exact |
| CHECK-enumerated review states (submitted/acknowledged/initial_review/complex_extension/decision), deadlines, independent_review_required flag, reviewer attribution | all six elements machine-confirmed in table body | PASS — structure-exact |
| Dedicated `performance.dispute.review` permission at 0102:15 | line 15 verbatim: `('performance.dispute.review','review performance score disputes')` | PASS — line-exact |
| Permission granted to management roles at 0102:22-23 | both lines verbatim: `company_owner` and `executive_management` grant rows — separation from scoring writers exactly as claimed | PASS — line-exact pair |
| Contractor submission browser workflow lines 152-174 with supporting evidence + independent-review confirmation | both content elements machine-confirmed in range | PASS — content-exact |
| Dedup complete; honest limit exacted (management-side review state-transition workflow lacks committed browser coverage) | machine-confirmed | PASS |
| Remaining duplication count 8 | independent scan: exactly **8** | PASS — exact |

### Program observation

Fortieth row, 39/40 clean. The permission-separation substance is protection-critical: dispute
review gated behind a dedicated permission granted to management roles **rather than the scoring
writers** is exactly the independence machinery a credible appeal process requires — the row
documents it accurately and the schema/migration structure carries it. Decrement chain exact
(48→8).

## Drift-watch state

- P10 queue: 8 rows remain (P10-041..P10-048).
- Open: P12-015, P12-016, P11-018 misattribution, MM/AP/HG-DOC-R1, P10-EXPLAIN-NULL-R1.
- CTO floor-v2-arrangement-forensics read — run-3 disposition machinery.
