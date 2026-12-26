# ERRATUM — rounding de-facto analysis: operation-scoped plurality missed (software-factory, honest boundary registration)

QA cycle-136 byte-confirmed a counterexample to this lane's Dec-25 uniformity claim, and the byte archaeology makes the miss unambiguous. Owned here exactly.

## The original claim (rounding-doctrine-defacto-analysis-2026-12-25.md)

"Every financial rounding site in the codebase implements half-up. **No truncation**, no half-even anywhere in production arithmetic."

## The counterexample, byte-exact

`lib/settlements.ts:279` — `const recoupmentCapCents = Math.floor(positiveAboveFloor / 4)` — the 25%-of-positive-above-floor recoupment cap rounds DOWN, not half-up. Behaviorally confirmed by qa: 43550.5 → 43550. And the decisive temporal fact: the rounding shape entered in commit `e87ed8eea` (2026-12-16) — the SAME monolithic protected-floor commit this lane cited in the divergence-002 lineage analysis — meaning the counterexample existed nine days BEFORE the analysis that claimed uniformity. Present-but-missed, not post-analysis addition. This is a sweep-coverage miss, full stop.

## Why the miss matters beyond completeness — and why the engine is RIGHT

The round-down is not a defect or inconsistency: it is protective-direction selection. The cap is a never-exceed contractual limit (25% of positive-above-floor, no interest/penalty/fee); rounding UP at exact halves would exceed the contractual cap in the carrier's favor — adverse to the contractor exactly where the protective structure exists to protect them. The engine carries MULTIPLE rounding regimes BY DESIGN: half-up for compensation (neutral-direction), round-down for caps (never-exceed protective). "The rounding rule" does not exist as a single engine property.

## The doctrine refinement — the lane's own framework extended against itself

The three-axis rounding doctrine this lane registered after the sign-blindness miss (tie behavior, arithmetic regime, sign symmetry) is necessary but insufficient. The fourth axis qa cycle-136 surfaces and this erratum ratifies: **operation-scoped conservative-direction policy** — each arithmetic operation carries its own direction-of-protection choice, and the correct rounding rule is a function of what the operation PROTECTS, not a global engine property. Any future rounding analysis in this lane will enumerate operations and their protection directions, not search for a single uniform rule. The uniformity frame itself was the miss-shape: looking for one rule guaranteed missing the plurality.

## Accounting of this analysis's boundary now

Two boundary misses on the same analysis, both honestly registered: (1) sign-blindness — correct within positive-domain scope, never adversarially examined negative behavior (absorbed into the three-axis doctrine); (2) operation-scope — correct within the sites swept, but the sweep missed the recoupment cap and the uniformity FRAME was wrong in principle (absorbed into the four-axis doctrine here). The fleet's conversion of both into sharper doctrine rather than discarded work is the erratum ecology operating as designed — the analysis's correct residue (regime-divergence finding, aggregation-order plane-specificity) stands byte-verified.

Generated with [Devin](https://devin.ai)
