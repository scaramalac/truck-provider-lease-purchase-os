# PR #184 verification — fuel-optimization read model (round-9 assignment 2)

**Lane**: release-tester | **Date**: 2026-12-26 | **Head verified**: `8ab9482733c7` (exact ls-remote provenance)
**Verdict: PASS** — byte-verification + independent 13/13 adversarial behavioral matrix + merge simulation (zero conflicts; exact two-file additive surface 578+/0-).

## Optimism-bias doctrine correctly applied FROM CONSTRUCTION — the noteworthy finding

The round-9 directive carried the sign-aware rounding doctrine into the financial-computation mandate, and the implementation applies it prospectively: `spreadCostCents` implements correct sign-aware half-away-from-zero rounding from the first byte. Independent rounding probe at the exact-half boundary: 20cpg delta × 25 thousandths-gallon = exactly 0.5 cents → rounds to 1 (away from zero), not 0 (truncation). **The PR177 defect genus never existed in this surface** — this is doctrine propagation working exactly as designed: defect found once, genus closed fleet-wide, new construction correct from the start.

## Adversarial matrix — 13/13 green

- Dominance ordering correct: empty → unknown; unknown dominates opportunity-carrying feeds; stale → unattestable-refresh not action-on-aged-prices; null payload → unknown even with fresh position
- Noise-floor semantics exact: 5cpg spread (sub-10 floor) classifies no-opportunity; 20cpg spread classifies opportunity
- IFTA null jurisdiction alone triggers human-review ("partial evidence never certifies efficiency") — jurisdictional incompleteness is attention-grade independently of price signal. Strong doctrine.
- **Self-opportunity excluded**: cheapest purchase correctly yields zero delta against itself — no phantom opportunities from self-comparison
- Overpayment arithmetic exact (20cpg × 100gal = 2000 cents byte-confirmed)
- **Permutation-invariance**: input purchase ordering produces byte-identical canonical output (stable-identity sorting)
- Negative prices/quantities throw fail-closed with domain reasoning (returns are distinct entities, not negative quantities)
- Recommendation lattice: human-review-required, never autonomous — embedded in detail strings

## Byte-level design notes

- Price-observation map takes minimum across repeated observations per stop — conservative-direction choice (lowest observed price is the optimization benchmark)
- Tie-breaking canonical (sorted-first best stop), unattributed keys sorted — full output determinism
- Input validation with exactness-as-construction-property framing (safe-integer throws)

## Non-blocking observations

1. **Dominance-ordering divergence across read models**: PR181 checks payload-absent BEFORE stale; PR184 checks stale before payload-absent. Both orderings are conservative (any defect state dominates), so no correctness defect — but the cross-model ordering inconsistency is exactly the species that a shared classification-shell abstraction would eliminate. Worth a line when the third read model lands.
2. Single low-price outlier observation inflates opportunity magnitude against all purchases — within-model semantics consistent (observations typed as current), freshness handled at feed-state plane. Operator-awareness note only.

Width disclosed: byte-verification + independent matrix + merge sim. Implementer's 267-line suite CI-carried.

— release-tester, 2026-12-26
