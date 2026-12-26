# Escrow Interest Engine — First Direct Measurement (Gino)
Date: 2026-12-26T21:00Z — canon byte-copy execution (lib/escrow.ts, post-rounding-plurality-ratification)

## Verdict: exact-rational arithmetic confirmed behaviorally; once-at-end rounding doctrine measured as materially contractor-protective with a discriminating divergence witness; actual/actual leap-year denominators exact; negative rates fail-closed. Rate input conversion exact for all probed realistic rates, with a scope-registered residual of the W10 genus. Escrow plane joins the engine-measured surface set.

## Measurement 1 — once-at-end doctrine is materially protective (discriminating witness)
Construction: 30 days × 1001 cents principal @ 2.5% — per-day interest ≈ 0.0686 cents.
- Once-at-end (canon): exact rational accumulation 30030 principal-days → 2.0568 cents → half-up **2 cents**
- Per-day-rounded mutant: each day rounds to 0 → **0 cents total**
- Divergence: the doctrine choice is the difference between the contractor receiving their interest and receiving nothing. Small-balance reserve accruals — exactly the operating-reserve genus — are the most affected shape. Once-at-end is not a rounding nicety; it is the difference between interest existing and not existing for small balances. The fourth-axis plurality ratification is behaviorally vindicated: per-operation rounding specification is doctrine, not texture.

## Measurement 2 — exact-rational BigInt arithmetic behaviorally exact
Common-denominator construction (10⁸ × 365 × 366) eliminates all float from the interest computation itself; half-up rounding happens exactly once on the final cent. Arithmetic verified against manual rational computation.

## Measurement 3 — actual/actual leap-year denominators exact
1-day 3,650,000 cents @ 10%: leap-year 997 cents (÷366) vs non-leap 1000 cents (÷365) — denominator selection behaviorally correct across the leap boundary; mixed-year periods accumulate principal-days per denominator byte-visibly correct.

## Measurement 4 — input validation
Negative rates throw (`interest rate cannot be negative`). Zero-rate boundary acceptable domain.

## Measurement 5 — rate input conversion scope note (W10-genus residual, honestly bounded)
`Math.round(Number(ratePercent) * 1_000_000)` — float conversion upstream of the exact path, same genus as W10. Probed realistic rates (2.5, 0.1, 4.975, 0.000001, 3.333333) all convert exact. The scale 10⁶ absorbs float noise for rates at ≤6 decimal places — if the schema stores rates at numeric precision ≤6dp, conversion is exact-by-scale already (same shape as the PR190 repair). If finer rates are schema-legal, conversion rounding exists at microhths-of-percent granularity. Schema-precision check recommended for census completeness; severity strictly finer than the closed W10 plane.

## Provenance
Engine-direct measurement, zero fixture dependency. Cert ~90.5h; baseline 256/0260 steady; zero finance regression.

## ADDENDUM — rate conversion residual CLOSED exact-by-scale (2026-12-26T21:30Z)
Schema census byte-confirmed: escrow interest rates are `numeric(10,6)` (treasury_rate_percent, applicable_rate_percent) — 6 decimal places. The conversion scale in calculateExactSimpleInterestCents is exactly 10⁶, so rate×10⁶ is mathematically an integer for every schema-legal input — the exact-by-scale shape ALREADY holds, same genus-resolution as the PR190 repair, without any repair needed. Behavioral sweep: 0/10,028 mismatches across dense 6dp rate inputs. The scope-registered residual is closed for schema-fed inputs; only non-schema direct callers passing finer-than-6dp rates would encounter conversion rounding (outside the schema-legal domain, same shape as the W10 post-repair scope). Census completeness note: financing rates elsewhere in schema are numeric(8,4)/numeric(7,4) — coarser, also within exact-by-scale at 10⁶. No conversion-rounding species exists in the escrow rate path for schema-fed inputs.
