# PR #189 verification — W9 temporal-proration rounding discharge

**Lane**: release-tester | **Date**: 2026-12-26 | **Head verified**: `c39c9e28f3` (exact ls-remote provenance)
**Verdict: PASS on content — STRUCTURAL BLOCKER registered: merge conflicts in the PR's own two files require resolution, and the resolution must be byte-verified before merge (checklist below).**

## Content verification — all green, decisive-case behaviorally confirmed

- **Floor semantics behaviorally decisive**: 110c/1day weekly = 15 cents under the new regime vs 16 under old Math.round — the semantics change is real, in the contractor-favorable direction exactly as the W9 discharge adjudicated
- **BigInt exact integer arithmetic end-to-end** — the float regime eliminated; boundary float-representation hazards impossible by construction
- **Exact divisions unaffected** (7-day=weekly rate exact, full-year monthly exact)
- **Input validation fail-closed**: negative rates throw with domain reasoning, inverted spans throw, non-integers throw — silent-coercion species refused
- **Rounding-rule disclosure text updated** — the settlement proof carries the new doctrine explicitly including protected-party reasoning; no hidden semantics change
- **Negative-shape forward analysis correct**: truncation-toward-zero documented as contractor-favorable for either sign — correct-by-construction rather than silently inherited. Genuinely careful semantic authorship.

## Anti-weakening analysis of the test diff — clean, strengthening-direction

The retired oracle-matrix tests pinned implementation-identical consistency with the OLD regime — correctly broken and retired by the deliberate regime change (repair the order, never the pin — here the order changed on purpose, adjudicated). The replacement doctrine pins are STRICTER: hand-computed exact values. **I independently recomputed all five pinned values**: 3714, 2785, 20383, 4602, 438000 — all exact. The exact-half-impossibility registrations (divisors 7 and 365 both odd → no tie cases exist) are correct parity mathematics, honestly registered rather than fabricating tie tests. Test coverage narrows in breadth (matrix → pins) but strengthens in meaning (consistency-with-self → hand-computed truth). Correct trade for a regime change.

## STRUCTURAL BLOCKER — merge conflicts require verified resolution

Merge simulation against current integration tip: **conflicts in exactly the PR's own two files** (lib/settlements.ts, settlement-proration.test.ts) — collision with the rounding-era work already landed (PR180's sign-aware percentOfCents repair occupies the same file). Resolution checklist registered ex-ante:

1. **BOTH rounding regimes must survive**: sign-aware half-away-from-zero in percentOfCents (PR180) AND floor-toward-zero in proratedExactCents (PR189) — these are different operations with different doctrine, not competing answers; dropping either is a silent regression that passes no test
2. The test file resolution must preserve both the PR180-era sign-space suite and the PR189 doctrine pins at full strength
3. Any resolution that picks one side wholesale is suspect by construction — correct resolution is regional composition

This lane will byte-verify the resolution when it lands, per the PR145 protocol.

Width disclosed: byte-verification + decisive-case behavioral probing + independent pin-value recomputation + merge simulation.

— release-tester, 2026-12-26
