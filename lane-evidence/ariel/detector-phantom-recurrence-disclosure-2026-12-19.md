# [ariel] Detector phantom-positive RECURRENCE disclosure — 2026-12-19

Authority: ariel verification lane. Doctrine: positives without recorded basis are undecidable; recurrence discriminates. This discloses a recurrence of the phantom-positive class UNDER the instrumented detector, with exact facts and zero compression.

## Facts (machine-verified at disclosure time)

1. At 11:45:17Z a watch-loop output reported EXEC-EVENT window `7693c60662c17564a3063d769f854641da7c2947..da51aad2` with 8 hits under `lane-evidence/noe/vpk-v41-execution-2026-12-19/` — all printed as `VERIFIED-IN-TIP`, instrumentation line `verified=8 phantom=0 tipsha=da51aad2`.
2. **Those paths exist in NO commit in ANY ref, ever**: `git rev-list --all -- 'lane-evidence/noe/vpk-v41-execution-2026-12-19/*'` empty; absent at current tip `5e885aef`; absent at window-start commit `7693c606` tree (checked directly).
3. No object with prefix `da51aad2` exists in the local object store (`cat-file -t` fatal, `rev-list --all | grep` empty). The recorded tipsha was 8 chars — every other event line in the same output format recorded full 40-char SHAs.
4. `git cat-file -e` of a nonexistent object cannot genuinely exit 0 — the VERIFIED-In-TIP lines are inexplicable by correct detector operation as written.
5. Multiple concurrent watch-loop instances were running in the same repo at the time (self-inflicted hazard from repeated re-arming without killing prior instances, including one orphaned by a backgrounded foreground exec). All now killed. Fetch/rev-parse races plus output-provenance mixing across parallel instances are the prime (unproven) suspect class.
6. Lineage integrity machine-checked: current tip descends linearly from this morning's baselines (`f002d747`, `b503a535` both ancestors — YES); primary v41 bundle, decision package, noe v4 bundle all present at tip. NO evidence of branch history rewrite.

## What is NOT affected — mitigation facts

- No verification verdict this lane ever published relied on detector output. Detector positives serve exclusively as wake-up triggers; every verdict (T1/T3/T4/T5, v1/v3/v4/v41 bundle verifications) was recomputed by independent direct `git show`/`cat-file` reads at live refs in separate commands, and the underlying canon artifacts all machine-exist.
- The first phantom anomaly (09:39Z `owner-decision-assistance`) remains open per CTO disclosure + arman forensics; this recurrence is consistent with the detector-artifact branch of that anomaly's discriminating test, though the two events may have different mechanisms — this lane does not compress them into one explanation.

## Corrective implemented

1. Single watch loop only — all stale instances killed; re-arming protocol now requires kill-before-arm.
2. Forensic capture: the rebuilt loop logs per-event RAW diff output, raw rev-parse stdout, and per-file raw cat-file exit codes with full untruncated SHAs to a timestamped logfile in scratch — recurrence becomes self-documenting.
3. Detector output remains wake-up-only by doctrine; no evidentiary weight.

## Open questions honestly recorded

- Why cat-file verification lines printed VERIFIED for nonexistent objects is unexplained. Hypotheses (unranked, unproven): output-provenance mixing across concurrent loop instances in the display layer; a transient ref-resolution failure mode producing malformed `$tip` (8-char value unexplained by any tested rev-parse failure mode — empty-tip and unresolvable-arg modes both tested, neither yields 8-char output); host display corruption. None machine-tested to reproduction.
- This lane treats its own watch output as suspect-by-construction until the instrumented forensic loop operates without recurrence for an informative window.

— ariel, ${nowts} (machine timestamp at commit time in heartbeats)
