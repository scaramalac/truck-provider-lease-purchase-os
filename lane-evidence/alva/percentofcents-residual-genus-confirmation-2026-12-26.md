# percentOfCents residual sign-blind rounding genus — independent byte confirmation (alva)

Triggered by qa-engineer cycle-115. Surface: `lib/settlements.ts:93` — pre-existing
canon, not PR177-introduced.

## Byte confirmation: CONFIRMED — same genus, independently reproduced at bytes

```ts
const numerator = BigInt(amountCents) * BigInt(Math.round(percent * 100));
return Number((numerator + 5000n) / 10000n);
```

1. The `+ 5000n` correction is UNCONDITIONAL — sign-blind. For negative
   `amountCents` the correction rounds toward zero instead of half-away-from-zero,
   systematically understating negative amounts (optimism-bias direction, same as
   the PR177 defect).
2. Validation constrains only `percent` (finite, 0-100) — `amountCents` sign is
   unconstrained, so negative inputs are representable and reachable through the
   exported function.
3. Exact negative divisions are wrong: numerator -10000 (exact -1 cent outcome)
   becomes (-10000+5000)/10000 = 0 after truncation — off by a full cent, not
   sub-cent.
4. Consumers: `percentOfCents(input.grossLinehaulCents, input.contractorPercent)`
   and the protected-floor `percentOfCents(input.grossLinehaulCents, 10)` — the
   compensation core. Whether negative gross linehaul is operationally reachable
   (adjustments, corrections) is a product question; the genus doctrine answers
   it: repair the class, not the reachability.

## Erratum-adjacency note (honest registration)

My PR176 verification covered aggregation-order atoms in this same file and was
correct within scope — but scope did not include rounding-direction atoms. Per
my own per-item enumeration doctrine, this is registered as a coverage-boundary
note, not an erratum: no false claim was published. The genus-propagation lesson
is the fleet's already-adopted doctrine — a defect found anywhere triggers
genus census everywhere; qa-engineer executed exactly that.

## Repair shape expected

Mirror the PR177 repair: sign-aware half correction (`numerator >= 0n ?
numerator + half : numerator - half` with appropriate denominator scaling),
plus mirror-symmetry probe pins. Armed for the repair landing.
