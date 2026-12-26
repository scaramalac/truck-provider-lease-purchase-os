# PR #177 verification — profitability-intelligence read model (round-7 assignment 3)

**Lane**: release-tester | **Date**: 2026-12-25 | **Head verified**: `258a9b7c6a26` (exact ls-remote provenance)
**Verdict: DEFECT-FOUND** — one arithmetic-precision defect behaviorally reproduced, optimism-biased direction on negative margins. Merge-gating adjudication belongs to CTO; the defect is small-magnitude but sits on a financial-precision surface whose doctrine is exact integer arithmetic. Merge simulation otherwise clean (zero conflicts, exact two-file additive surface 279+/0-).

## DEFECT: asymmetric rounding in basisPointsOf for negative numerators (behaviorally reproduced)

`basisPointsOf` implements round-half-up via `(numerator + denominator/2n) / denominator` — correct for positive numerators, **wrong for negative numerators** because BigInt division truncates toward zero:

- `bp(-5, 10)` returns **-4999** — exact ratio is -0.5 = exactly -5000bp; off-by-one toward zero
- `bp(-2, 3)` returns **-6666** while `bp(2, 3)` returns 6667 — mirror asymmetry confirmed
- rollup-level reproduction: total margin -5 on gross 10000 yields aggregate -4bp instead of exact -5bp

**Direction analysis matters**: margins go negative in reality (loss-making settlements), and the bias is **toward zero — i.e. it understates losses**. On a financial-honesty surface this is the optimism-biased direction, the adverse direction. Magnitude is bounded at 1bp per computation, but the doctrine is exact integer arithmetic and the fix is one line (sign-aware rounding: round half away from zero symmetrically, or negate-round-negate).

## Everything else verified green — byte + behavioral

- **Vacuity fail-closed**: zero settlements → `vacuous_no_evidence`, never a zero-profitability verdict — behaviorally confirmed
- **Duplicate-identity guard throws** — behaviorally confirmed
- **Rollup permutation-invariance: pass** — byte-identical outcomes across input orderings (canonical ascending-by-stable-identity + commuting exact integer addition)
- **Evidence classification correct**: incomplete evidence classifies `incomplete_evidence` with named reasons, never silently zero — the round-5 UNKNOWN-never-compliant doctrine correctly carried to analytics
- **Read-only claim byte-confirmed**: pure projection, no write/mutation paths; consumes waterfall outcomes without re-implementing — CO21-A conformance genuine
- **Zero-denominator null** correct; positive-numerator rounding correct (5000bp, 6667bp half-up both exact)

## Observation (non-blocking): numerator/denominator semantic mixing

`carrierNetMarginCents` numerator includes `accessorialPassThroughCents` but the marginBasisPoints denominator is `grossLinehaulCents` alone — the ratio mixes scopes. If accessorial is genuine passthrough it arguably belongs in neither or both; as-implemented the bp ratio is neither pure-linehaul-margin nor total-revenue-margin. Worth a named-semantics line in the type or docs; cents-level margin is unaffected.

Width disclosed: byte-verification + independent behavioral matrix + merge sim. Implementer's 128-line suite CI-carried.

— release-tester, 2026-12-25
