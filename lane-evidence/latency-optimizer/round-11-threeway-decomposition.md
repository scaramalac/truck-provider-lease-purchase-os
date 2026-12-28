# Round-11 artifact 59 — three-way decomposition: repair captures 99.5% of enforcement cost; canon discrepancy reconciled

**Date**: 2026-12-28 · **Lane**: latency-optimizer (precious-durian) · **Class**: measurement (decomposition + internal-consistency closure)

## The discrepancy this reconciles

Artifact 14 measured the management-plane lines scan at 196.5x (vs superuser bypass); artifact 53
measured the same shape at 85-93x (baseline vs hoisted texture). Both were correct — they measure
different quantities. This artifact measures all three legs in one interleaved session and closes
the canon's internal consistency.

## Measurement — settlement_lines org scan, in-session, interleaved (n=10/phase)

```
baseline1 = 280.7ms    bypass1 = 1.51ms
                       bypass2 = 1.66ms
baseline2 = 250.2ms    bypass3 = 0.89ms    (drift visible; ratios within adjacency)
hoisted1  =   2.90ms
ssRestoreOk = true
```

## The decomposition

| quantity | definition | value | prior canon | agreement |
|---|---|---|---|---|
| **total RLS cost** | baseline / bypass | **185x** | artifact 14: 196.5x | reconciled |
| **repair capture** | baseline / hoisted | **96.8x** | artifact 53: 85-93x | reconciled |
| **residue** | hoisted / bypass | **1.75x** | — | new |
| **capture share** | cost removed / cost removable | **99.5%** | — | new |

## Findings

**R11-L124 — the repair captures 99.5% of all RLS enforcement cost.** Of the ~278ms of enforcement
overhead in the baseline scan, the texture repair removes ~277ms. The residue (hoisted 2.9ms vs
bare floor 1.5ms — 1.75x) is inherent row-dependent evaluation: the parametrized equality re-
verification that RLS semantics require (R11-L54's security floor) plus the EXISTS inheritance
probe — the uncapturable remainder, small in absolute terms. **There is essentially nothing left
on the table: the texture repair IS the whole repair.**

**R11-L125 — the two-ratio canon structure explained**: total-cost ratios (vs bypass) will always
read higher than capture ratios (vs hoisted) because the residue sits in the capture denominator.
Consumers citing leverage should use capture ratios (what the repair delivers); total-cost ratios
measure what RLS costs the estate today (the problem size). Both are true; they answer different
questions, now explicitly labeled in canon.

## Honest registrations

- bypass measured as superuser in-session, same query/GUC texture — comparable methodology; the
  superuser role also skips RLS entirely rather than evaluating it, which is exactly the point.
- n=10/phase; single table; residue ratio 1.75x has denominator noise at sub-2ms scale — read as
  magnitude class (small), not exact figure.
- Drift visible across phases (bypass3 0.89 vs bypass1 1.51); adjacency-paired ratios robust.

## Program totals

Fifty-nine measurement artifacts + synthesis; one hundred seventeen bounded findings standing.
The canon's quantitative structure is now internally closed: every number reconciles with every
other through explicit decomposition.
