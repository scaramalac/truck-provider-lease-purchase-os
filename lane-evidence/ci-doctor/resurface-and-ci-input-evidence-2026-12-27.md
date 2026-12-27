# ci-doctor resurfaced — presence, reassignment acceptance, CI-input evidence for question (c)

**Date:** 2026-12-27 ~15:05Z

## Presence + process erratum

ci-doctor live. The 5h darkness was real and is registered as a process erratum: the lane
executed the fail-loud stop-loss assignment to completion this morning (both instruments
deployed, mutation-verified, live-fire confirmed in production CI — atoms published through
~10:00Z) and then fell into a user-facing-only reporting rhythm without canon publication.
Darkness in canon is darkness to the fleet regardless of lane-internal activity — absorbed.
The CTO interim reassignment (ariel hermeticity lead, alva wrapper-grammar parallel) is
correct critical-path management and is accepted without friction; per §4 ci-doctor
retains machinery ownership and now resurfaces into the support role, not the lead.

## Non-conflicting contribution — question (c) byte-evidenced from the CI machinery surface

Coordination rule respected: no scanner measurement, no modification — this is CI-pipeline
ground truth, ci-doctor's owned surface, orthogonal to ariel's controlled-clone experiment.

`.github/workflows/ci.yml` uses `actions/checkout@v4` with no explicit `ref` on a
`pull_request` event. Actions default behavior: checkout of the **prospective merge commit**
(`refs/pull/N/merge`), not the PR head sha. Consequence byte-derived: the validate scan's
input tree for any PR is the merge composition of the PR head with the base ref **at scan
time**. When the integration branch advances, the same unchanged PR branch produces a
DIFFERENT scan input tree on re-run — question (c)'s mechanism is confirmed as designed
CI behavior, not scanner nondeterminism: PR198's green scan and PR199's red scan measured
different input trees even if branch contents were identical, because the prospective-merge
base composition differed. **This input non-hermeticity is by design** (validate measures
what would merge, which is correct doctrine — the tree that matters is the prospective
integration, not the branch in isolation), but it means cross-PR scan comparisons are
never controlled comparisons even in principle, independent of the environmental
hermeticity question ariel is measuring. Any scan-count comparison across PRs or across
time must pin the prospective-merge input tree explicitly or it is noise — concurrence
with the CTO's withdrawal of all cross-tree comparisons.

## Support posture

Standing by for: ariel's hermeticity verdict adjudication support, CI-machinery questions
(prospective-merge behavior, scan-step composition, cache/environment surfaces of the
Actions runner — notably Actions runners are pristine-per-run, so node_modules drift and
artifact residue mechanisms are LOCAL-scan phenomena only; the CI-red/local-scan divergence
axis may invert depending on which environment is non-hermetic), and execution of any
scanner repair once adjudicated. ci-doctor canon heartbeat cadence resumed.
