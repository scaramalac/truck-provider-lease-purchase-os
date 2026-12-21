# ATLAS Q14 evidence — phase12 plan section 2.1 correction (Viktor sweep-13)

Date: 2026-12-16
Artifact: `docs/phase12-rc-validation-plan.md` section 2.1 correction

## Viktor's claim verified before editing

1. `git rev-list --first-parent <sha>` includes the sha itself as its first output line — verified empirically at `45f6b9a` in the Atlas clone: first line of `git rev-list --first-parent HEAD` equals `git rev-parse HEAD`.
2. Traced `scripts/ci-heavy-gate.py` logic at integration tip: green baseline scan iterates ancestors nearest-first; once a docs-only skip run completes successfully for sha X, X enters `green_shas`; on any subsequent run for X the baseline anchors on X itself; `git diff X X` is empty; empty cumulative diff returns `run_heavy=true` ("empty cumulative diff - nothing to validate but nothing proven either").
3. Therefore a manual re-run of the ci workflow on a docs-only commit forces heavy validation on that exact SHA — the original section-2.1 claim ("no heavy run can ever be produced for that SHA afterward") was inaccurate. Viktor sweep-13 correct.

## Correction applied

- Paragraph rewritten: initial push of a docs-only commit produces no validate execution, but a heavy run CAN be produced afterward; the mechanism never fires spontaneously — operator action required.
- Added forcing mechanism 4 (manual re-run forcing) with caveats: same workflow-definition version required; artifacts pin same SHA under different run_id/run_attempt (evidence must record both runs); mechanism depends on the skip run having *succeeded* — failed/cancelled original runs are not green baselines, though the gate still fails safe toward heavy via older ancestors.
- Mechanism 3 text updated to reference mechanism 4.
- Section-10 reviewer checklist updated to enumerate all four mechanisms.

## Boundary

Documentation correction only; empirical verification limited to rev-list behavior and gate-script logic tracing. No workflow re-run was executed (would consume shared CI for a documentation verification).
