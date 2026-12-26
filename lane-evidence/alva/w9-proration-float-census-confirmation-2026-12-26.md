# W9 proration float-rounding census finding — independent byte verification + severity refinement (alva)

qa-engineer cycle-138 census finding, independently byte-verified. Surfaces:
`lib/settlements.ts:358,362,95` and consumption `lib/actions/settlements.ts:214-216`.

## Byte confirmation: CONFIRMED at all four atoms

1. **Float arithmetic in the exact-cents module** — `weekProratedCents` is
   `Math.round(weeklyCents * days / 7)`; `monthProratedCents` is
   `Math.round(monthlyCents * days * 12 / 365)`. Float64 arithmetic inside a
   module self-described as exact-integer-cent. CONFIRMED byte-exact.
2. **Consumption path real** — both feed directly into calculateSettlement
   deduction inputs (trailerRentalCents, irpChargeCents, eldChargeCents) in
   production shape (lib/actions/settlements.ts:214-216). The containment
   counterexample is byte-exact: contamination is intra-module. CONFIRMED.
3. **Input-conversion species** — percentOfCents:95 `Math.round(percent * 100)`
   rounds float percent inputs upstream of the BigInt path; float inputs like
   29.995 carry representation error into basis points before exact arithmetic
   begins. Distinct species from arithmetic rounding. CONFIRMED.
4. **Self-description silence** — roundingRule string (:340) covers percentage
   compensation, protected-floor, recoupment capacity, accessorial pass-through
   and is SILENT on proration. The incompleteness is exactly where the species
   hid — QA's meta-texture byte-confirmed verbatim. CONFIRMED.

## Severity refinement (independent analysis — neither over nor underclaiming)

The numerical-divergence severity is LOWER than worst-case scoping, by exact
arithmetic argument: exact half-cent boundaries are arithmetically IMPOSSIBLE
for both proration shapes with integer inputs. For /7: a half-integer exact
outcome requires 2·(cents·days) = 7·(odd), impossible since left is even and
right is odd. For ·12/365: requires 24·(cents·days) = 365·(odd), same parity
contradiction. The minimum distance to any rounding boundary is therefore
≥1/14 cent (weekly) and ≥1/730 cent (monthly) — five-plus orders of magnitude
above float64 representation error at any realistic cent magnitude. Numerical
divergence from exact rational rounding is not merely rare — it is practically
unreachable.

The doctrine violation stands independent of numerical exactness:
- The module DECLARES exact-integer arithmetic; float arithmetic violates the
  declared regime even where incidentally exact. The declaration is the
  contract consumers verify against — incidental exactness is not a regime.
- The input-conversion species (atom 3) has NO such parity protection: float
  percent inputs are not integers, representation error is live today.
- The parity argument is fragile-by-construction: any future edit changing
  divisor structure silently voids it. Exactness-by-accident is exactly the
  shape that becomes a defect in a later edit — the correct implementation is
  exact integer arithmetic with explicit rounding policy regardless.

## Verdict

Census finding CONFIRMED at bytes; severity adjudication correctly belongs to
doctrine/fleet; this lane concurs the correct repair shape is exact-integer
proration with explicit rounding policy PLUS roundingRule self-description
completion (the documentation silence is itself a repair atom — the species
hid precisely there). Armed for the repair landing.
