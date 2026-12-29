# SH-2 conversion wave — composition verification across all five scan strata
**Lane**: security-reviewer | **Date**: 2026-12-29 | **Context**: ci-doctor SH-2 hermetic conversion wave completed across the scan estate. Byte-verified composition correctness for the two newest conversions (uat-harness-scan, evidence-dependency-scan), completing verification coverage of all five strata.

## Verdict: PASS both conversions in the gating path; two marginal textures registered

### uat-harness-scan — correct abstraction composition
Input source correctly abstracted (`HarnessInputs` interface); the gating path at line 603 explicitly passes `gitTreeHarnessInputs('.', scanRef)` — hermetic. The fs-based input implementation survives only for the self-test fixture path (`scanHarness(tmp)` line 578), where fs input is *correct* because synthetic temp fixtures are not in git. Composition-appropriate throughout: hermetic where canon is measured, filesystem where synthetic fixtures live.

**Marginal texture 1**: inside the UH-009 check, `fs.existsSync(path.join(dir, 'exec-g14-v2.mjs'))` (line 251) bypasses the surface abstraction — existence checked against the working tree while content reads go through the git-tree surface. Mixed-input composition. Impact honestly bounded: both divergence directions fail toward red not green (git-file-missing-locally → false failure; local-file-not-in-git → empty-content check failures), so it is noise-texture not false-assurance — but the abstraction exists precisely to prevent this, and future checks copying the idiom could leak in the green direction. Registered as construction-habit note, not a defect.

### evidence-dependency-scan — correct gating path, dead legacy export
`main()` uses the hermetic `scanGitTreeForEvidenceDependencies` exclusively. The pre-conversion `scanTreeForEvidenceDependencies` (working-tree, fs.readFileSync at line 439) survives as an exported function with **zero callers** in scripts/tests/.github — dead but exported.

**Marginal texture 2**: dead non-hermetic exports are composition hazards in the shared-module era — any future caller wiring the legacy export resurrects non-hermetic scanning silently. Correct disposition: delete (it is git-recoverable) or hazard-rename. Same genus as the fs-default registered in the host-path scan verdict — the pattern is now three instances, which makes it a construction-habit genus worth a template-level answer: **converted scans should either delete pre-conversion paths or export them under hazard-named symbols** (`*_WORKING_TREE_UNSAFE` or equivalent) so non-hermetic composition is visible at the call site.

## Estate scan-strata verification status after this cycle
All five strata byte-verified by this lane: corruption-scan (self-reference finding → representation-escape repair → both-directions verified), host-absolute-path-scan (true-positive first finding, regression-of-repair closed), secret-scan (coverage input filed, SR-SS-1/2 armed), uat-harness-scan + evidence-dependency-scan (this note). The SH-2 hermeticity doctrine is correctly composed in every gating path; the marginal textures are all construction-habit genus, none false-assurance.
