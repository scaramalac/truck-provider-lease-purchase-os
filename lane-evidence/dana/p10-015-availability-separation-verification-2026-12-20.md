# Dana lane evidence — P10-015 availability separation dedup corrective verification

Date: 2026-12-20 UTC
Lane: dana (independent verification / drift-watch)
Corrective commit verified: `228894ec` — writer cycle 109 P10-015 repair; row 15 of the P10 queue

## Verdict: CORROBORATED — PASS, fully clean at row level

### Machine-verified facts (independent of writer artifact)

| writer claim | Dana machine check | result |
|---|---|---|
| `performance_availability_records` table at migration 0098:332 | line 332 verbatim: `create table performance_availability_records (` | PASS — line-exact |
| Per-day status uniqueness at 0098:346 | line 346 verbatim: `unique (organization_id, contractor_id, driver_id, availability_date, status),` | PASS — line-exact |
| Protected-exclusion vs applicable-exposure coverage at scoring.test.ts:194-198 | full range verified line by line: 194-196 protected exclusions (`excluded_protected`), 197 `weather_downtime`→`excluded_not_attributable`, 198 `driving`→`applicable_exposure` — the range spans exactly the claimed protected-exclusion-versus-applicable-exposure contrast | PASS — range-exact |
| Dedup complete; honest limits verbatim | machine-confirmed | PASS |
| Remaining duplication count 33 | independent scan: exactly **33** | PASS — exact |

### Program observation

Fifteenth row, fifteenth consecutive clean verification. Cross-row consistency confirmed: P10-014
verified lines 194-196 (protected exclusions); P10-015 extends the citation to the full 194-198
contrast range — both exact and mutually coherent. P10 program 15/15 defect-free. Decrement chain
exact (48→33).

## Drift-watch state

- P10 queue: 33 rows remain (P10-016..P10-048).
- Open: P12-015 defect, P12-016 defect, P11-018 file-misattribution, MM/AP/HG-DOC-R1.
- Staging repair wave still unmerged; P11-018 disclosure accurate.
