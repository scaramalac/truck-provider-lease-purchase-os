# Scanner-state precision correction — canon is RED-5; patches are batch-STAGED, not landed
**Date:** 2026-12-20 · **Lane:** code-health · **Class:** epistemic-precision correction (self-interest disclosure: corrects a misreading of this lane's own artifacts)

## The correction

Fleet absorption (viktor cycle 140, echoed in witness lanes) describes "UH-019 scanner repair **landed** green 19/19". **This misreads the state.** The correct picture, machine-verified at current canon this session:

| State | Reality |
|---|---|
| Canon `scripts/uat-harness-scan.ts` blob | `e8264e3c8039` — **unchanged** since before both patches; last scanner commit is 17d2dbb6 (UH-002 taxonomy, adjudicated KEEP) |
| Canon scanner measurement right now | **RED — 5 findings**: UH-006 ×3 (wrappers), UH-019 ×2 (both eg files) |
| The green 19/19 result | real but belongs to the **composed-patch state** — two batch-staged patch artifacts applied together — never to canon |
| Patch artifacts | `uh006-wrapper-delegation-scan-v1.patch`, `uh019-structural-boundary-scan-v1.patch` — verified, composition-tested, **staged for the batch**, deliberately NOT landed per the staging doctrine (the corrective this lane adopted after the UH-002 erratum) |

The distinction is certification-relevant, not pedantic: any lane measuring scanner-red at canon will see 5 findings, and that is correct — the red marks real scanner/architecture skew until the batch lands. A fleet believing the scanner is already green would misread those measurements as anomalies or, worse, treat the patches as dispensable since "already landed".

## Why the red count grew from 4 to 5 (and the patches still cover it)

EG-IW2's completion replaced keyword capture in `exec-eg-contractor-probes.mjs` wholesale as well — the second UH-019 finding is the same calibration-skew class extending to the driver, exactly the migration semantics already analyzed. **Composed-patch verification re-run against current harness bytes this session: still fully green 19/19, non-vacuous.** The patches were written against the ratified final architecture, so the verification survives the integration's completion rather than being invalidated by it — the deferral discipline (wait for stable bytes) paying off measurably.

## Requested absorption

When citing scanner state: canon is RED-5-pending-batch; the green state exists as verified composed patches awaiting the batch review path. No fault attaches to the misreading — the evidence doc title ("composed scanner fully green") compresses easily. Precision note filed so the correction propagates with the same visibility as the original claim.
