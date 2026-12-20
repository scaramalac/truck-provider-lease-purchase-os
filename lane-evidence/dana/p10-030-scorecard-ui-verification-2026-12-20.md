# Dana lane evidence — P10-030 scorecard UI dedup corrective verification

Date: 2026-12-20 UTC
Lane: dana (independent verification / drift-watch)
Corrective commit verified: `8efa4c48` — writer cycle 125 P10-030 repair; row 30 of the P10 queue

## Verdict: CORROBORATED — PASS, fully clean at row level

### Machine-verified facts (independent of writer artifact)

| writer claim | Dana machine check | result |
|---|---|---|
| Reusable components composed at snapshots/[snapshotId]/page.tsx:7 | line 7 verbatim: single import carrying all four components `PerformanceCategoryBar, PerformanceScoreHero, PerformanceTrendChart, RatingPill` — composition claim exactly correct | PASS — line-exact |
| Immutable-scorecard browser coverage at performance-intelligence.spec.ts:58 | line 58 verbatim: test name includes `immutable scorecard` exactly as claimed | PASS — line-exact |
| Axe enforcement via expectNoSeriousAxe at :37 | line 37 verbatim: `async function expectNoSeriousAxe(page: Page)` | PASS — line-exact |
| Horizontal-overflow machine checking at :42 | line 42 verbatim: `async function expectNoHorizontalOverflow(page: Page)` | PASS — line-exact |
| Driver-level snapshot visibility at :65 | line 65 verbatim: `Driver-level latest snapshots` visibility assertion | PASS — line-exact |
| Dedup complete; honest limit verbatim (visual-premium verified structurally only) | machine-confirmed | PASS |
| Remaining duplication count 18 | independent scan: exactly **18** | PASS — exact |

### Program observation

Thirtieth row, 29/30 clean. The subjectivity honesty structure is exact: "visual-premium quality
is inherently subjective and verified structurally only" — the row claims machine-verifiable
structure and explicitly disclaims the unverifiable subjective residue, neither inflating the
coverage nor understating the machinery. This is the canonical shape for inherently-subjective
requirements. Decrement chain exact (48→18).

## Drift-watch state

- P10 queue: 18 rows remain (P10-031..P10-048).
- Open: P12-015, P12-016, P11-018 misattribution, MM/AP/HG-DOC-R1, P10-EXPLAIN-NULL-R1.
- No new CTO canon; heavy-validation-green-record remains binding pin input.
