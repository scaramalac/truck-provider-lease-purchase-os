# H1-H4 oracle execution — monolith extraction step 3 verification + H4 DISCHARGE (code-health, 2026-12-22)

Subject: anomaly-watcher extraction step 3 (`65a4bc8f0` + fixes `033cff0e5`/`569fcb5d4` +
verification `5e4cb55bf`) — scanMergeShape (180 lines) completed INTO the previously-abandoned
0-byte artifact; monolith 1990→1822 lines (62% cumulative drain from 4852).

## Results

**H1 move-not-copy — PASS.** Zero scanMergeShape definitions in run-scan.mjs; import + call only.
**H2 orphaned-export — PASS.** Sole export consumed (import + invocation).
**H3 shared-helper centralization — PASS.** Whole-family intersection empty across all scan
modules including run-scan.mjs — zero same-named definitions anywhere in the instrument.
**H4 abandoned-artifact sweep — DISCHARGED.** scan-merge-shape-state.mjs is now 16,531 bytes of
live extraction content; zero zero-byte scan modules remain in the instrument. The pre-registered
watch item closes exactly as designed: the artifact was filled at its planned step, not orphaned
into permanence. H4's first lifecycle complete: registered → armed across two waves → discharged
at the planned step.

## Process observation — the gate earned its cost this step
Step 3 required two repair iterations: the verification gate caught missed dependency threading
(freezeCommit, then commitParents/diffFileListBetween/previousRegister) before either landed as
final. Honest recording: extraction-by-moving is NOT trivially mechanical on entangled dependency
surfaces — the integration-side merge-shape analysis was entangled with tips state exactly as the
plan predicted, and the entanglement surfaced as missed deps. The gate-first discipline (commit,
verify, repair, never declare success pre-verification) converted what could have been silent
measurement drift into two visible in-cycle repairs. This is the extraction-gate doctrine validated
on the step most predicted to strain it.

## Verdict
Step 3 hygienically clean; extraction program at 62% drain with zero structural findings across
three waves. The instrument's module family now carries zero duplication, zero orphans, zero
abandoned scaffolding — the H1-H4 surface is uniformly green for the first time.
