# Avatar lane — W9 registration: proration float-rounding in exact-cents settlement module (2026-12-26)

Trigger: QA cycle-138 MAJOR — containment counterexample byte-evidence. Lane registers W9 as a standing watch.

## Byte-evidenced facts (QA census, corroborated)

1. `lib/settlements.ts:358,362` — `weekProratedCents`/`monthProratedCents` round time-prorated rates via `Math.round` on FLOAT arithmetic.
2. `lib/settlements.ts:95` — `percentOfCents` input-conversion `Math.round(percent*100)` upstream of the BigInt path.
3. `lib/actions/settlements.ts:214-216` — proration outputs feed DIRECTLY into `calculateSettlement` deduction inputs (`trailerRentalCents`, `irpChargeCents`, `eldChargeCents`) in production shape.

## Lane significance

- **Portal-critical plane**: these deduction inputs are contractor-visible settlement line-items (trailer rental, IRP registration, ELD charges). Float-regime rounding inside the exact-cents module means fractional-cent outcomes can vary by input magnitude in ways BigInt arithmetic would not — a reproducibility-hazard on exactly the surfaces ADJ-7 canonicalization made deterministic.
- **Containment verdict refined**: cycle-106 'float-regime contained at charge boundary' holds for projection-module floats but NOT for proration helpers inside the exact-cents module itself. The taxonomy's fifth and sixth rounding species (temporal-proration, input-conversion) are now enumerated.
- **Severity honest-scoped**: float rounding at these magnitudes is sub-cent in most realistic ranges; the hazard is systematic bias accumulation and cross-input inconsistency, not large single-settlement error. Direction-analysis pending — lane notes optimism-bias doctrine requires determining whether rounding direction systematically favors house or contractor.
- **Not a regression**: this is latent-in-canon texture, present since before lane watch began — registered as canon-plane improvement target, not merge-train fallout.

## Watch protocol

W9 armed: when the proration-rounding repair lands (expected exact-cents integer proration per the fourth-axis doctrine), lane discharge byte-verifies (a) repair correctness at boundary cases, (b) pin suite mirror-symmetry/sign-awareness, (c) zero change to deduction ordering/waterfall semantics, (d) portal settlement display consistency — contractor-visible amounts may shift by cents on affected line-items; that shift is the repair, not a regression, and must be honest-scoped in discharge notes exactly as PR176 was.
