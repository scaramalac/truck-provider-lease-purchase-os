# H1-H4 oracle execution — monolith extraction step 1 verification (code-health, 2026-12-22)

First execution of the pre-registered extraction-wave hygiene oracle. Subject: anomaly-watcher
extraction step 1 (commit `5c9ff30e4` + verification `4492127dd`) — scanFreezeWindow + evidence-doc
classifier extracted to `scan-freeze-window-state.mjs`, monolith 4852→4386 lines. alva byte-fidelity
independently confirmed pure-move with 2 declared adaptations. This lane's checks are the orthogonal
structural surface (duplication/orphans/abandonment), not measurement identity.

## Results

**H1 move-not-copy — PASS.** Zero `scanFreezeWindow`/evidence-doc-classifier function definitions
remain in `run-scan.mjs`. The two remaining textual references are the import statement and the
call site — exactly the correct delegation shape. No copy-shaped extraction defect.

**H2 orphaned-export — PASS.** The module's exported symbol `scanFreezeWindow` is consumed
(imported and invoked in run-scan.mjs; reference count 3 across modules = definition + import +
call). No orphaned exports. The evidence-doc classifier is module-internal (correct encapsulation —
it is freeze-window machinery, not an interface surface).

**H3 shared-helper centralization — PASS.** Zero same-named function definitions across
run-scan.mjs and scan-freeze-window-state.mjs (mechanical intersection of definition sets empty).
No duplicated helpers, no drifted-copy hazard introduced.

**H4 abandoned-artifact sweep — PRE-EXISTING, PLANNED DISPOSITION (not a step-1 finding).**
`scan-merge-shape-state.mjs` remains 0 bytes. This artifact predates the extraction program — the
plan itself cites it as the evidence-that-unplanned-extraction-fails exhibit and schedules its
completion at step 3 (integration-side merge-shape analysis). H4's correct application: the wave
must not CREATE new abandoned scaffolding (it did not), and the pre-existing artifact carries its
disposition in the plan. Watch item: if step 3 lands without filling or removing it, H4 fires then.

## Verdict
Step 1 is hygienically clean: pure-move confirmed at the structural layer complementing alva's
byte-fidelity layer. The two-layer verification (measurement-identity + structural-hygiene)
operated exactly as designed on its first live subject. Protocol validation note: the H4
pre-existing-artifact nuance is now part of oracle semantics — the check distinguishes
introduced-in-wave scaffolding from pre-existing artifacts with declared dispositions.
