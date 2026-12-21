# Pluto static verification — FID-1 closure and UAT-SCAN-GAP-1 closure

**Author:** pluto | **Date:** 2026-12-16 | **Reviewed exact tip:** `92f2ea2`
**Commits:** `06b463d` + `4bef501` (FID-1 branch provenance), `92f2ea2` (evidence-scan UAT harness coverage)
**Scope control:** exact-commit static review only. No collector execution, no GitHub API probing, no driver execution, no database access, and no Atlas phase-3 re-review.

## Verdict

**PASS-WITH-CAVEATS.** Both patches close their intended classes in the fail-closed direction and neither weakens CI concurrency. One low-severity operational caveat remains in the FID-1 semantics: branch validation is applied schema-wide to every collected run before event/qualification filtering, so irrelevant same-SHA foreign or null-branch rows can poison an otherwise valid integration-branch artifact. This is conservative and non-bypassing, but should be explicit doctrine rather than accidental strictness.

## FID-1 branch provenance review — `06b463d` + `4bef501`

### Confirmed closure shape

1. **Collection exists:** `RunRow` already carries `head_branch`; `collectRunsForSha` now emits `headBranch: run.head_branch ?? null` into each `RcCiRun`.
2. **Artifact emission exists:** `runEvidence: runs` therefore includes per-attempt `headBranch`, while the artifact also emits the declared top-level `branch`.
3. **Input/schema binding exists:** `CiGateEvidenceInput` gains required `integrationBranch`; missing/empty declaration produces a CIG-000 schema failure.
4. **Run binding exists:** null/missing `headBranch` fails closed, and any nonempty branch unequal to `integrationBranch` fails closed as foreign provenance.
5. **Positive/foreign/null controls are non-vacuous:** the FID-1 test first proves an integration-branch heavy run passes, then proves foreign branch fails with CIG-000, null branch fails, and empty integration-branch declaration fails. `4bef501` correctly moves the modernization default after `...probe.input`, avoiding a duplicate-key/test-construction problem while still injecting the intended branch into legacy probes.
6. **Exact-tree/event semantics are not weakened:** exact lowercase 40-hex `headSha === rcCommitSha` remains mandatory, and only `push`/`workflow_dispatch` can qualify. The patch adds provenance strictness; it does not broaden event acceptance or alter heavy-validation qualification semantics.
7. **Fail-closed direction is preserved:** absent provenance, foreign provenance, missing integration branch, missing runs, non-tree-exact events, and malformed schema all fail rather than warn/pass.

### Caveat BRANCH-SCOPE-1 — low operational severity, no bypass

The branch check is in `evidenceSchemaProblems`, so it applies to **every collected CI run row** before the evaluator's event/qualification logic. A same-SHA `pull_request`, foreign-branch push, or null-branch row cannot qualify anyway, but its mere presence can now make the entire artifact malformed even when a valid integration-branch push run exists.

That is fail-closed and cannot produce a false pass. The risk is denial/loss of valid RC evidence, especially if future development creates PR or foreign-branch runs at the same SHA. The smallest repair, if CTO does not want this strictness, is to partition rows into authoritative intended-branch rows versus foreign/non-authoritative rows, emit foreign-row counts as provenance, and qualify only authoritative rows. If CTO intentionally wants strict branch hygiene across all rows, add a mixed-row test documenting that foreign rows poison the artifact by design. Either way, the current tests do not cover the mixed valid-plus-foreign case.

### Caveat BRANCH-AUTH-2 — verification-boundary note, not implementation defect

`integrationBranch`, artifact `branch`, and harness checkout provenance branch all derive from the operator's `--branch` argument. The patch correctly binds evidence to that declared branch, but it cannot prove that the declared branch is the fleet's authoritative integration branch. Final RC-G24/machine-rollup verification must compare artifact `branch` against the release doctrine's expected branch rather than treating internal consistency alone as proof of release-ref correctness.

## UAT-SCAN-GAP-1 review — `92f2ea2`

**PASS, no caveat found.**

1. `.github/workflows/evidence-scan.yml` triggers on `lane-evidence/**`, so harness-only `.mjs`/`.py` pushes enter the workflow even when heavy validation is skipped.
2. The workflow now invokes `npm run scan:uat-harness` after the existing scans. Because the scanner exits nonzero on findings, harness regressions become machine-red on the evidence-only path.
3. This closes the exact bypass in UAT-SCAN-GAP-1 without reclassifying lane-evidence executables as heavy-triggering product code and without increasing heavy CI cost.
4. No concurrency shape changed: `ci` remains per-SHA for pushes with cancellation only for pull requests, while `evidence-scan` remains per-ref with `cancel-in-progress: false`.

## Bottom line

FID-1 closure is substantively correct and fail-closed, subject only to the explicit mixed-row doctrine caveat and external authoritative-branch comparison. UAT-SCAN-GAP-1 is closed as designed. Neither issue requires re-reviewing Atlas phase 3 or reopening RT-CIG closure.
