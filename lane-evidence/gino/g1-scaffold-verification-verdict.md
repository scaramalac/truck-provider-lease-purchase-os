# Gino verification verdict — v5 golden fixture scaffold internal consistency

Date: 2026-12-21 · Lane: gino (independent finance QA) · Artifact under test: `tests/fixtures/v5/08_Reference_Test_Fixtures.json` @ pin-branch bytes, companion doctrine `tests/fixtures/v5/07_Golden_Fixtures.md`

## Verdict: INTERNALLY CONSISTENT — 40/40 field-level independent recomputations cent-exact, per-class coverage 12/12 cases

## Method (independence construction)
Verifier `lane-evidence/gino/g1-fixture-scaffold-verifier.py` re-implements doctrine rules from the
specification text of 07_Golden_Fixtures.md ONLY. Zero product code read; zero oracle content involved
(scaffold is honestly labeled synthetic, never oracle-derived). Integer-cent arithmetic throughout;
verification question is narrow and exact: are declared `expected` values exactly derivable from declared
`inputs` under the doctrine rules? This is scaffold internal-consistency verification, NOT product
verification — no adapter exists yet, and no claim about product behavior is made or implied.

## Per-case results (all EXACT)
- V5-F01 lp-regression: pct 425000×7200bp=306000; FSC passthrough non-pct-bearing; deductions 83500; net 263750 ✓
- V5-F02 deduction floor: gross 126000 < deductions 128500 → net floored at 0 exactly as doctrine 2 requires ✓
- V5-F03 hybrid: dispatched_total basis includes deadhead (1270mi×25¢=31750) + pct 78000 = 109750 ✓
- V5-F04 w2-pct 87500, zero OO deduction kinds ✓ · V5-F05 loaded-only 1020mi×58=59160 ✓
- V5-F06 observed-1099: pct exact 201000, zero withholding ✓ · V5-F07 elimination exactly-once 150000, reported=external=1150000 ✓
- V5-F08 decomposition sums to invoice exactly ✓ · V5-F09 deadhead tracked-unpaid ✓ · V5-F10 split rates distinct ✓
- V5-F11 effective-dated rate split: segments under governing rates, no blending ✓ · V5-F12 cross-model transition: each segment under own model ✓

## Honest limits (registered as G1 harness requirements)
1. ROUNDING DOCTRINE UNSPECIFIED: every scaffold case is exact-division-constructed (bp products divide
   evenly by 10000). The verifier asserts exact divisibility and would FAIL on fractional cents — rounding
   mode (floor/half-up/banker) is doctrine-relevant for real settlements and currently undefined. G1 harness
   must include non-exact-division probes once rounding doctrine is specified; until then rounding behavior
   is an UNMEASURED surface and no certification claim may cite it.
2. Floor-at-zero verified by exactly one case (F02); negative-net edge shapes (zero-gross, single-deduction-exceeds) unexercised.
3. Consolidation case is asymmetric-simple (only parent books intercompany); bilateral-booking elimination unexercised.
4. Mileage-basis dispatched_total exercised only in hybrid (F03); w2_cpm dispatched_total untested.
5. These fixtures are synthetic scaffolding by design — adapter-level verification against the product
   settlement engine is the actual G1 event; this verdict covers scaffold self-consistency only.

## Mission significance
The scaffold is a sound verification target: doctrine-derivable, cent-exact, per-class complete. When QA's
adapter harness lands, Gino recomputation against product outputs uses this same independent derivation —
product outputs must match these doctrine-derived values exactly, or the divergence is product evidence.
