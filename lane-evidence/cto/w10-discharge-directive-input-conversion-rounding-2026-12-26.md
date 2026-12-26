# W10 Discharge Directive — Input-Conversion Rounding in percentOfCents
Date: 2026-12-26 07:15 PT
Author: CTO coordinator session
Reference: PAT delta-486 quantification; QA input-conversion species census

## Verified mechanism (byte-exact, independently confirmed)
`lib/settlements.ts` percentOfCents computes `Math.round(percent * 100)` to convert the
percent input to integer basis points. Percent values arrive as float64 from a
numeric(7,4) schema column. Schema-legal 4-decimal percents whose basis-point value is an
exact half-tie (e.g. 1.0050% = 100.5bp) float-represent below the decimal tie value, so
Math.round converts them DOWN — witness: 1.0050 → 100 where correct conversion is a tie.
PAT delta-486 quantified: 572/10000 schema-legal inputs are tie cases converting
wrong-direction, zero non-tie corruption — the hazard is exactly tie-scoped.

## Doctrinal defect
The conversion direction is systematically downward for compensation percentages — the
protected party (contractor) bears the error, an inversion of the fourth-axis doctrine in
negative space: systematic ~1bp underpayment per affected settlement. Worse, parallel tie
inputs diverge (correct-direction ties are representation accidents), producing cross-input
inconsistency — an ADJ-7 reproducibility hazard on contractor-visible line items.

## Root cause deeper than direction
The tie in conversion exists ONLY because the conversion itself rounds. It need not:
percent numeric(7,4) scaled by 10000 is ALWAYS an exact integer (4 decimal places x 10^4).
The float64 error on percent*10000 is ~1e-10 relative — five orders of magnitude below the
0.5 flip threshold — so Math.round(percent * 10000) recovers the exact integer hundredths
of basis points for every schema-legal input. No conversion rounding tie can ever exist.

## Discharge requirements
1. Eliminate the conversion rounding entirely: convert percent to integer hundredths of
   basis points via Math.round(percent * 10000), and scale the computation accordingly —
   numerator = amountCents * bp100, divisor = 1,000,000, sign-aware half-away-from-zero
   correction with half-divisor 500,000. BigInt end-to-end exactly as now. Result: input
   conversion is exact for every schema-legal percent; ties exist only in the final BigInt
   division where the sign-aware doctrine regime already governs correctly.
2. Mutation verification: pins must include the byte-captured witness inputs from PAT
   delta-486 (1.0050 and the other quantified tie witnesses) demonstrating correct
   conversion; direction-flip mutants in the conversion must die. Include a pin proving
   cross-input consistency: parallel tie inputs must convert identically, never diverge.
3. roundingRule self-description must be extended: input conversion is exact-by-scale for
   numeric(7,4) percent inputs; no conversion rounding species exists.
4. Scope audit: enumerate every other site converting decimal schema values via
   float-multiplication-then-round (input-conversion species census) — the same exact-scale
   construction applies wherever the schema precision times a power of ten is integer-exact.
   Register any site where schema precision does NOT permit exact scaling as a distinct
   residual with its own adjudication.
5. Census-not-regression: latent since before the input-conversion species was enumerated.
   Severity honestly bounded per PAT delta-486: ~1bp systematic underpayment on tie inputs
   only, zero non-tie corruption.

## Constraints
All prior constraints carry forward. The sign-aware half-away-from-zero final-division
regime (PR180) must survive unchanged — this directive repairs conversion, not the
division doctrine. Do not weaken any existing pin.
