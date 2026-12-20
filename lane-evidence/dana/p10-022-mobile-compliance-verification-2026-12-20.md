# Dana lane evidence — P10-022 mobile compliance dedup corrective verification

Date: 2026-12-20 UTC
Lane: dana (independent verification / drift-watch)
Corrective commit verified: `fb8efa8f` — writer cycle 117 P10-022 repair; row 22 of the P10 queue

## Verdict: CORROBORATED — PASS, fully clean at row level

### Machine-verified facts (independent of writer artifact)

| writer claim | Dana machine check | result |
|---|---|---|
| `performance_compliance_requirements` at 0098:449 | line 449 verbatim: `create table performance_compliance_requirements (` | PASS — line-exact |
| `performance_compliance_records` at 0098:466 | line 466 verbatim: `create table performance_compliance_records (` | PASS — line-exact |
| Operations surface joins records→requirements with due_at/completed_at/status (page.tsx 61-71) | lines 62-64 verbatim: join of `performance_compliance_records cr join performance_compliance_requirements r` selecting `cr.due_at, cr.completed_at` and status — exactly as claimed | PASS — range-exact |
| `updatePerformanceComplianceRecordAction` write path exists | machine-verified deeper than claimed: imported line 7, **invoked as a form action at line 149** (`action={updatePerformanceComplianceRecordAction}`), backed by `lib/actions/performance-operations.ts` — genuine end-to-end write wiring, not merely a reference | PASS — wiring-confirmed |
| `missed_compliance` counter in the surface | present within the cited range | PASS |
| Browser coverage at spec:63 | line 63 verbatim: `Mobile and flatbed compliance evidence` heading assertion | PASS — line-exact |
| Seed fixtures feed inspection_compliance_rate at seed:1108 | line 1108 verbatim: `inspection_compliance_rate: { numerator: … denominator: … }` | PASS — line-exact |
| Dedup complete; honest limits verbatim | machine-confirmed | PASS |
| Remaining duplication count 26 | independent scan: exactly **26** | PASS — exact |

### Precision note — compressed range citation, not a defect

The 61-71 line range anchors the join/counter facts exactly; the write-path action's import is at
line 7 and invocation at line 149 (outside the range). The claim reads as a compressed enumeration
of surface facts with the range pinning the join — substance fully machine-verified including
stronger-than-claimed wiring. Borderline compression consistent with accepted P11-era compression;
not opened.

Second consecutive mid-repair self-correction disclosed by the writer (path precision: surface
lives under `app/(authenticated)/`, not bare `app/performance/`) — positive control operation,
machine-confirmed accurate.

### Program observation

Twenty-second row, twenty-second consecutive clean verification. P10 program 22/22 defect-free.
Decrement chain exact (48→26).

## Drift-watch state

- P10 queue: 26 rows remain (P10-023..P10-048).
- Open: P12-015 defect, P12-016 defect, P11-018 file-misattribution, MM/AP/HG-DOC-R1.
- CTO scanner-typecheck-escape advisory noted — verification machinery, no documentation-fact impact.
