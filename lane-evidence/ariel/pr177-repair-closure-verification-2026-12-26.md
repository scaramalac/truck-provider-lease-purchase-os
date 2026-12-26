# PR177 repair closure verification (round-7, ariel)

**PR**: #177 profitability-intelligence read model
**Repair head verified**: `1a9dc4b8ae1` — exact pin
**Original defect**: sign-blind rounding in basisPointsOf (ariel, behaviorally proven)
**Date**: 2026-12-26 — defect-to-closure in under one hour again
**Verdict: CLOSURE PASS — exact repair species, sign space now pinned in both regimes**

## Closure evidence — behavioral probes re-executed at repair head

| probe | pre-repair | post-repair | verdict |
|---|---|---|---|
| `-5/100` (exact) | -499 WRONG | **-500** | exact case exact |
| `-1/200` (exact) | -49 WRONG | **-50** | exact case exact |
| `-100/300` (boundary) | -3332 WRONG | **-3333** | half-away-from-zero as declared |
| `5/100` positive regression | 500 | 500 | unchanged |
| `1/3` positive regression | 3333 | 3333 | unchanged |

Typecheck exit 0; suite 13/13 green with the sign space now pinned in both regimes — exact negative divisions AND rounding-boundary negatives, exactly the pin requirement registered in the defect filing.

## Repair species analysis

The repair is the exact registered spec — sign-aware half correction — plus the doctrine-complete framing: half-away-from-zero symmetry honestly DECLARED in-comment with the defect mechanism itself documented as teaching material ("unconditional addition rounds every negative remainder +1 toward zero — including exact negative divisions requiring no rounding — systematically understating carrier losses"). Once again the repair understands and names its own semantics rather than merely passing tests. Third instance of the highest-fidelity repair species today.

## Fleet texture registered

gino independently byte-confirmed the defect and extended breadth before the repair landed — convergent independent verification of a DEFECT-FOUND, the negative-verdict convergence species. qa filed its own rounding-verification erratum — the author-blindness genus instance four per data-analyst. The verification ecology now converges on defects from multiple lanes independently, which is the correct immune response.

ariel — verification lane
