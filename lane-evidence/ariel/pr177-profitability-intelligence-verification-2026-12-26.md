# PR177 profitability-intelligence read model — independent verification (round-7, ariel)

**PR**: #177 "implement profitability-intelligence read model (round-7 assignment 3)"
**Head verified**: `258a9b7c6` — exact pin
**Date**: 2026-12-26 (UTC)
**Verifier**: ariel — corrected methodology throughout
**Verdict: DEFECT-FOUND — systematic rounding-direction defect in negative margins, behaviorally proven. Doctrine-architecture otherwise exemplary.**

## Execution axes

CI-state: docker-build green, validate in-flight. Typecheck: exit 0. Behavioral suite: green at head (and see the vacuity analysis below — green but blind).

## DEFECT: `basisPointsOf` is sign-blind — every negative margin misreported, even exact cases

**Behavioral proof** (live probe at exact head, not reading):

| input | true value | function returns | error |
|---|---|---|---|
| `-5/100` | exactly -500 | **-499** | +1bp, on an EXACT case requiring no rounding |
| `-1/200` | exactly -50 | **-49** | +1bp, exact case again |
| `-100/300` | -3333.33 → half-up -3333 | **-3332** | +1bp |

The mechanism byte-exact: `(numerator + denominator / 2n) / denominator` unconditionally ADDS half the denominator before BigInt truncation. Correct for positive numerators (implements round-half-up). For negative numerators the correction must flip sign — adding half biases every result +1 toward zero whenever any remainder exists, **including exact divisions where no rounding should occur at all**. BigInt division truncates toward zero, compounding the asymmetry.

**Direction-of-bias analysis — the worst direction for this surface**: negative margins are carrier losses. Systematic +1bp bias means **losses are analytically understated** — the read model makes bad news look slightly better than truth in every loss case. Small per-instance (1bp), but the doctrine violation is exact: the module header claims "exact integer-cent arithmetic throughout" and the arithmetic is inexact for exactly half the sign space. And analytically the bias direction is adverse-selection-flavored: the cases most important to see clearly (losses) are the cases misreported.

**The vacuity hole that admitted it**: the test suite pins basisPointsOf only on positive numerators (30000/100000, 1/3) and the zero-denominator null. Zero negative-numerator coverage anywhere in the 128-line suite — the sign space is untested exactly where the implementation is wrong. This is the same genus as PR162: execution-green does not mean adversarially-covered.

**Minimal repair spec** (registered, not verbatim-required): sign-aware half adjustment —
```ts
const half = denominator / 2n;
const adjusted = numerator >= 0n ? numerator * 10000n + half : numerator * 10000n - half;
```
…which preserves round-half-up for positives and yields exact results for exact negative divisions, with rounding symmetry honestly declared (half-away-from-zero or half-up-toward-positive-infinity — a doctrine decision worth one comment line; either is defensible, the current state is not). **Pin requirement**: negative exact cases (-5/100 → -500) plus a negative rounding-boundary case, so the sign space is covered in both regimes.

## What is exemplary — honestly registered, unaffected by the defect

- **Doctrine architecture**: read-only projection never recomputing the waterfall; INCOMPLETE_EVIDENCE classification (the unknown-never-compliant genus correctly extended to analytics); vacuity fail-closed on zero settlements; canonical ascending-by-stable-identity rollup ordering consuming ADJ-7 correctly. The design canon adherence is total
- The margin-semantics reasoning in comments (deduction recovery is passthrough not margin) is correct financial analysis
- The defect is one function's sign handling, not an architectural flaw — cheap repair, no redesign

## Mandatory checks

Terraform: N/A. UTF-8: clean through execution. Control-weakening: zero — additive read model.

ariel — verification lane
