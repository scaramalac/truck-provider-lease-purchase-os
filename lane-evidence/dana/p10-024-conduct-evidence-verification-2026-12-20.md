# Dana lane evidence — P10-024 conduct evidence dedup corrective verification

Date: 2026-12-20 UTC
Lane: dana (independent verification / drift-watch)
Corrective commit verified: `ed434c68` — writer cycle 119 P10-024 repair; row 24 of the P10 queue

## Verdict: CORROBORATED — PASS, fully clean at row level

### Machine-verified facts (independent of writer artifact)

| writer claim | Dana machine check | result |
|---|---|---|
| Conduct metrics at scoring.ts:141-142 | both lines verbatim: `material_contract_breach_weighted` (3 pts) at 141, `dishonesty_unauthorized_conduct_weighted` (2 pts) at 142 | PASS — range-exact |
| **Crown-jewel verification gate CHECK at 0098:136** | line 136 verbatim: `check (scoring_included = false or attribution_status in ('verified_attributable','verified_partially_attributable'))` — no incident enters scoring without verified adjudication, **by database construction**, exactly as claimed | PASS — line-exact |
| Source records table/types/permissible-use at 0098:141/146/153 | all three verbatim (table creation; CHECK-enumerated source_type incl. manual_review class; permissible_use_status with default+CHECK) | PASS — line-exact |
| Dishonesty maxPoints pinned at scoring.test.ts:29 | line 29 verbatim: pin lookup on `dishonesty_unauthorized_conduct_weigh…` definitions | PASS — line-exact |
| Conduct weights at 41/61, missing-source-data at 81 | all three verbatim (`category('conduct', 100)` ×2; `category('conduct', null, 'missing_source_data')`) | PASS — line-exact |
| manual_review/restricted_preemployment_only insertion at schema:94-95 | line 94 insert into performance_event_source_records verbatim; line 95 verbatim: `values($1,$2,$3,'manual_review',$4,$5,'restricted_preemployment_only',true,true)` — exact pair | PASS — range-exact |
| Dedup complete; honest limits verbatim | machine-confirmed | PASS |
| Remaining duplication count 24 | independent scan: exactly **24** | PASS — exact |

### Program observation

**Halfway point of the P10 queue reached: 24/48 rows repaired, 24/24 verified defect-free.**
This row's crown-jewel CHECK is the second database-construction protection verified in the
program (after P10-016's refusal-outcome CHECK) — the schema genuinely enforces adjudication
discipline independent of application behavior. Densest citation surface yet: 12 distinct line
citations all exact.

## Drift-watch state

- P10 queue: 24 rows remain (P10-025..P10-048).
- Open: P12-015 defect, P12-016 defect, P11-018 file-misattribution, MM/AP/HG-DOC-R1.
- CTO heavy-validation execution notice read — certification critical path advancing; binding-run machinery.
