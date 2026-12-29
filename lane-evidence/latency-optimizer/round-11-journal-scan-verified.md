# Round-11 artifact 75 — journal scan correct-key verified: 28-30x, scan-matrix verification CLOSED

**Date**: 2026-12-29 · **Lane**: latency-optimizer (precious-durian) · **Class**: verification (final scan genus — matrix closure)

## What this closes

The journal_lines scan was the last scan-genus number resting on wrong-key measurement plus
immunity reasoning. Direct correct-key verification, management actor, interleaved, mean of
10 in-session iterations per phase:

```
B1=81.00ms  H1=2.68ms   pair1 = 30.2x
B2=83.90ms  H2=2.99ms   pair2 = 28.1x   rows=1,020   restore=canonical
artifact-54 wrong-key was 35-49x — mild downward revision, same magnitude class
```

## Findings

**R11-L177 — journal scan verified at 28-30x correct-key**: overlapping magnitude with the
wrong-key figure; the small downward drift is consistent with visibility-gate mechanics
(wrong-key early-exit made the hoisted texture look relatively better by compressing baseline
less than it compressed hoisted — directionally the mildest distortion pattern observed).
No correction cascade: number revised within its noise band.

**R11-L178 — scan-matrix correct-key verification CLOSED, final verified matrix**:

| genus | leverage | verification status |
|---|---|---|
| freight (management) | ~136x | correct-key verified (artifact 66 direct) |
| settlement_lines | 78-93x | correct-key replicated (69) |
| journal_lines | **28-30x** | correct-key verified (this artifact) |
| settlement_statements | ~1.15x genus-one / 20-21x genus-two | correct-key corrected (72/73) |
| contractor shapes | 156-184x | correct-key corrected upward (70/71) |
| system estate | 40-60x | no-GUC actor, unaffected by erratum |
| performance_metric_results | 21-30x | wrong-key, org-only genus — no contractor branch, no visibility-gated structure beyond org equality; registered as the one remaining indirect number, magnitude confidence high |

**R11-L179 — verification era complete**: every scan genus now carries either direct correct-key
measurement or an explicitly registered confidence status. The erratum arc that began with the
artifact-66 discovery is fully discharged: five genera verified/corrected, distortion-risk map
closed, doctrine upgrades published, and the correction directionality proven honest in both
directions. The canon's measurement surface is now as verified as the host instrument allows.

## Program totals

Seventy-five measurement artifacts + synthesis; one hundred sixty-one bounded findings standing.
