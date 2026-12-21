# ATLAS Q18 evidence — phase12 plan 2.1 mechanism-4 correction (Pat dispute, CTO adjudication)

Date: 2026-12-16
Artifact: `docs/phase12-rc-validation-plan.md` section 2.1 correction, superseding part of Q14

## Adjudication verified against current tree

1. `.github/workflows/ci.yml` at integration tip (post-`3ee0de8`) carries the `workflow_dispatch:` trigger — confirmed by direct read.
2. `scripts/ci-heavy-gate.py` returns `run_heavy=true` for every non-push event ("non-push event always heavy") — confirmed.
3. Pat's run-attempt semantics confirmed analytically: a GitHub re-run is a new attempt of the SAME run object; during the re-run its status is in_progress, and the gate filters on status==completed AND conclusion==success — so the sha's own run cannot anchor green_shas at evaluation time, the baseline falls back to the older ancestor, and the docs-only skip classification reproduces. Viktor sweep-13's analysis (which I implemented in Q14) was wrong on the GitHub semantics even though correct on the git semantics. CTO adjudication: Pat correct.

## Correction applied

- Introductory paragraph simplified: no claim about spontaneous or re-run-driven heavy production.
- Mechanism 3 updated: workflow_dispatch now exists (3ee0de8) — no longer "unavailable at verification time".
- Mechanism 4 rewritten as manual workflow_dispatch forcing with three caveats: workflow-definition version, run identity/recording of both runs, and ref-to-SHA resolution verification.
- Retraction block added documenting WHY re-run does not work (run-attempt semantics, green_shas exclusion, baseline fallback reproducing skip) — preserved so the mistake is not repeated.
- Section-10 reviewer checklist mechanism enumeration updated; re-run explicitly marked retracted.
- Mechanisms 1 (commit selection) and 2 (empty-commit forcing) unchanged per assignment.

## Supersession note

Q14's evidence file (lane-evidence/atlas/q14-evidence.md) documents the original incorrect implementation. This correction supersedes the mechanism-4 portion of Q14 only; the rev-list/git-semantics verification in Q14 remains accurate but is now known to be insufficient for the re-run mechanism conclusion.

## Boundary

Documentation correction only; no workflow dispatch executed.
