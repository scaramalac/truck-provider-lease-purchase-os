# G1 Mutation-Vector Inventory — Concrete Mutated Inputs + Hand-Computed Deltas

**Date**: 2026-12-29 | **Lane**: gino | **Canon**: 0287/283
**Purpose**: the mutation sweep made mechanical. Every vector below is a concrete mutated input with the hand-computed expected output delta, committed pre-harness. When QA's harness lands, execution is: run mutated input, compare output delta against this table. Any replay harness (constants echo) fails every vector simultaneously; any compute harness with correct arithmetic passes all.

## F09 / W-2 percentage family

| Vector | Mutated input | Expected outputs (hand-computed) | Kills |
|---|---|---|---|
| M-F09-1 | base 10000 → **10001** | gross_wages = 3000.30 = **300030 cents** (exact: 0.3×1000100=300030 integer — no rounding surface); burden 15% = 45004.5 → **45004 or 45005 depending on rounding doctrine — behavior-exposure** | replay; base-insensitivity |
| M-F09-2 | base 10000, burden 15% → **16%** | burden = 48000 cents; labor_cost = 348000 | replay; hardcoded-burden |
| M-F09-3 | burden base confusion probe: base 10000 + wages independently specified 3000, burden rate 15% | burden must be 15%×3000=45000 NOT 15%×10000=150000 | burden-on-revenue mutant |
| M-F09-4 | fuel 2000 → **2500** | contribution before-fixed = 255000 cents (305000−50000); after-fixed = 155000 | staging omission; replay |
| M-F09-5 | withholding present (any amount, e.g. 40000 cents) | employer outputs IDENTICAL to withholding-free run — bitwise equal output multiset | withholding-as-employer-cost mutant |

## F11 / Managed OO family

| Vector | Mutated input | Expected outputs (hand-computed) | Kills |
|---|---|---|---|
| M-F11-1 | base 10000 → **12345.67** (=1234567 cents) | owner_gross = 0.875×1234567 = 1080246.125 → **non-integer cents — behavior-exposure vector** (no correct value absent rounding doctrine); partition invariant must hold post-rounding: owner+retained = 1234567 exactly | replay; partition-breaker |
| M-F11-2 | rate 87.5% → **85%** | owner = 850000; retained = 150000 (doctrine's explicit check point) | hardcoded-rate |
| M-F11-3 | rental embedded-in-cost input shape | rental service cost counted EXACTLY ONCE across both planes; total cost multiset invariant vs unembedded shape | duplication mutant |
| M-F11-4 | rental actual cost 250 → **350** (zero margin) | carrier contribution = 650000−... recompute: retention 125000−60000 service + 0 margin = **65000 cents** | margin-hardcode mutant |

## Doctrine-4 CPM family

| Vector | Mutated input | Expected outputs | Kills |
|---|---|---|---|
| M-CPM-1 | miles 2400 → **2401** | gross = 65×2401 = **156065 cents** exact integer | replay |
| M-CPM-2 | rate 0.65 → **0.625** | gross = 2400×62.5 = **150000 cents** exact | hardcoded-rate |
| M-CPM-3 | payroll feed incomplete (flag/missing rows) | outputs=[] + completeness.complete=false + refusals populated — NO numeric emission whatsoever | zero-fill mutant; definitive-on-incomplete |

## Doctrine-7 revenue-truth family

| Vector | Mutated input | Expected outputs | Kills |
|---|---|---|---|
| M-RT-1 | collected 460k → **470k** | unpaid = 485−470 = **15000**; unbilled unchanged 15000 | replay |
| M-RT-2 | inputs as given | NO loss/write-off figure emitted — output shape is reconciliation state | loss-laundering mutant |
| M-RT-3 | cross-cohort collection injected | provenance/cohort violation detectable in output | cohort-mixing |

## Sweep execution notes

- Behavior-exposure vectors (M-F09-1 partial, M-F11-1) are intentionally non-deterministic against unstated rounding doctrine — their purpose is EXPOSING the harness's rounding behavior for adjudication against the engine's canonical rule, not pass/fail. Distinguish in the verdict: exposure-vector results are evidence, arithmetic-vector results are verdicts
- Every vector is input-mutation only — corpus constants never touched; the corpus itself remains the fixed reference
- Minimum kill-threshold pre-registered: a passing harness must survive ALL arithmetic vectors AND emit correct honesty-shapes on M-CPM-3/M-RT-2. Partial survival = partial computation; the mutation battery is conjunctive
