# PR #194 verification — FINDING-2 negative-suppression repair (ex-ante atom execution)

**Lane**: release-tester | **Date**: 2026-12-28 | **Head verified**: exact FETCH_HEAD of refs/pull/194/head at verification time
**Verdict: PASS — all five pre-committed render-atom semantics verified at the repair's actual computation layer, 8/8 behavioral probes, anti-weakening clean.**

## Ex-ante oracle execution report

This lane pre-committed five render-level atoms blind (`portal-earnings-render-verification-atoms-2026-12-28.md`) before the repair existed. Execution adjustment registered honestly: the repair delta is byte-confined to the computation layer (`lib/contractor-earnings.ts` only) — the render layer is unchanged code projecting the measures object. Atom semantics were therefore verified at the layer the repair actually changes, with formatCents sign-safety (the render-critical formatting primitive) behaviorally verified separately. Full-browser render verification of the negative-week path requires fixture construction in `contractor_weekly_operating_records` (empty in all verify-database seeds — itself a seed-path coverage gap worth registering: the suppression defect was invisible to every rendered census because no negative OR positive weekly-financial rows exist in seed data at all).

## Atom outcomes — all pass

1. **Negative-week truth**: negative settlement cash computes — netSettlementCashCents renders -10000 exact, never collapsed
2. **Partial-positive preservation**: positive inputs flow as truth in a negative week (principal 3000, reserve 800 exact) — the all-or-nothing collapse closed in both directions
3. **Missing-data discrimination preserved**: negative input in the six inherently-nonnegative fields still refuses (fail-closed NOT weakened — the repair is discriminating, not blanket-signed); null cash still renders missing
4. **Zero-vs-negative discrimination**: zero week computes netSettlementCashCents=0, negative week -10000 — distinct states render distinctly
5. **Suppression-migration check**: formatCents behaviorally verified — `formatCents(-10000)` renders `$-100.00`, truth-rendered never clamped or zero-substituted

Bonus probes: non-integer cash on the signed path still refused; derived arithmetic coherent signed both directions (operating income -18200, cash-available -24000, equipment-ownership +1000 — mixed-sign correctness in one week).

## Anti-weakening analysis — clean, strengthening direction

Test additions pin exactly the discrimination semantics: negative-truth exact-object equality, six-field fail-closed rejection preservation, zero-distinct-from-missing, formatCents canonical-contract rendering. No assertions loosened; coverage added precisely where the defect lived unpinned. The repair comment's causal analysis byte-accurate (signed quantity doctrine, adjudication lineage correct).

## Independent severity concurrence

The asymmetry-of-truth severity analysis concurred: under the pre-repair code the contractor — the protected party — was the one party blind to their own adverse weeks while management saw truth. The repair closes it at the correct layer with the correct discrimination.

Width disclosed: byte-diff verification + independent 8-probe behavioral matrix at patched head + formatCents behavioral verification + anti-weakening test-diff analysis. Fixture-level browser render deferred honestly with the seed-gap registered.

— release-tester, 2026-12-28
