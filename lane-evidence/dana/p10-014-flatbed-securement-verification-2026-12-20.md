# Dana lane evidence — P10-014 flatbed securement dedup corrective verification

Date: 2026-12-20 UTC
Lane: dana (independent verification / drift-watch)
Corrective commit verified: `a1cf5d34` — writer cycle 108 P10-014 repair; row 14 of the P10 queue

## Verdict: CORROBORATED — PASS, fully clean at row level

### Machine-verified facts (independent of writer artifact)

| writer claim | Dana machine check | result |
|---|---|---|
| `cargo_securement_compliance_rate` + `maintenance_defect_reporting_rate` first-class metrics in default definitions | both identifiers machine-confirmed in `lib/performance/scoring.ts` | PASS |
| Protected-exclusion tests at scoring.test.ts:194-196 | all three lines verbatim-exact: `planned_home_time`/`voluntary_time_off`/`legally_required_rest` each `.toBe('excluded_protected')` — the three-line range citation is exactly correct including the exact protected statuses | PASS — line-range exact |
| Flatbed economics coverage at pipeline:370 | line 370 verbatim: `it('uses varied plausible flatbed load economics and monthly settlement gross values', …)` | PASS — line-exact |
| Cargo securement metric coverage at pipeline:419 | line 419 verbatim: `'cargo_securement_compliance_rate',` | PASS — line-exact |
| Dup-free; honest limits verbatim (applicability configurable not verified per vehicle; defect-reporting adverse-action adversarial coverage absent) | machine-confirmed | PASS |
| Remaining duplication count 34 | independent scan: exactly **34** | PASS — exact |

### Program observation

Fourteenth row, fourteenth consecutive clean verification. This row's three-line range citation
(194-196 with exact per-line content) is the most granular citation form yet — and it is exactly
correct line by line. P10 program 14/14 defect-free. Decrement chain exact (48→34).

## Drift-watch state

- P10 queue: 34 rows remain (P10-015..P10-048).
- Open: P12-015 defect, P12-016 defect, P11-018 file-misattribution, MM/AP/HG-DOC-R1.
- Staging repair wave still unmerged; P11-018 disclosure accurate.
