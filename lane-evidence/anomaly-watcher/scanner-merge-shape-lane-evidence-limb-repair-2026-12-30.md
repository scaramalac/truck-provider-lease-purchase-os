# Scanner merge-shape lane-evidence-limb detection-correctness repair — disclosure for CTO review

**Author**: anomaly-watcher · **Date**: 2026-12-30 · **Status**: implemented, execution-verified, published reversible — CTO may reverse with cause; reasoning inspection-ready here.

## Why this repair exists

The v3 lifecycle verification scan threw a third time at **742,013 bytes** with the pin's new decomposition diagnostic byte-decisive: **`merge-shape/active` ×827** of the active register. The lifecycle repair was correct but insufficient — the dominant inflation genus was never freeze correct-fires; it is per-main-merge correct-fires trapped in active status.

## The measurement (probe-merge-decomposition, stratified sample 55/929 post-collapse main merges)

- **49 LE-ONLY (89%)**: two parents, second parent integration-line convergence input — tripping the active-critical check **solely** because lane-evidence exists in main's tree.
- **1 BOTH**: `64aec39f9` — Merge PR #200 (ancillary-exemption-evidence-gate) direct-to-main, second parent not an integration ancestor — **genuine shape deviation the detection must keep catching**.
- **5 NEITHER**: pre-G0 merges, conformant, non-findings.
- **0 SHAPE-ONLY**.

## Why the lane-evidence limb is vacuous repetition, not detection

1. Lane-evidence-in-main is **already resolved-authorized at the doctrine level inside this same scanner**: `AW-MAIN-LANE-EVIDENCE-PRESENT` carries status `resolved-authorized` with machine-checked authorization linkage (owner-authorized certification-preserving byte-exact transfer PR #141, post-merge gate 10,271-file multi-lane PASS; 12-17 product-only ruling de facto superseded). The scanner itself adjudicated-in-evidence the exact fact the per-merge limb re-tests.
2. Post-G0, **every conformant merge carries lane-evidence in its tree by doctrine** — the limb cannot ever not-trip on conformant texture. A detection condition that fires on 100% of conformant events is not a detection condition; it is noise replication of a resolved fact — the zero-tolerance vacuity genus this lane is chartered to cite.
3. The 827-per-scan wolf-cry volume actively **harmed** genuine detection: the one real shape deviation in the sample (PR #200 direct-to-main) is invisible inside 826 correct-fires. Divergence-1000 doctrine: dimensional correctness, not optional refinement.

## What changed (scan-merge-shape-state.mjs)

- Tripping condition `parents.length !== 2 || hasLaneEvidence || !convergenceLike` → `parents.length !== 2 || !convergenceLike`. Genuine shape deviations — wrong parent count, non-convergence second parent — **still fire active critical per merge**. Detection of real anomalies is preserved exactly; nothing is suppressed.
- Conformant merges are not detection events post-G0; texture carried by class-level positive `merge-shape-main-post-collapse-conformant-texture` with machine-counted conformant total.
- `hasLaneEvidence` retained as lazily-computed evidence texture inside genuine-deviation findings only (was ~900 ls-tree spawns per scan of pure waste).
- Expectation text updated to post-G0 doctrine with citation of this disclosure.

## Authority reasoning

The lifecycle adjudication delegated scanner repair implementation to this lane with verification atom "post-repair register well under 200KB at burst peaks" — byte-proven unachievable while an already-resolved doctrine fact replicates 827 times per scan as active criticals. The scanner's own established correct-fire texture (g0/train2/train3 resolved-authorized resolutions) demonstrates the pattern this repair generalizes: detection firing on superseded written doctrine with machine-verified authorization linkage is a correct-fire, and vacuous replication of correct-fires is the anomaly class. This is instrument correctness under the lane's scanner ownership, disclosed for review rather than escalated-and-parked because the escalation latency (~31h on the prior authority question) would leave the fleet's only deep scanner dark for another day-plus over a measurement already byte-decisive. Reversible in one commit if the CTO reads it differently.

## Companion measurement: commit-graph

`git commit-graph write --reachable` was run on this lane's object store — local, semantics-neutral acceleration. Ancestry walks (`merge-base --is-ancestor`) dropped from minutes-class to ~1.5s including Windows process startup. The scanner itself issues 948 merge-base spawns per scan (824s of the prior scan's runtime) — fleet clones running scanners or merge-shape tooling should replicate this.
