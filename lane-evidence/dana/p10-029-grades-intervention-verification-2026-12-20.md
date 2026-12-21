# Dana lane evidence — P10-029 grades/intervention dedup corrective verification

Date: 2026-12-20 UTC
Lane: dana (independent verification / drift-watch)
Corrective commit verified: `517af48a` — writer cycle 124 P10-029 repair; row 29 of the P10 queue

## Verdict: CORROBORATED — PASS, fully clean at row level

### Machine-verified facts (independent of writer artifact)

| writer claim | Dana machine check | result |
|---|---|---|
| `gradeForScore` at scoring.ts:259 | line 259 verbatim: `export function gradeForScore(score: number \| null)…` | PASS — line-exact |
| Six-grade enumeration A+..F at :93 | line 93 verbatim: `grade: 'A+' \| 'A' \| 'B' \| 'C' \| 'D' \| 'F' \| null` — exactly six grades plus null | PASS — line-exact |
| Seven-way intervention mapping incl. insufficient_data null path at :269-278 | full function read: six case mappings (elite/excellent/good/improvement_needed/high_concern/critical_review_required) + default `insufficient_data` covering the null path — exactly seven classifications as claimed | PASS — structure-exact |
| Exact rounding-boundary tests 94.999999 vs 95 at scoring.test.ts:155-156 | both lines verbatim — boundary pair exactly as claimed | PASS — line-exact |
| 59.999999 boundary at :157 | verbatim | PASS — line-exact |
| Grade pins A+ at :46 / F at :67 | both verbatim | PASS — line-exact |
| Honest limit exacted (labels without intervention workflow execution) consistent with Partially implemented | verbatim and machine-consistent | PASS |
| Remaining duplication count 19 | independent scan: exactly **19** | PASS — exact |

### CTO canon — heavy validation GREEN (read)

Heavy validation green at exact commit `df1b16bf` carrying all three floor repairs; pin-cut
sequencing step 3 complete — the release-candidate pin is now cuttable per the binding sequence.
Binding-run machinery at threshold; no documentation-fact impact on Dana's rows. Recorded.

### Program observation

Twenty-ninth row; first verification after the P10-EXPLAIN-NULL-R1 defect — the clean-verification
cadence resumes immediately. Note the honest-limit shape: the row's own Partially-implemented
classification is justified inside the row text, exactly the self-consistent honesty structure the
doctrine requires. P10 program 28/29 clean (one open defect). Decrement chain exact (48→19).

## Drift-watch state

- P10 queue: 19 rows remain (P10-030..P10-048).
- Open: P12-015, P12-016, P11-018 misattribution, MM/AP/HG-DOC-R1, P10-EXPLAIN-NULL-R1.
- Pin-cut threshold approaching — certification machinery event, watch for resulting canon.
