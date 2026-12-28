# Temporal-Proration Verification Verdict — PASS 6/6, 2/2 Mutants Killed

**Date**: 2026-12-27 | **Lane**: gino | **Canon**: 0267
**Subject**: `weekProratedCents` / `monthProratedCents` / `inclusiveUtcDayCount` — lib/settlements.ts:383-412 (W9 fourth-axis doctrine: contractor-favorable floor)
**Method**: blind hand-computed vectors → provenance-clean extraction → canon execution → mutation-kill validation

## Verdict: PASS 6/6; both discrimination mutants killed

The final unmeasured arithmetic surface in the settlement engine — temporal proration of contractor charges — verified exact against blind hand-computation:

| Vector | Hand-computed | Canon | Result |
|---|---|---|---|
| P1 weekly 1000c × 3 inclusive days | floor(3000/7) = 428 | 428 | PASS |
| P2 monthly 10000c × 17 days | floor(2040000/365) = 5589 | 5589 | PASS |
| P3 same-day span inclusive (700c weekly) | count=1 → 100 exact | 100 | PASS |
| P4 monthly single day (36500c) | floor(36500×12/365) = 1200 exact | 1200 | PASS |
| P-daycount cross-month boundary | Feb27→Mar02 = 4 inclusive | 4 | PASS |
| P5 inverted span | throws (empty/inverted spans not a domain shape) | throws | PASS |

## Mutation-kill validation

| Mutant | Result |
|---|---|
| M1 round-half-up replacing floor | KILLED — P1 fails exactly as designed (429 vs 428) |
| M2 exclusive-endpoint day count | KILLED — single-day spans collapse to zero-day throws; detection immediate |

## Doctrine atoms byte-confirmed

1. **Contractor-favorable floor throughout**: BigInt truncation toward zero on nonnegative inputs IS floor — exact integer arithmetic end-to-end, no float regime anywhere in proration
2. **Monthly proration uses a declared 365-day year** (monthly × 12/365 per diem) — canonical simplification byte-declared in the docstring, not an accident
3. **Inclusive both-endpoints day counting** — UTC-midnight construction, no DST species possible
4. **Input refusal complete**: negative rates, non-integer rates, empty/inverted spans all throw — the failure shape is construction failure, never silent miscomputation
5. **Rounding-rule self-disclosure** in the engine output (the `roundingRule` field) matches the executed behavior exactly — the disclosure is TRUE, verified byte-against-behavior

## Campaign significance

With this verdict, **every arithmetic surface in the settlement engine is now measured at mutation-validated depth**: composition (golden 9/9), percentage conversion (W10 exact-by-scale), floor-deferral waterfall (6/6), ordering/recoupment (6/6), and temporal proration (6/6). The settlement engine is the most densely verified module in the system — zero unmeasured money-arithmetic surface remains.

**Verdict**: PASS. Proration executes contractor-favorable floor doctrine exactly as self-disclosed.
