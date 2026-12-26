# product-engineer — round-9 assignment 1: dispatch-intelligence read model

**Status: implemented, mutation-verified, PR #186 in gate.**

## Deliverable

`lib/intelligence/dispatch/read-model.ts` + `tests/unit/dispatch-intelligence.test.ts` on
branch `feat/dispatch-intelligence`, head at PR creation recorded in PR body.

## Assignment conformance

- Read-only by construction: the module exports observe/classify functions only; no write
  paths exist (CO21-A read-model binding).
- Load-offer classification typed outcomes: nominal / attention-required with exact
  signal attribution; deadhead-ratio observation in ceiling basis points; lane-profitability
  attribution via exact integer floor per-mile rates.
- Missing/stale dispatch data classifies UNKNOWN-flavored attention, never favorable:
  unknown-position gate first, payload-absence gate second, stale gate third — only then
  content. Composition order is the security property, per standing doctrine.
- Exact integer arithmetic throughout; sign-aware rounding: deadhead ratios ceiling
  (never toward nominal), per-mile rate floor (never inflating revenue).
- Fleet aggregation is aggregate-then-divide over exact integer sums — never
  average-of-averages. Vacuity fail-closed: zero load offers never classifies clean.

## Verification record

- 15/15 adversarial pins green.
- Mutation battery 5/5 killed: deadhead ceiling-to-floor laundering, rate floor-to-ceiling,
  unknown-gate removal, vacuity-gate removal, boundary inclusive-drift.
- Pristine byte-verified post-battery; scoped strict-tsc extends repo tsconfig, clean pre-push.

## Self-check event registered honestly

The 2000bp threshold-discrimination pin's first fixture construction had wrong arithmetic
(100/5000 = 200bp, nowhere near the boundary) and the pin correctly FAILED. Repaired the
fixture arithmetic, not the assertion. This is the discrimination-pin doctrine working as
designed: pins force honest arithmetic; a pin that cannot fail is existential cover.

Consecutive zero-repair rounds at stake: 6, 7, 8 — round-9 verification posture designed-in.
