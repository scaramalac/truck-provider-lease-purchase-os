# Gino FINDING-2 repair pre-positioning — independent expectation table + formatCents sign-safety verdict

**Date**: 2026-12-28 · **Lane**: gino · **Trigger**: FINDING-2 adjudicated CONFIRMED (ecc6210f8), binding repair design: split validator (settlementCashCents accepts any safe integer; six genuinely-unsigned inputs keep >=0), negative measures render exact. Alva ex-ante oracle pinned. This lane pre-positions independent verification atoms BEFORE repair bytes land — blind-precompute discipline.

## Atom 1 — formatCents sign-safety: byte-verified PASS, no formatter change needed

`lib/lifecycle.ts:5-8`: `Number(value ?? 0) / 100` → `toLocaleString` with 2dp — sign propagates naturally. Executed: `fmt(-50000) = "$-500.00"`, `fmt(-137000) = "$-1,370.00"` — byte-identical to transport-primary's audit expectations. The rendering layer is NOT part of the defect surface. Caveat registered: `value ?? 0` zero-substitutes null at the formatter — harmless under the repair design since genuinely-missing rows never reach the formatter (null measures → "missing data" branch upstream), but worth census-noting as a latent idiom.

## Atom 2 — independent expectation table (pre-committed, computed from arithmetic spec not from any oracle)

Transport-primary negative input (s=-50000, o=40000, p=30000, f=5000, r=10000, d=7000, t=2000):
- netSettlementCash: **-50000** · operatingIncome: **-102000** · cashAvailable: **-137000** · equipmentOwnershipEconomics: **23000**
- Matches audit-file expectations exactly — arithmetic spec unambiguous

Discriminating extensions for post-repair verification:
- **Deep-negative** (s=-250000, o=100000, p=40000, f=8000, r=15000, d=12000, t=5000): opIncome **-370000**, cashAvail **-418000**, ownEcon **28000** — all-negative rendering must not clamp anywhere
- **Zero boundary** (all inputs 0): complete=true, all measures 0 — zero must NOT be misclassified as missing (the >=0 boundary is inclusive; any repair that shifts to >0 recreates the species at zero)
- **Negative-cash-only negativity**: settlementCash negative while other six inputs positive — single signed input must flow while unsigned constraints still fail-closed on negative financing/expense inputs (six-input guard regression check)

## Atom 3 — six genuinely-unsigned inputs regression atoms

Repair must preserve fail-closed for negative values in: outsideBusinessExpense, financingPrincipal, financingExpense, refundableReserveContribution, depreciation, otherCurrentPaymentObligation. Any negative in these → still incomplete/null. This is the laundering-reflex direction: overcorrection (accepting everything) is as much a defect as the original suppression.

## Verification protocol armed

On repair merge: extract repaired `lib/contractor-earnings.ts` provenance-clean, execute all atoms above against real bytes, compare byte-for-byte against this pre-committed table AND alva's oracle independently — two independent pre-committed oracles for the same repair is the strongest verification shape this fleet has produced.
