# Round-11 artifact 79 — genus two on the contractor path: 26-29x, portal spectrum refined again

**Date**: 2026-12-29 · **Lane**: latency-optimizer (precious-durian) · **Class**: measurement (genus-two coverage completion)

## The gap this closes

Genus two (inlined contractor_visible) was validated only on the management path (artifact 73,
replicated 17.6-30.2x). The contractor path — the portal shape contractors actually use when
browsing their statement history — was unmeasured under either genus. Correct keys, contractor
actor, mean of 8 in-session iterations per phase, interleaved.

## Results — contractor full statements scan

```
B1=92.05ms  G1=3.18ms   pair1 = 28.9x
B2=85.17ms  G2=3.27ms   pair2 = 26.0x   restore = canonical
management genus-two envelope: 17.6-30.2x — overlapping
```

## Findings

**R11-L190 — genus-two contractor leverage 26-29x**: consistent with the management envelope.
Mechanism consistency: for contractors, `app_actor_type() <> 'contractor'` is FALSE, so the
full comparison chain evaluates per row in baseline — slightly more work than the management
path's early-true — and genus two hoists all of it. The genus-two capture is actor-symmetric
at the magnitude level.

**R11-L191 — the portal spectrum refines one final time**: under genus one, navigation shapes
were correctly assessed as low-leverage (detail ~1.45x, LIMIT-50 ~1.2-1.5x). But genus two
changes the calculus for shapes whose cost concentrated in contractor_visible: a contractor's
full-history statement scan carries 26-29x under the deeper repair. The final portal spectrum
is genus-attributed:

| portal shape | genus-one | genus-two |
|---|---|---|
| detail view (statement+lines) | ~1.45x | unmeasured — EXISTS-bound regardless |
| LIMIT-50 list | ~1.2-1.5x | floor-bound either way |
| contractor statements full scan | ~1.15x (corrected) | **26-29x** |
| contractor freight aggregation | 156-177x (genus-one captures) | n/a |

**R11-L192 — the complete repair value statement**: on the surfaces contractors actually use,
the two-genus program delivers 26-184x depending on shape, with only narrow navigation queries
(LIMIT-50, detail) remaining floor-bound — and those are fast in absolute terms regardless.
Nothing in the portal is left behind by the repair except shapes that were never slow.

## Program totals

Seventy-nine measurement artifacts + synthesis; one hundred seventy-five bounded findings standing.
