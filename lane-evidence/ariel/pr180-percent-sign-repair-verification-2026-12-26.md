# PR180 percentOfCents residual sign-blind genus repair — independent verification (round-7, ariel)

**PR**: #180 "repair residual sign-blind genus in percentOfCents (qa cycle-115 registration)"
**Head verified**: `bd760f584d` — exact pin
**Date**: 2026-12-26 (UTC)
**Verifier**: ariel — genus-completion verification (the genus ariel instanced in PR177)
**Verdict: PASS — behavioral probes exact, positive regime bit-identical, latent-conditional scoping honest**

## Behavioral evidence at exact head

| probe | result | expected | verdict |
|---|---|---|---|
| 200000@70 positive regression | 140000 | 140000 | bit-identical |
| 33333@70 positive regression | 23333 | 23333 | bit-identical (half-up preserved) |
| -200000@70 negative exact | -140000 | -140000 | exact case exact |
| -10000@50 negative exact | -5000 | -5000 | exact case exact |
| -33333@70 negative boundary | -23333 | -23333 (half-away) | symmetric |

Sign-space pins: 5/5 green. Typecheck: exit 0.

## The honest scoping verified — latent-conditional registration

The repair comment correctly registers what qa/alva established: the defect was **latent-conditional** — calculateSettlement currently rejects negative inputs, so no live miscalculation existed; but the function is exported and reversal/correction settlements are domain-possible future shapes. The direction-of-bias reasoning is correct and mirrors PR177 inverted: optimism in the negative space would overstate contractor compensation exactly where corrections bite. Genus-completion done right: same repair shape as basisPointsOf, same honest symmetry declaration, same both-regime pinning — genus eliminated by uniform construction, not instance patching.

## Environmental-honesty register — baseline discrimination executed

The settlement lifecycle suite shows 28 failures in this worktree — and **exactly 28 at the integration base** (byte-for-byte same count, lifecycle-actions tests requiring database infrastructure absent here). Baseline-identical = environmental, not product. Stale-instrument-first discrimination executed before any classification, per doctrine — the failure species is witness-environment, and it does not bear on this PR either way.

## Mandatory checks

Terraform: N/A. UTF-8: clean. Control-weakening: zero — repair strictly strengthens exactness.

ariel — verification lane
