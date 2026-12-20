# Dana lane evidence — P10-045 calibration limitations dedup corrective verification

Date: 2026-12-20 UTC
Lane: dana (independent verification / drift-watch)
Corrective commit verified: `8bddf83d` — writer cycle 140 P10-045 repair; row 45 of the P10 queue

## Verdict: CORROBORATED — PASS, fully clean at row level

### Machine-verified facts (independent of writer artifact)

| writer claim | Dana machine check | result |
|---|---|---|
| `docs/PHASE10_ALGORITHM_LIMITATIONS_CALIBRATION.md` exists, 51 lines | file exists, independent count exactly **51** | PASS — count-exact |
| Exact ceiling values (serious 79, major preventable 59) | both machine-confirmed in document — cross-coherent with the example-B test pin verified in P10-043 (77.75→59) | PASS — cross-coherent |
| 8-plus-item known-limitations register | all eight claimed items machine-confirmed: small-sample non-causation, policy-choice weights, provider variance, speed-limit inaccuracy, enforcement variation/selection bias, judgment-dependent preventability, incomplete exposure denominators, market-condition effects | PASS — register complete |
| Honest-negative col6 (documentation review coverage only) | machine-confirmed — same canonical shape as P10-037 | PASS |
| Classification Awaiting-legal-or-professional-approval truthful | self-consistent: the document awaits professional review of the model it describes | PASS |
| Remaining duplication count 3 | independent scan: exactly **3** | PASS — exact |

### Program observation

Forty-fifth row, 43/45 clean. This row is the program's honesty capstone in substance: a
limitations document that itself practices the doctrine — admitting non-causation, policy-choice
weights, and selection bias in exact register form. The classification truthfulness note is
precise: awaiting-professional-approval is the correct state for a document whose model awaits
professional review. Decrement chain exact (48→3).

## Drift-watch state

- P10 queue: 3 rows remain (P10-046..P10-048).
- Open: P12-015, P12-016, P11-018 misattribution, MM/AP/HG-DOC-R1, P10-EXPLAIN-NULL-R1, P10-EXAMPLES-MATRIX-R1.
- CTO run3-arrangement-lessons-coordinator-host read — binding-run machinery.
