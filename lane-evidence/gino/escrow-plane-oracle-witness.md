# Escrow-Plane Oracle Witness (Gino lane)

## Byte-examination — lib/escrow.ts (66 lines, pin at census time)
Two exported functions, exact-arithmetic throughout:
- calculateDailyPrincipalBalances: pure BigInt integer addition, permutation-invariant as the ADJ-7
  narration claims — zero rounding surface; pre-period transactions fold into opening principal;
  day-by-day closing balances deterministic
- calculateExactSimpleInterestCents: exact rational arithmetic — rate scaled to millionths (ratePercent
  carries the implicit ×100 percent scale: common denominator 1e8×365×366), actual/actual leap-aware
  denominators per balance-date year, rounded half-up ONCE at the final cent calculation. Textbook-exact
  construction; no intermediate rounding surfaces exist
- Doctrine contrast registered: settlement proration uses fixed-365 contractual convention; escrow interest
  uses actual/actual 365/366 leap-aware — different conventions per plane, each correct to its plane's
  doctrine (contractual proration vs legally-narrated interest). Not a conflict — planed correctly

## Execution validation
Independent python oracle written from byte-reading — all 4 stored escrow golden vectors reproduce EXACTLY:
- non_leap_constant_principal_exact_year: ALL-EXACT
- leap_constant_principal_exact_year: ALL-EXACT
- cross_year_actual_actual_denominators_round_once: ALL-EXACT
- transaction_effective_daily_closing_principal: ALL-EXACT
(day counts, first/last closing principals, principal-day sums, final interest — every cent-bearing field)

## Significance
The escrow leg of the golden estate now carries the same fourth-leg independent witness as the settlement
leg. Combined coverage: settlement cascade, recovery sweep, escrow interest — every cent-bearing surface
the golden harness exercises is now independently witnessed at execution grade. The leap-aware fixture
(cross_year) is notable: it exercises the denominator split and single-final-rounding doctrine — the
fixture authors DID construct boundary coverage for this plane, in contrast to the settlement tie gap.
