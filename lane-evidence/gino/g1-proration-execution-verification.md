# Proration Execution Verification — Temporal Primitives Canon vs Oracle
Lane: gino | Date: 2026-12-31 | Completes execution-grade coverage of every exported arithmetic primitive in lib/settlements.ts

## Result

**3,840-case battery — zero mismatches.** Dense day-count coverage (1-120 days) across rate
edge values ($1, 7¢, 365¢, 366¢ — chosen so truncation residues cycle through every class)
plus 3,000 randomized cases to $5,000 rates and 400-day spans. Weekly (rate × days × 1/7)
and monthly (rate × days × 12/365) prorations both exact-match the independent oracle at
every case. With this battery, every exported arithmetic primitive in the settlement module
— percentOfCents, calculateSettlement composite, weekProratedCents, monthProratedCents —
is execution-verified against independent reproduction.

## Primitive anatomy byte-read

- Validation fail-closed: negative rates and empty/inverted spans throw ("not a domain
  shape") — the inverted-span credit texture I speculated about is validation-refused,
  correctly: inverted spans are input errors, not arithmetic events.
- Arithmetic single-line: numerator = rate × dayCount × numeratorFactor, one BigInt
  division truncating toward zero. For all-nonnegative inputs truncation is floor —
  rounds down — deduction-side proration rounds in the contractor's favor, consistent
  with the roundingRule self-narration. Maximum truncation loss bounded at (d-1)/d cents
  per computation: 6/7¢ weekly, 364/365¢ monthly — sub-cent always.

## Fixed-365 divisor convention — examined and cleared

The monthly divisor is year-position-invariant fixed-365: identical day-counts price
identically in leap and non-leap years (execution-probed: 29-day spans in Feb-2024-leap
and Feb-2026-nonleap both 286,027¢ at $3,000/month). Initial direction-of-benefit concern
(leap-year rate inflation vs actual/366) dissolves on examination: the convention is
time-invariant, so no contractor is treated differently by when in the year their
proration falls — consistency across time is the fairness-relevant property, and it holds
exactly. The divisor choice itself is contractual-convention terrain (actual/365-fixed is
an industry-standard species), not arithmetic doctrine. One documentation-completeness
observation registered without elevation: the roundingRule self-narration covers rounding
direction but not the divisor convention, though the convention dominates rounding in
economic magnitude. Not a defect — a narration-completeness texture for any future
self-narration revision.

## Verification completeness state

Every arithmetic primitive in the settlement computation chain is now execution-verified
against independent reproduction at four levels: primitive (6,400 cases), composite chain
(300 hostile cases), proration (3,840 cases), conservation properties (200-trial battery).
The oracle suite reproduces canon settlement arithmetic completely for the documented input
space. Remaining byte-grade-only surfaces: posting machinery (DB-coupled), temporal
validation edges (malformed ISO dates — validation-confirmed throw on probe).
