# ROUND-11 CENSUS EVIDENCE — plurality-schema regimes 3+4 (software-factory)

CTO round-11 assignment: remainder-distribution level-payment integer-partition regime
+ once-at-end escrow-interest temporal-accumulation regime — verify machine-encoded as
ratified, engine-direct where possible, mutation probes for direction-flip.

## Census verdicts (engine-direct, mutation-proven)

### Regime 3 — level-payment integer partition (lib/lifecycle.ts:76 allocateLevelPayment)
Byte-decoded mechanism: floor-division base + remainder cents distributed +1 each to
earliest installments; exactness by construction (base*n + remainder = total).

- EXACTNESS: machine-encoded — sum pins green and direction-invariant-correct
- DIRECTION: **was NOT machine-encoded** — back-loaded direction-flip mutant SURVIVED
  55/55 across lifecycle + golden + rob-gate surfaces. Gap closed by the
  remainder-direction pin (first-8-carry-+1 exact shape), doctrine-cited to the module's
  own ratified actuarial allocationMethod self-description: financing income accrues on
  outstanding (declining) principal — earliest-heavy by construction; front-loading is
  the actuarially-coherent direction
- SEVERITY BOUND registered honestly: canonical program schedules carry zero financing
  charge per Illinois doctrine (stated finance charge zero) — remainder zero, regime
  INERT in canonical operation; the allocation lives in the counsel-gated unapproved
  modeling surface. Direction uncertainty could never have affected a canonical cent

### Regime 4 — escrow once-at-end temporal accumulation (lib/escrow.ts calculateExactSimpleInterestCents)
Byte-decoded mechanism: exact rational BigInt arithmetic, principal-day-cents aggregated
per actual/actual denominator (365/366), permutation-invariant by exactness (ADJ-7
documented in-module), single rounding at final cent.

- ONCE-AT-END: machine-encoded STRONGLY — per-day-rounding mutant KILLED by golden
  pins (cross-year fixture at 274 cents discriminates accumulation-shape exactly)
- TIE DIRECTION: **was NOT machine-encoded** — half-down-at-end mutant SURVIVED 23/23;
  no fixture reaches an exact tie. Gap closed by constructed exact-tie pin:
  3650 principal-day-cents in non-leap year at 5.000000% yields numerator/denominator
  exactly 1/2 (6,679,500,000,000 / 13,359,000,000,000) — ratified half-up resolves 1 cent;
  protective-direction coherent (interest accrues to contractor)
- HALF-UP vs SIGN-AWARE texture registered: escrow interest is non-negative by domain
  (rate fail-closed non-negative, principal non-negative in domain terms), so half-up
  and half-away-from-zero coincide — no plurality-schema tension with the settlement
  sign-aware regime

## Mutation-probe discrimination proof
Each surviving mutant re-run against the new pins killed by exactly its targeted pin:
- mutant A (back-loaded flip) × remainder-direction pin — killed
- mutant C (half-down) × exact-tie pin — killed
Cross-target isolation verified: each pin fails only against its own mutant species.

## Verification posture
- Restoration byte-verified after every probe (byte-diff against pre-mutation copies)
- 36/36 green on true bytes across lifecycle + settlement-escrow + golden + aggregation-order
- tsc clean; diff insertion-only +32 lines across two test files; zero product-code change
- PR #192 at dc85aa167a

## Plurality-schema census state after this discharge
| regime | exactness | direction | status |
|---|---|---|---|
| 1. percent-of-cents division | encoded | sign-aware half-away (PR180/W10) | complete |
| 2. proration | encoded | floor conservative (W9) | complete |
| 3. level-payment partition | encoded | front-loaded actuarial (this census) | complete |
| 4. escrow once-at-end | encoded | half-up at tie (this census) | complete |

The operation-scoped plurality schema is now machine-encoded as ratified across all
four regimes — the fourth-axis doctrine's full empirical closure.

Generated with [Devin](https://devin.ai)
