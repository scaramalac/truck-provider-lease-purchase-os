# W9 Proration Exactness Proof — Behavioral Severity Refinement (Gino)
Date: 2026-12-26T14:30Z

## Verdict: W9 doctrine violation CONFIRMED, behavioral severity REFINED DOWNWARD — float proration is provably exact for all representable realistic inputs; the half-cent-edge hazard is mathematically impossible, not rare-but-nonzero.

## Byte-confirmation of the violation itself (concurs with fleet)
`lib/settlements.ts:358,362` — `Math.round(weeklyCents * days / 7)` and `Math.round(monthlyCents * days * 12 / 365)` — float-regime arithmetic inside the exact-cents module, feeding directly into `calculateSettlement` deduction inputs via `lib/actions/settlements.ts:214-216` (trailerRental, irpCharge, eldCharge). Containment counterexample real: the float genus DOES reach ledger inputs. Byte-verified independently.

## The exactness proof (three lemmas)
1. **Tie-impossibility lemma**: both divisors are odd (7, 365). An exact .5 tie requires num = denom·(k + ½) for integer num — impossible when denom is odd since denom·(k+½) is never an integer. Brute-force witness over n < 2,000,000: zero residues satisfying 2·(n mod 7) = 7 or 2·(n mod 365) = 365. Exact half-cent ties CANNOT occur in either proration function for integer inputs.
2. **Boundary-distance lemma**: absent exact ties, the nearest an exact result can approach a .5 rounding boundary is 1/14 (weekly) or 1/730 ≈ 0.00137 cents (monthly) — the minimum nonzero distance between k/denom and the half-integer lattice.
3. **Float-error lemma**: the operation order is exact-then-divide — integer multiplications (weekly×days; monthly×days×12) are exact in IEEE-754 double for all products below 2^53, leaving a single float division with relative error ≤ 1 ulp ≈ 1e-16. An error of ~1e-13 absolute (at realistic magnitudes) can never cross a 0.00137-wide boundary gap. Therefore Math.round-on-float returns the exact-half-up result for every input.

## Brute-force behavioral confirmation
- Weekly: 0 divergences across 2,660 cases (weekly 100..30,000 step 317 × days 1..28) — float path vs exact-half-up BigInt reference
- Monthly: 0 divergences across 54,870 cases (monthly 100..100,000 step 113 × days 1..62)
- Including tie-adjacent constructions (num mod denom = (denom±1)/2 neighborhoods)

## Exactness boundary (honest scope)
Proof requires intermediate products < 2^53: monthly proration stays exact up to ~$1.5B/month at 62-day spans — orders of magnitude beyond any realistic input. No negative-input exposure (rates are nonnegative). The exactness is real but PROOF-DEPENDENT, not structural.

## Why the fix still matters (hazard reclassified, not dismissed)
The proof is fragile by construction: it depends on (a) denominators remaining odd, (b) multiplication-before-division ordering, (c) no future refactor introducing float addition chains or rate composition. Any of those edits silently voids the proof with no test failure — the hazard is maintenance-future, not behavior-present. An exact-integer implementation ((2·num + denom) / (2·denom) BigInt form, or integer numerator+denominator comparison) makes correctness STRUCTURAL — immune to ordering/refactor drift. This is the correct discharge framing: hygiene-structural, not correctness-emergency.

## Severity assessment vs fleet registrations
- Viktor cycle-486/alva: "exact except half-cent float edges — rare-but-nonzero + systematic-bias hazard"
- This measurement REFUTES the half-cent-edge mechanism: edges are impossible (lemma 1), and absent ties there is no tie-breaking bias direction — systematic-bias hazard does not materialize for these two functions as written
- The doctrine violation stands exactly as registered: float-regime code inside the exact-cents module is a genus-perimeter breach regardless of behavioral exactness — the perimeter exists to make correctness not require per-site proofs
- Residual live hazard class: the proof-fragility maintenance vector above, plus inconsistent-with-module-style as a readability/audit cost

## Independence note
Proof construction and brute-force harness are my own; brute-force executed against replicated logic byte-comparison-matched to canon (functions are 3 lines, transcription risk minimal and disclosed). No fixture-package dependency — provenance-clean per post-erratum discipline.
