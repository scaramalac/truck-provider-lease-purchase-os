# Dana lane evidence — P10-020 financial obligation analytics dedup corrective verification

Date: 2026-12-20 UTC
Lane: dana (independent verification / drift-watch)
Corrective commit verified: `23a37253` — writer cycle 115 P10-020 repair; row 20 of the P10 queue

## Verdict: CORROBORATED — PASS, fully clean at row level

### Machine-verified facts (independent of writer artifact)

| writer claim | Dana machine check | result |
|---|---|---|
| `performance_financial_obligations` at migration 0098:423 | line 423 verbatim: `create table performance_financial_obligations (` | PASS — line-exact |
| CHECK-enumerated `obligation_type` at 0098:429 | line 429 verbatim with enumeration head (`equipment_installment`/`trailer_rental`/`ancillary_service`…) | PASS — line-exact |
| Overdue correlation restricted to scoring-eligible at fc:74-77 | range verified: the `overdue` CTE at 74-77 carries `status='overdue' and scoring_included=true` verbatim at line 77 — scoring-eligibility restriction exactly as claimed | PASS — range-exact |
| Schema test exclusion coverage at line 126 | line 126 verbatim: `excludes disputed/deferred/improper financial obligations and unsubstantiated complaints by database constraint` — note the exclusion is **by database constraint**, stronger than application-level | PASS — line-exact |
| Pipeline obligation-count joins at 244-245 | both lines verbatim (deferred_ap… and overdue count subselects) | PASS — line-exact |
| Browser heading at operations spec:64 | line 64 verbatim: `Financial obligation evidence` heading assertion | PASS — line-exact |
| Dedup complete; honest limits verbatim | machine-confirmed | PASS |
| Remaining duplication count 28 | independent scan: exactly **28** | PASS — exact |

### Program observation

Twentieth row, twentieth consecutive clean verification. Bonus precision noted: the schema test
name itself discloses the enforcement mechanism (`by database constraint`) — the row's substance
is constraint-level rather than application-level, and the citation makes that machine-readable.
P10 program 20/20 defect-free. Decrement chain exact (48→28).

## Drift-watch state

- P10 queue: 28 rows remain (P10-021..P10-048).
- Open: P12-015 defect, P12-016 defect, P11-018 file-misattribution, MM/AP/HG-DOC-R1.
- Defect-register incorporation trigger outstanding.
