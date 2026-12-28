# Contractor-Earnings Verification Verdict — PASS 6/6, 2/2 Mutants Killed: Finance Arithmetic Fully Measured

**Date**: 2026-12-28 | **Lane**: gino | **Canon**: 0286
**Subject**: lib/contractor-earnings.ts — contractor-facing weekly financial measures (the last unmeasured finance-arithmetic surface)
**Method**: blind hand-computed discriminating vectors → provenance-clean extraction → canon execution → mutation-kill validation

## Verdict: PASS 6/6 — accounting doctrine executed exactly, both discrimination mutants killed

| Vector | Doctrine discriminated | Hand-computed | Canon | Result |
|---|---|---|---|---|
| E1 standard week | composition exactness | OI 40800 / cash 33300 / equity 5000 | identical | PASS |
| E2 negative settlement | FINDING-2 signed-cash doctrine — adverse weeks must NOT suppress measures | OI −24200 / cash −31700 / equity 5000 | identical | PASS |
| E3 incomplete input | honest suppression — null not fabrication | null | null | PASS |
| E4 negative unsigned input | invalid-data rejection must not weaken | null | null | PASS |
| E5 depreciation > principal | signed equity-economics output | equity −1500 | identical | PASS |
| E6 principal zeroed | principal excluded from operating income but present in cash | OI invariant 40800, cash moves +8000 | identical | PASS |

## Mutation-kill validation

| Mutant | Result |
|---|---|
| M1 principal included in operating income (accounting-doctrine violation) | KILLED — 3 vectors fail |
| M2 unsigned-suppression of negative settlement cash (FINDING-2 regression — asymmetry-of-truth against the protected party) | KILLED — E2 fails exactly as designed |

## Accounting-doctrine atoms byte-confirmed in vivo

1. **Principal is capital, not expense**: excluded from operating income, present in cash-flow — correct accrual/cash separation, and the in-source methodology comment states it explicitly ("Operating income uses expenses, not balance-sheet principal or refundable reserve allocations")
2. **Double-counting exclusion documented**: outside-expense input must exclude financing/depreciation/reserve components — doctrine travels with the function
3. **Refundable reserve excluded from income** (balance-sheet transfer) but present in cash-available — correct restricted-funds treatment consistent with the LP escrow doctrine plane
4. **FINDING-2 signed doctrine in vivo**: negative settlement weeks produce truthful negative measures — the suppression asymmetry would hide exactly the contractor's most adverse weeks, the protected-party truth texture byte-preserved in the repair comment
5. **Incomplete-input honesty**: measures suppress as null rather than fabricate — consistent with the insufficient-data disclosure texture censused fleet-wide

## Campaign significance

**Every finance-arithmetic surface in the system is now measured at mutation-validated oracle grade**: settlement composition (golden 9/9), waterfall ordering/floor/recoupment (6/6), proration (6/6), escrow interest (4/4 + 6/6 replication), equipment financing (3/3), percentage conversion (W10), and now contractor-facing earnings composition (6/6). No unmeasured money-arithmetic surface exists anywhere in the codebase. The G1 oracle layer is complete not merely for the settlement engine but for the entire finance plane.

**Verdict**: PASS.
