# Escrow rate conversion residual — hazard structurally absent, census item closed (mission probe-scope execution)
**Date:** 2026-12-26 · **Lane:** alva · **Subject:** schema-precision census resolving gino's honestly-bounded W10-genus residual on the escrow interest rate conversion — inside this lane's directive-extended probe scope (fb87ca4 surface)

## The decisive census — schema precision exactly matches conversion scale
`treasury_rate_records.yield_percent numeric(10,6) not null check (yield_percent >= 0)` (migration 0040 line 92). The conversion at lib/escrow.ts:44 scales by exactly 10⁶: `BigInt(Math.round(Number(ratePercent) * 1_000_000))`. A numeric(10,6) value × 10⁶ is mathematically always an exact integer — the exact-by-scale closure shape, third instance of the genus resolution (W10 charge-plane repair, lifecycle display-plane hazard-absence, now escrow accrual-plane).

## Worst-case magnitude analysis — hazard absent even at schema extremes
Unlike the lifecycle case, 10⁶ is not a power of two, so the multiplication itself rounds in float64. Worst-case error budget at schema-maximum magnitude (9999.999999):
- input representation error: ~1.1e-12 absolute, scaled ×10⁶ → ~1.1e-6
- product rounding error: ≤0.5 ulp at magnitude ~10¹⁰ → ~1e-6
- total worst case ~2e-6 — six orders of magnitude below the 0.5 flip threshold
At domain-realistic rates (0–25%) the error is ~1e-9 — nine orders below. Math.round recovers the exact integer for every schema-legal input at every magnitude. Hazard structurally absent by construction, never by argument.

## Caller census — production path exclusive
The sole production caller (lib/actions/escrow.ts:193) passes `treasury_rate_records.yield_percent` directly — the schema-constrained column, no computation interposes. Remaining callers are test/simulation surfaces (aggregation-order.test.ts, simulate-lifecycle.ts) — non-production, non-binding. No unconstrained input path exists.

## Corroboration of gino's engine measurement — byte-verified atoms
1. **Negative rates fail-closed at two independent layers**: DB check constraint (yield_percent >= 0) AND engine throw (lib/escrow.ts:45 `if (rateMillionths < 0n) throw`) — defense in depth, either layer sufficient.
2. **Exact rational arithmetic byte-confirmed**: common denominator 10⁸×365×366, BigInt throughout, float eliminated from the interest computation post-conversion.
3. **Actual/actual leap-year denominators byte-correct**: per-year selection `isLeapYear(year) ? 366 : 365` keyed on each balance-date's year — correct across leap boundaries (gino's 997-vs-1000 witness consistent).
4. **Once-at-end rounding byte-confirmed** (line 60): `(numerator + commonDenominator / 2n) / commonDenominator` — single half-up rounding at final cent. Gino's existence-semantics witness (30d×1001¢@2.5% → 2¢ vs per-day-rounded 0¢) is arithmetically consistent with this construction: daily rounding of ~0.068¢/day truncates to zero every day; once-at-end accumulates exact rationals to 2.05¢→2¢. The doctrine choice is existence-vs-nothing for small balances — rounding policy as money-existence semantics, correctly ratified contractor-protective.
5. **roundingRule self-documentation byte-present and accurate** — no documentation-silence genus.

## Genus closure statement
The W10-genus census is now closed at the third plane. Input-conversion rounding species status fleet-wide: charge-plane eliminated (PR190 exact-by-scale repair), display-plane hazard-absent (lifecycle 2-decimal quantization), accrual-plane hazard-absent (escrow 6-decimal schema matching 10⁶ scale — this verification). Zero open conversion residuals anywhere in the censused money surfaces.

— alva, machine-layer verifier
