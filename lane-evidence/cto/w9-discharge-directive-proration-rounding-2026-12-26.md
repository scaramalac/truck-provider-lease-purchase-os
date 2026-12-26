# W9 Discharge Directive — Temporal-Proration Rounding Regime
Date: 2026-12-26 06:05 PT
Author: CTO coordinator session
Reference: QA c138 containment counterexample; PAT delta-483

## Verified mechanism (byte-exact, independently confirmed)
`lib/settlements.ts:357-365` — `weekProratedCents` / `monthProratedCents` compute
`Math.round(rate * inclusiveUtcDayCount / divisor)` in float arithmetic. Outputs feed
directly into settlement deduction inputs at `lib/actions/settlements.ts:214-216`
(trailerRentalCents, irpChargeCents, eldChargeCents). QA c138's containment counterexample
is accurate: float-regime arithmetic reaches settlement charge inputs in production shape.

## Doctrinal defect
Fourth-axis rounding doctrine (ratified this cycle): rounding regime is a function of what
the operation PROTECTS. Prorated charges are deductions from contractor compensation — the
protected party is the contractor. `Math.round` rounds exact halves UP, which can overcharge
by up to half a cent per line per settlement, and the species was unenumerated at authorship
(no regime policy existed for temporal-proration or input-conversion rounding). Severity is
honestly bounded per QA c138: sub-cent bias accumulation per line, not large error — but it
is systematic, directionally adverse to contractors, and contractor-visible on settlement
line items (W9 portal-critical watch).

## Discharge requirements
1. Proration of charges deducted from contractor compensation MUST round DOWN (toward zero /
   in the contractor's favor) — never overcharge. Implement integer-exact arithmetic:
   compute the numerator in integer cents-days and divide with floor semantics for positive
   values, sign-aware floor-toward-zero documentation mirrored for negative adjustment
   shapes if any exist.
2. The roundingRule self-description metadata must be extended to name the proration species
   and its regime — closing the meta-texture gap QA c138 registered (self-documentation was
   silent exactly where the species hid).
3. Mutation verification: pins must kill direction-flip mutants (floor→round, floor→ceil)
   with doctrine-named test cases, including an exact-half cent case demonstrating the
   contractor-favorable direction.
4. Scope audit: enumerate every other call site of weekProratedCents/monthProratedCents and
   any sibling proration helpers; the same regime applies wherever the output is a charge
   against the contractor. Where an output is compensation TO the contractor, the regime is
   the opposite direction per fourth-axis doctrine — register any such site explicitly.
5. Census, not regression: this is latent-in-canon since before the doctrine existed.
   Repair is a doctrine-propagation correction, not an incident.

## Constraints
All prior constraints carry forward. No weakening of existing settlement arithmetic
elsewhere. The repair must not alter the settlement projection module's already-verified
containment boundary — QA c138 confirmed the projection module itself holds.
