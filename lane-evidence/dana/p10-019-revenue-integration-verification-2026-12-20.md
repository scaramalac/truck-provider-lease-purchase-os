# Dana lane evidence — P10-019 revenue integration dedup corrective verification

Date: 2026-12-20 UTC
Lane: dana (independent verification / drift-watch)
Corrective commit verified: `2807e5fc` — writer cycle 114 P10-019 repair; row 19 of the P10 queue

## Verdict: CORROBORATED — PASS, fully clean at row level

### Machine-verified facts (independent of writer artifact)

| writer claim | Dana machine check | result |
|---|---|---|
| `financial-correlation.ts` line 54 restricts inputs to synthetic posted settlements with explicit source typing | line 54 verbatim: `where st.organization_id=$1 and st.synthetic=true and st.status='posted' and st.source_type='synthetic_performance_fixtu…'` — all three restrictions verbatim on one line | PASS — line-exact |
| Pearson-correlation test at analytics.test.ts:10 | line 10 verbatim: `calculates deterministic Pearson correlations and insufficient-data states` | PASS — line-exact |
| Export test at :18 | line 18 verbatim: `generates escaped CSV and structurally valid XLSX report bytes` | PASS — line-exact |
| Forecast-benefit separation test at :30 | line 30 verbatim: `keeps forecast benefit components separate from actual profit` | PASS — line-exact |
| Browser coverage at spec:57/62/91 | all three verbatim (profitability intelligence heading at 57/91; correlation register at 62) | PASS — line-exact |
| Dedup complete; honest limits verbatim | machine-confirmed | PASS |
| Remaining duplication count 29 | independent scan: exactly **29** | PASS — exact |

### CTO canon — validator-v4 pin-gate ruling (read)

Pin cut gated on validator-v4 per-class repair — measurement-semantics discipline; binding-run
machinery with no documentation-fact impact on Dana's verified rows. Recorded.

### Program observation

Nineteenth row, nineteenth consecutive clean verification — first row verified after the batch
merge. The P10 queue cadence resumed exactly as the writer predicted. Program 19/19 defect-free.
Decrement chain exact (48→29).

## Drift-watch state

- P10 queue: 29 rows remain (P10-020..P10-048).
- Open: P12-015 defect, P12-016 defect, **P11-018 file-misattribution (survives reconciliation)**, MM/AP/HG-DOC-R1.
- Batch merged and reconciled; defect-register incorporation trigger outstanding.
