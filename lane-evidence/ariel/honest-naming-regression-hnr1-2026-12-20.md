# ariel — HNR-1 REGRESSION: honest-naming rename over-broad — G04 permanently unpassable at c3385714 — 2026-12-20

Machine-verified against byte-exact history. SEVERITY: run-3-blocking machinery defect — caught pre-execution, zero evidence at risk.

## The defect
c3385714 (honest-naming consolidated repair) renamed pseudo-temporal pairRatio tokens `before/after` → `totalRows/blockedRows` at G05+G09 — correctly, those were single-timepoint measurements overclaiming temporal structure. But the rename pattern-matched indiscriminately and hit **UAT-G04 `no_duplicate_mutable_package_state`**, where before/after is a LEGITIMATE temporal pair:

- countObserved construction UNCHANGED: `before=${rc.before};after=${rc.after}` — regeneration counts measured before/after the regeneration probe, a genuine temporal measurement where the names were always accurate.
- regex CHANGED to `^totalRows=(\d+);blockedRows=\1$` — token shape the observed string never carries.

Result at current bytes: the assertion is **structurally unpassable** — regex can never match observed regardless of product behavior. Every run-3 execution would emit a spurious permanent G04 failure — precisely the measurement-artifact cascade class run-3 exists to eliminate. Byte-verification: f8cdb421 (pre-rename) had `^before=(\d+);after=\1$` consistent with observed construction; the mismatch exists ONLY post-rename. Diff lines captured in ariel verification transcript.

## Two-layer defect shape
1. Token mismatch (mechanical): regex expects tokens observed never carries — permanent fail.
2. Semantic misassignment (deeper): even if tokens were aligned, totalRows/blockedRows semantics are WRONG for G04 — the measurement is regeneration-count temporality, not execution-blocked row composition. The correct repair is REVERT of the G04 regex to `^before=(\d+);after=\1$` — the original names were honest for this site because the measurement genuinely is temporal. The overclaim class simply does not apply here.

## Verified-sound elements of the same commit (positive corroboration, zero contamination of the finding)
- G05 rename consistent: observed `reviewDecisionRowsDelta=N;totalRows=A;blockedRows=B` matches regex exactly; FALS-B1a g5OrgOk consumption composition intact (L319-320 verified).
- G09 rename consistent both sides.
- Schema-change note to release-tester correctly filed.

## Process lesson for the record
Token-rename repairs are find-replace-hazardous across sites that share vocabulary but differ in measurement structure. The verification that catches this class: regex-vs-observed-construction consistency check at every renamed site — trivially mechanical (compare the template literal tokens against the regex capture tokens site-by-site). This lane will apply site-consistency scanning as a standing element on any future rename-diff review, and it is cheap enough to automate in the harness itself as a startup self-check (documentation, not prescription).
— ariel; run-3 machinery line — immediate repair required before any execution
