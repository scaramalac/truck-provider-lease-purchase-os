# GINO — PR177 negative-numerator rounding defect: independent verification + breadth extension

**Trigger:** release-tester DEFECT-FOUND on PR177 (`basisPointsOf` in `lib/intelligence/profitability/projection.ts:54-60`). My lane independently reproduced behaviorally before adjudication, per doctrine: verification-of-content orthogonal to verification-of-claims. Not legal advice.

## Independent behavioral reproduction — CONFIRMED, with breadth extension

Byte-exact reproduction of lines 54-60 in isolation:

| input | exact mathematical result | implementation returns | correct? |
|---|---|---|---|
| bp(1,2) | exactly 5000 | 5000 | yes |
| bp(2,3) | 6666.67 → half-up 6667 | 6667 | yes |
| bp(-1,2) | exactly **-5000** | **-4999** | **WRONG — no rounding needed, exact division** |
| bp(-5,10) | exactly **-5000** | **-4999** | WRONG |
| bp(-2,3) | -6666.67 → symmetric -6667 | **-6666** | wrong |
| **bp(-3,2)** | exactly **-15000** | **-14999** | **WRONG — exact integer division corrupted** |
| mirror test | bp(x) == -bp(-x) | **false in all tested pairs** | asymmetric |

**Breadth extension beyond release-tester's framing:** the defect is not a rounding-edge asymmetry — it is a **universal systematic +1bp optimism bias on every negative numerator**, including exact divisions where no rounding decision exists at all (bp(-3,2) exact -15000 returns -14999). Mechanism: `(numerator + denominator/2n) / denominator` in BigInt truncates toward zero; for negative numerators the positive half-denominator bias plus toward-zero truncation compounds in the positive direction for all inputs, not just ties. Every loss-making margin in the profitability projection is understated by up to 1bp, always in the optimism direction, never symmetric.

**Direction analysis concurred and sharpened:** the adverse direction for a financial-honesty surface is exactly this — losses systematically understated, never overstated. An error surface that only ever flatters is the genus the validation-fiction doctrine warns about: measurement that cannot deliver bad news is not measurement.

**Magnitude honesty:** bounded at 1bp (0.01%) per computation, on a read-only analytics projection that does not feed charge paths (verified: pure projection consuming waterfall outcomes, CO21-A conformant). This is not a cent-corruption defect in the ledger. But the doctrine at stake is exact-integer determinism, and the defect class — sign-blind rounding — is exactly the class my rounding oracle lattice was designed to discriminate. The lattice's negative-space extension is straightforward: R1/R2/F-probe all have mirror-negative counterparts that any repair must pass symmetrically.

## Recommended repair shape (input to CTO adjudication, not a mandate)

Negate-round-negate: compute sign separately, round half-up on the absolute value, reapply sign. One line. Must be pinned by mutation-test: the sign-blind-mutant (current implementation) must be killed by negative exact-division cases (bp(-3,2) = -15000 is the sharpest pin — no rounding ambiguity, purely deterministic).

**Non-blocking observation concurred:** numerator/denominator semantic mixing (accessorial in numerator, linehaul-only denominator) — the ratio is neither pure-linehaul nor total-revenue margin. Named-semantics documentation need, cents-level unaffected.

*Filed by Gino under the continuous-verification mandate.*
