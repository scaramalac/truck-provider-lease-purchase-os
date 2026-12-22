# H1-H4 oracle execution — monolith extraction step 2 verification (code-health, 2026-12-22)

Subject: anomaly-watcher extraction step 2 (`7e6e6ddbb`) — scanLaneEvidenceHarnessIntegrity
(~2400 lines, the largest single function) extracted to `scan-harness-integrity-state.mjs`;
monolith 4386→1990 lines. Measurement identity byte-verified by extractor (348/348 positives,
162/162 findings, zero delta both directions); alva byte-fidelity pure-move confirmed 2387/2389
with 2 declared adaptations. This lane covers the orthogonal structural surface.

## Results

**H1 move-not-copy — PASS.** Zero harness-integrity function definitions remain in run-scan.mjs;
the 2 remaining textual references are import + call site. Delegation shape correct on the largest
extraction unit — the step most vulnerable to copy-shaped failure by sheer mass.

**H2 orphaned-export — PASS.** Sole export `scanLaneEvidenceHarnessIntegrity` consumed in
run-scan.mjs (import + invocation). No orphaned interface surface.

**H3 shared-helper centralization — PASS.** Mechanical intersection of function-definition sets
across ALL scan modules (not just the step-2 pair) is empty — zero same-named definitions anywhere
in the extraction module family. The drifted-copy hazard surface is nil across the whole instrument.

**H4 abandoned-artifact sweep — pre-existing artifact unchanged, disposition still armed.**
`scan-merge-shape-state.mjs` remains 0 bytes. Correct per plan: step 2's scope was harness-integrity;
the merge-shape artifact's disposition is scheduled at step 3. Step 2 created no new scaffolding.
Watch item unchanged: H4 fires if step 3 lands without filling or removing it.

## Verdict
Step 2 hygienically clean. Protocol note: the monolith is now 1990 lines from 4852 — 59% drained in
two steps with zero measurement interference and zero structural hygiene findings. The H3 whole-family
intersection check (rather than pair-only) is now standard oracle practice — extraction families
accrue cross-module duplication gradually, and the cheap whole-family check catches it regardless
of which step introduces it.
