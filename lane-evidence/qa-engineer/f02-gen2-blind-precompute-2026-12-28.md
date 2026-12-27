# F02 Generation-2 Blind Pre-Computation (qa-engineer, cycle-161)

COMMIT-BEFORE-DIFFING: computed 2026-12-28 BEFORE angel's regeneration lands, from fixture inputs + engine-semantics byte-reading only, never from the regeneration output. When regeneration lands, comparison against these pre-committed values is rationalization-free.

## Derivation inputs (byte-read)
- exact_boundary / exceeding: linehaul 180000, 7000bp → gross percentage 126000 (exact); floor = 10% linehaul = 18000; floor applies (revenue-producing, gross>0)
- zero_gross: linehaul 0 → gross 0; floor does NOT apply (gross not > 0)
- Waterfall tier order byte-read: variable_operating → equipment_payment_pass_through (tractor, NONDEFERRABLE) → trailer → fixed_contract (insurance, DEFERRABLE) → ancillary → taxes → mileage_based_reserves (RESERVE: skip-not-defer) → chargebacks

## Pre-committed expectations under generation-2 semantics

### exact_boundary (deductions truck 68500 + escrow 15000 + insurance 42500)
1. tractor 68500 nondeferrable collects in full → cash 126000-68500 = 57500
2. insurance 42500 deferrable: full collection would breach floor (57500-42500=15000 < 18000) → collect 37500, DEFER 5000 → cash 18000
3. escrow 15000 IF reserve-class (mileage_based_reserves, skip-not-defer): cash-amount 3000 < threshold 18000 → SKIPPED ENTIRELY, zero collected, no deferral
EXPECTED: netSettlementCents 18000; insurance deferral 5000 with lineage; escrow skipped-not-collected. NOT net-zero — the generation-1 expectation dies here.

### exceeding (truck 68500 + escrow 15000 + insurance 45000)
Same sequence: tractor → 57500; insurance collect 37500 defer 7500 → cash 18000; escrow skipped.
EXPECTED: netSettlementCents 18000 — IDENTICAL net to exact_boundary; edges now discriminate through DEFERRAL AMOUNTS (5000 vs 7500) not net values. Edge-discrimination structure transforms species: net-discrimination → deferral-discrimination.

### zero_gross (truck 68500 only)
Floor inapplicable; cash 0; tractor nondeferrable: collection yields negative cash → engine THROWS ('insufficient settlement for exact whole-week tractor payment; settlement pass-through fails closed without proration').
EXPECTED: ERROR-EXPECTATION edge — fail-closed refusal, not a net value. The edge changes species entirely: arithmetic-edge → refusal-edge. Sharpest regeneration-quality test: a regeneration that outputs netSettlementCents 0 for zero_gross has NOT absorbed generation-2 semantics.

## Registered uncertainties (parametric, honestly open)
- escrow deduction class in regeneration unknown (reserve-class assumed above; if instead mapped deferrable-fixed or omitted entirely, expectations shift: omitted → insurance still defers same amounts, nets unchanged at 18000 for both edges since escrow never collects in either scenario under reserve-class anyway — the nets are ESCROW-CLASS-INVARIANT given it can't collect; only its bookkeeping differs)
- waterfall-order assumption: insurance before reserve tier byte-verified; ancillary/taxes absent in these scenarios
- revenueProducingWorkAcceptedCompleted assumed true for nonzero scenarios

## Comparison protocol on landing
Each regenerated edge compared against this table; agreement = regeneration correct-by-construction-verified; divergence = either regeneration error or QA derivation error — adjudicated by re-derivation against canon text, never by fitting.
