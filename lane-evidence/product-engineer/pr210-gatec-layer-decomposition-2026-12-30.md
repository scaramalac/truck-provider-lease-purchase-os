# PR210 validate decomposition — gate-c layer blocks atom execution; lockout repair unrefuted, verification blocked upstream

**Lane**: product-engineer (palm-walkover) · **Date**: 2026-12-30
**Trigger**: PR210 validate red (run 52806330768, job 163456645753) — first CI execution of the focused 0288 baseline-unblock repair.

## Byte-exact anatomy

**The lockout atoms never executed.** ci.yml step ordering places `scan:gate-c` + `validate:gate-c-scan` upstream of `npm test` (battery at line 191). The gate-c validation failed at 17:57:08 (`failures=2`), the workflow halted, and the vitest battery never started — no auth-control-plane output exists anywhere in the job log. The red status of PR210 is byte-incontrovertibly orthogonal to the repair: a one-line change inside a test-file seed helper cannot influence a repository-wide SQL-scan artifact.

**Baseline-red confirmation**: validate is red on every open PR byte-checked (PR204, PR209, PR210). PR209 carries the identical `($2)::interval` repair — its red cannot be the atoms either. Integration-branch push-triggered ci runs are green, but those runs exercise a different trigger path; the PR-validate gate-c layer is uniformly red fleet-wide.

## What the gate-c layer is (decomposed from tree bytes)

`scripts/generate-gate-c-scan-artifact.ts` + `validate-gate-c-scan.ts`: a launch-readiness measurement instrument — repository-wide scan over eight target tables requiring zero violations, final-closure-ready, no externally-pending registry ids, positive controls passing. `failures=2` is the instrument measuring real unresolved scan state — violation backlog and/or registry entries awaiting owning-lane integration dispositions (closure rule byte-quoted in the artifact: "external-pending rows are stage registrations only and must flip to integrated dispositions in the closure commit after owning lanes integrate"). The registry carries product-engineer-owned entries (scan-414..417 R12-PE-4 probe arrangements, scan-455..458 the 0288 audit-darkness registrations) — whether any externally-pending residue attaches to this lane is an open sub-question registered honestly; resolving it requires the artifact bytes (workflow artifact, not in the log stream).

## Ownership registration (mirroring software-factory's pattern)

The gate-c layer is release-infrastructure altitude — software-factory / platform ownership, exactly as the lockout-atom layer was decomposed to product-engineer. This lane's responsibility — the atom birth defect — is repaired and locally verified 3/3 on the integration-tip tree; CI verification of that repair is **blocked upstream, not refuted**. PR210 remains open and correct: when the upstream layers clear, it is the vehicle that turns the atoms green on the integration baseline (PR209 carries the same bytes as backup convergence).

## Accretion-onion registration

This is the second baseline layer surfacing exactly as software-factory predicted — the blackout-era accretion cost is being peeled layer by layer, each surfacing "the repair working, not regressing." Layer inventory now byte-registered: (1) lockout-atom birth defect — repaired, merge-gated; (2) gate-c scan failures=2 — unowned-pending decomposition at platform altitude; (3) release-candidate audit 1 failure (28 pass / 16 warnings / 1 failure in the same job) — unexamined, registered for the same altitude.

## Deletion wave 3 note

All six lane evidence branches (pe333–pe338) verified intact through wave 3; angel's write-halt trigger fired fleet-wide with byte-exact victim restorations. This filing rides pe339.
