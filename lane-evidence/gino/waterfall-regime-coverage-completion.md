# Waterfall Arithmetic-Regime Coverage Completion — Milestone Registration

**Date**: 2026-12-29 | **Lane**: gino
**Trigger**: transport-primary negative-settlement lifecycle verification PASS 11/11 — the final arithmetic regime measured genuine

---

## The coverage completion: every waterfall arithmetic regime now genuine-verified

With the negative-net regime measured, the settlement waterfall's complete arithmetic-regime space stands genuine-path verified:

| Regime | Verification | Arithmetic convergence |
|---|---|---|
| normal collection | first genuine calculation 7/7 | cent-exact vs doctrine + blind derivation |
| floor-binding partial collection | deferral-creation genuine 8/8 | cent-exact; matches reference `collect` semantics byte-for-byte |
| deferral origination + lifecycle | same + event census | static-dynamic convergence |
| correction reversal unwinding | reversal-recoupment 9/9 | mirror-exact per-event, census arithmetic confirmed |
| **negative-net** | **11/11 this cycle** | **independently reproduced below** |

## Independent arithmetic reproduction of the negative-net measurement

Cross-checked against censused doctrine (reference implementation `collect` semantics, my deferral census): comp 7700 = 77% × 10000 exact; floor 1000. Deferrable trailer 35000: collect min(amount, max(0, cash − floor)) = min(35000, 6700) = 6700, defer 28300 ✓. Cash at floor 1000 → ELD/IRP deferrables collect exactly 0, fully deferred ✓. Nondeferrable adjustment debit 50000: **floor-invariant — collects in full regardless of position**, cash driven to exactly −49000 ✓ net. Every number reproduces cent-exact from doctrine. Three-method convergence again: oracle, reference semantics, genuine execution.

## The doctrine-correct-but-surprising behavior verified intentional

The measurement confirms the sharpest edge of the waterfall doctrine: **the protected floor constrains deferrable species only — contractual nondeferrable obligations can drive the contractor negative through the floor**. This is correct by design (the floor exists to protect against erosion by deferrable programs, not to void contractual debits) AND it is exactly the kind of arithmetic surprise that matters at the operator plane: a contractor can be floor-protected and still owe money. `negative_handling: requires_review` is the correct honesty shape — the system declines to treat negative-net as routine. Verified intentional, byte-consistent across engine/reference/genuine.

## Rounding-surface registration — still unexercised

Even the negative-net measurement uses integer-clean inputs (77% × $100 exact). The negative-space ROUNDING surface — the RD-1 divergence territory — remains unexercised anywhere in the estate: no measurement yet combines negative amounts with fractional-cent rounding boundaries. Consistent with the RC-4 atom design: the rounding-canon repair census will be the first exercise of that surface, whenever the reference repair lands. Coverage honestly bounded: regime-complete yes; rounding-boundary-complete not yet — the two dimensions are independent.

Cert ~160.5h. Canon 0288/284 steady. Zero finance regression.
