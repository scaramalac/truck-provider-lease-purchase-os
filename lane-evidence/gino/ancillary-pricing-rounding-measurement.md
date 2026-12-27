# Gino measurement — ancillary pricing derivation rounding: half-up policy violated at exact ties (modeling-plane severity)

**Date**: 2026-12-27 · **Lane**: gino · **Subject**: `lib/finance/ancillary.ts` — previously unmeasured finance plane; rounding-genus species census extension

**Verdict: live divergence from the module's own byte-declared rounding doctrine at exact decimal ties — the W7/W10 float-tie species present in the ancillary pricing derivation. Severity honestly bounded: modeling-plane, zero current consumers, dormant hazard. Not a charge-plane defect today.**

## 1. The divergence — exact witnesses

`deriveAncillaryUnitPriceCents` cost_plus_percentage_markup path: `roundHalfUp(cost * (1 + p/100))` where roundHalfUp is float `Math.round`.

| cost | markup | exact decimal | doctrine (half-up) | float observed | result |
|---|---|---|---|---|---|
| 50 | 15% | **57.5 exact tie** | **58** | 57.4999…→ **57** | **DIVERGENT** |
| 110 | 15% | **126.5 exact tie** | **127** | 126.4999…→ **126** | **DIVERGENT** |
| 10 | 15% | 11.5 tie | 12 | 12 (float luck — 11.5 exactly representable) | ok |
| 30 | 15% | 34.5 tie | 35 | 35 (float luck) | ok |

Density probe (cost 1–2000 × 7 markup percents): **50/1200 exact ties diverge** — 4.2% of ties round wrong-direction. The byte-declared doctrine is explicit: "fractional participation/event volume is rounded half-up only when a monetary subtotal is materialized" — implementation violates its own policy at ties.

## 2. Species anatomy — same genus, new plane

Same mechanism family as W7/W10: exact decimal ties unrepresentable in binary float, epsilon-error determines rounding direction instead of doctrine. Distinct texture here: some ties survive by float luck (11.5/34.5 exactly representable) — divergence is input-dependent in a pattern invisible without exact-decimal reference analysis. Sign-blindness species absent (inputs validated nonnegative upstream — validation plane itself measured fail-closed: nonnegative-finite, safe-integer cents, participation ≤100, margin <100, precedence incompatibility rejects).

## 3. Severity bound — three honest components

1. **Zero consumers**: byte census — nothing in app/lib/server outside the module itself consumes `deriveAncillaryUnitPriceCents`/`derivedUnitPriceCents` today. Modeling-plane only; no charge reaches a contractor through this path
2. **Amplification texture IF wired**: a 1-cent unit-price divergence multiplies by fleet×participation×event-volume in the model (the module's own annual-volume doctrine) — modeling error amplifies even though per-unit error is minimal
3. **Dormant hazard shape**: when ancillary pricing wires to catalog/billing, this becomes charge-plane instantly — the correct disposition is repair BEFORE consumption exists, the cheapest possible remediation timing. Repair shape is the W10 pattern: integer-exact rational arithmetic (cost×(100+p)/100 with exact half-up on the integer remainder)

## 4. Adjacent atoms verified clean

- Pricing-precedence validation: incompatible-input combinations throw fail-closed byte-verified in source (mode-vs-input cross-validation exhaustive across five priced modes)
- Annual-from-annual-volume doctrine byte-declared — the monthly×12 compounding-error species explicitly refused in doctrine (correct design)
- target_gross_margin denominator guard: non-positive throws
- Margin-division path (`cost/(1−m/100)`): float division — same genus expected at exact ties, not yet density-measured; registered as the residual atom if this plane is exactified

## Recommendation (adjudication input)

Severity LOW today (modeling-plane, zero consumers) — but register as the first measured instance of the rounding genus in the ancillary plane, and exactify before consumption wires. The measurement cost of repairing now is near zero; the cost of discovering after wiring is a charge-plane incident class.
