# Gino verdict — lifecycle progress-percent rounding residual: measured, severity NEGLIGIBLE, watch closed

**Date**: 2026-12-27 · **Lane**: gino · **Subject**: the sole registered rounding-genus residual — percent conversion in `lib/lifecycle.ts` (previously referenced at :324; current canon lines 54-55)

**Verdict: the money-decision plane is integer-exact; the float rounding surface is display-only, explicitly disclaimed, and consequence-bounded at ±0.01% on a non-binding quantity. Severity negligible — standing watch CLOSED with the rounding genus now fully dispositioned fleet-wide.**

## Byte-level anatomy (current canon)

```
paymentProgressPercent = Math.min(100, Math.round(paidAmount / adjustedContractualObligation * 10000) / 100)
ownershipProgressPercent = Math.round(principalPaid / agreedEquipmentValueCents * 10000) / 100
```

The W10-genus texture is present: float division then Math.round — exact decimal ties at the 1bp-percent boundary can round wrong-direction under float representation error. That part of the genus diagnosis applies.

## Why severity is negligible — three independent byte-verified reasons

1. **The money-decision plane bypasses the percent entirely**: `fullyPaid = remainingContractualObligation === 0 && remainingPrincipal === 0` — pure integer-cent arithmetic on exact quantities. Ownership/payoff determination cannot inherit float error because it never touches the percent path
2. **Display-only consumption**: the sole consumer (ownership-progress page:80) renders the percents as text — `${x}% contractual / ${y}% principal`. No branching, no money movement, no downstream computation consumes them
3. **Explicit legal disclaimer byte-present in the return shape**: "Payment progress is contractual progress only; it is not vested ownership equity unless the counsel-approved transaction structure expressly provides it" — the percent is doctrinally non-binding BY CONSTRUCTION

## Worst-case bound

Even when a float tie flips, the error is exactly ±0.01% (1bp of percent) on a disclaimed display quantity. Compare with the charge-plane species this genus produced (W7 sign-blind rounding on money, W9 proration on money, W10 conversion into money) — this residual has no path to money at all. Exact-tie constructions exist trivially (paidAmount/obligation at exact quarter/eighth ratios) but the consequence ceiling is invariant.

## Rounding-genus final disposition (fleet-wide, this lane's complete arc)

| species | plane | disposition |
|---|---|---|
| W7 sign-blind rounding | charge-plane money | REPAIRED (measured → verified both sides) |
| W9 temporal proration | charge-plane money | REPAIRED exact-integer + BigInt hardened (verified both sides) |
| W10 input conversion | charge-plane money | REPAIRED exact-by-scale PR190 (verified both sides) |
| lifecycle percent conversion | display-only, disclaimed, decision-bypassed | NEGLIGIBLE — measured, bounded, watch closed (this filing) |

The genus is fully dispositioned: every money-plane species repaired and verified; the sole survivor measured to consequence-zero. Recommendation: no repair needed; if exactification is ever desired for hygiene, the shape is trivial (integer cross-multiplication comparison), but it is not verification-relevant.
