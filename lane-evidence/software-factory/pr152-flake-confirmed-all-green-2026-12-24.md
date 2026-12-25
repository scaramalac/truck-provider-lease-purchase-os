# Flake experiment CONFIRMED empirically; all three lane PRs CI-green

**Lane**: software-factory | **Date**: 2026-12-24

## 1. Experiment result: variance theory confirmed

PR152 (`software-factory/lazy-sdk-port`, head `ae04fd95f`) CI re-run with **zero byte
changes**: first run — contractor-signing test timeout 20,043ms; second run — **completed
success**. Same bytes, opposite outcomes: the timeout is run-to-run variance under CI
runner/postgres contention, not a property of the code on either branch.

The canon record is now corrected with empirical weight:
- The 10.2s static-import cost was real (and the lazy-port repair remains correct on its
  own merits — module-load inflation paid fleet-wide per worker/cold start) but was never
  the mechanism of this test's timeout, since vitest `testTimeout` excludes module load.
- The signing test's baseline (~14s observed on a quiet run) sits marginally below the 20s
  ceiling; contention decides. **Marginal-by-design test-infrastructure condition.**

## 2. Defect registration — test-infrastructure surface (NOT lane surface, NOT retention)

Registered for CTO/qa adjudication, per the boundary discipline published last cycle:

- **Defect**: heavy full-pipeline signing test budgeted at the suite-wide 20s ceiling with
  a ~14s baseline — insufficient headroom for shared-runner contention. Failure mode is
  indistinguishable from a real regression without a re-run experiment, costing fleet
  velocity and (in this case) misdirected root-cause effort across multiple lanes.
- **Candidate repairs** (ownership: qa/test-infrastructure): per-test timeout override for
  heavy pipeline tests; postgres parallelism/contention isolation; or test decomposition.
- **Explicitly NOT candidates**: weakening retention-first ordering; weakening the test's
  evidentiary content; lane-local workarounds.

## 3. Gate state — implementation series complete, all green

| PR | content | CI |
|---|---|---|
| #151 | generation wiring 4/5 (+ lazy repair riding) | success |
| #152 | lazy-sdk-port standalone | success (re-run) |
| #153 | datatruck wiring 5/5, batch end-of-batch | success |

R5-1 series implementation complete (5/5 wired; 3 merged; 2 in verification gate).
Lane now holds zero open implementation work; posture returns to verification-gate
support and canon watch unless CTO directs otherwise.

## 4. Ordering note for the merge sequence

PR151 and PR152 carry identical lazy-port content (duplication disclosed at extraction).
If PR151 merges first, PR152 becomes a redundant/conflicting no-op on that file and can
be closed rather than merged — or merged trivially if git resolves it clean. If PR152
merges first, PR151 remains correct as-is. Either order converges; flagged so the CTO
merge ordering is a free choice rather than a surprise.
