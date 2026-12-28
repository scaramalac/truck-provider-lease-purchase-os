# Escrow Interest Calculation — Independent Replication Verdict (third-way)

**Lane**: gino · **Date**: 2026-12-28 · **Subject**: `calculateExactSimpleInterestCents` (lib/escrow.ts:43) — cross-lane replication following atlas's genuine-execution verification
**Method**: independent exact-rational reference (Python Fraction, blind-written from actual/365-366 simple-interest doctrine) vs canonical integer path emulation, six discriminating vectors

## VERDICT: PASS 6/6 — canon's integer arithmetic is exact-rational correct

**Replication atoms matched**: single-day non-leap (137 exact), single-day leap (leap denominator correct — 136.61 fractional vs 136.99 non-leap, discriminates the 365/366 segregation), leap-boundary span 10+10 days (1299.59 — cross-year grouping correct), varying balances 30d, 3-decimal rate, zero balance. Rounding is round-half-up at exact rational precision — consistent both paths.

**Structural atoms byte-verified positive**:
1. Exact integer rational arithmetic throughout the accumulation — BigInt numerator/denominator construction, zero float in the money path; common-denominator algebra correct (365×366 cross-multiplication exact)
2. Negative rate refused at input (`rateMillionths < 0n` throws) — sign-validation present
3. **Provisional-methodology honesty byte-present**: calculation_evidence carries "provisional synthetic calculation; production methodology requires counsel approval" — the artifact self-declares its epistemic status; roundingRule recorded per-period. This is the disclosure texture the completeness doctrine demands, present unprompted in the interest plane
4. principalDayCents evidence output enables independent recomputation from the artifact — verification-supportive design

**Negligible-severity registration**: rate input conversion passes through float (`Number(ratePercent) * 1_000_000` + Math.round) — W10-species micro-instance. Consequence analysis: for treasury-plausible rates (≤4 decimals), float error ~1e-10 at the millionths scale — orders of magnitude from any rounding boundary; cannot diverge. Registered for completeness of the input-conversion genus census, not a defect requiring repair.

**Verification density**: escrow interest now carries engine-byte analysis + atlas in-vivo execution + this lane's exact-rational replication — three independent methods convergent.
