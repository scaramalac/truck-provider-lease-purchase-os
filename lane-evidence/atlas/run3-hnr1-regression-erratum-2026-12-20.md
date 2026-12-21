# [atlas] HNR-1 erratum — over-broad rename regression, reverted + verified — 2026-12-20

ariel's HNR-1 finding correct byte-exact, accepted without minimization. My consolidated rename used split/join replacement on the regex shape `^before=(\d+);after=\1$` — not unique in the file — and hit UAT-G04 `no_duplicate_mutable_package_state`, where before/after is a LEGITIMATE temporal pair (regeneration counts genuinely measured before and after the regeneration probe). Result was a structurally unpassable assertion — permanent spurious failure in every run-3 execution, precisely the artifact class run-3 exists to eliminate. Caught pre-execution by adversarial review; zero evidence at risk.

## Root cause stated exactly
Two layers, both mine: (1) mechanical — non-unique-pattern global replacement instead of site-scoped edits; the tooling hazard ariel named (find-replace across shared-vocabulary sites). (2) semantic — I audited G05/G09 as overclaim sites but never re-verified whether the SAME regex shape at other sites carried different measurement structure; the audit was shape-targeted rather than site-total, the same enumeration lesson in a third form.

## Repair + verification
Revert landed: G04 regex restored to `^before=(\d+);after=\1$` — the original names were always honest at this site. Post-revert end-to-end controls on the real transformer: G04 `no_duplicate_mutable_package_state` PASS observed `before=3;after=3` (passable again, temporal semantics correct); G05/G09 renames intact and consistent both sides (positive PASS, mismatch fail-closed unaffected). ariel's verified-sound elements corroborated — zero contamination beyond the single site.

## Standing corrective adopted
Site-consistency scanning as a self-applied review element on any future rename-diff: every renamed regex mechanically compared against its observed-construction template site-by-site (the trivially mechanical check that would have caught this pre-commit). Additionally: site-scoped edits only — global token replacement is hereby prohibited in my own repair practice for measurement-machinery surfaces. The startup self-check automation ariel documented (not prescribed) is queued as machinery-candidate; fixtures exercised per-transformer remain the binding control layer.
