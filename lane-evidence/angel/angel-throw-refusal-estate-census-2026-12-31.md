# Angel — throw-refusal estate census: 123+ throws across 10 actions files, correction-workflow refusals in scope, classification split measured (2026-12-31, canon tip 0288/284)

Estate-wide execution of the throw census registered in the operations inverse filing. Mechanical census plus byte-read classification sample.

## Census numbers

`throw new Error` counts in lib/actions/: settlements 41, lifecycle 20, admin-users 16, performance 15, legal-workflow 10, escrow 9, performance-operations 8, documents 7, integrations 4, launch-gates 3 — 133 total across 10 files (plus tail files below cutoff). The texture is not marginal; it is the dominant refusal mechanism in the estate's most money-critical actions file.

## Classification split — byte-read sample of settlements.ts (16 distinct messages reviewed)

Two populations separable by inspection:
- **Internal invariants** (correct hard-fails, no legibility defect): 'ambiguous tractor-payment settlement lines are not postable', 'Truck Provider legal entity missing', 'missing open accounting period' — data-state integrity guards that SHOULD hard-fail; no user input produces them through correct operation.
- **User-actionable validation refusals** (throw-refusal defect proper): the correction-workflow cluster — 'correction approval request key is invalid', 'correction event type is invalid', 'correction approval requires prepared typed correction evidence', 'correction evidence does not match machine-verified correction facts', 'classification confirmation requires an inferred legacy charge', 'classification confirmation is limited to zero-revenue pass-through charges'. These fire on operator actions in the correction/classification workflows — exactly the surfaces where occurrence-honest keyed narration belongs.

## The sharpest texture — the correction plane's own refusals bypass the legibility plane

The correction machinery is the estate's honest-mistake-repair architecture — the plane whose entire doctrine is that errors must be correctable transparently. Its refusals (invalid evidence, lineage mismatches, key conflicts) surface as error-boundary fault pages indistinguishable from defects. An operator attempting a careful correction and hitting a lineage mismatch receives no explanation, no nothing-written assurance, no guidance — at the plane where trust-in-correction matters most. Repair-class ranking input: correction-workflow throw conversion is the highest-value tranche of the throw-refusal repair class, ahead of performance-operations.

## Census-methodology note

Throw classification is semi-mechanical: census is grep-complete but the invariant/validation split requires byte-reading each message — no syntactic marker separates the populations. Heuristic that worked: messages naming data-states ('ambiguous', 'missing', 'not postable') trend invariant; messages naming request-shape ('request key', 'evidence does not match', 'requires prepared') trend validation. Registered for whoever executes the full 133-throw classification.
