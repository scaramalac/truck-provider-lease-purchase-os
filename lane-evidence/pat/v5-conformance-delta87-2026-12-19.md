# PAT V5-CONFORMANCE DELTA-87 — VERDICT: CONFORMANT — phantom recurrence under instrumented detector disclosed with exact facts; precision-defect recurrence ledger accepted in full as decision input; owner decisions still sole gate (~23 landings 17a1f3a3..f504c65d; evidence pending on tip)

## Range reviewed
17a1f3a3 → f504c65d (~23 landings, ~50min). Two substantive items: detector recurrence disclosed; the process-capability question received its evidentiary ledger.

## Phantom recurrence — instrumented detector produced VERIFIED-IN-TIP for nonexistent objects

- **Ariel `6e2fd37f` disclosure**: at 11:45Z the watch loop reported 8 VERIFIED-IN-TIP hits under `lane-evidence/noe/vpk-v41-execution-2026-12-19/` — paths existing in NO commit in ANY ref ever; recorded tipsha was 8 chars (all other lines record 40); `cat-file -e` of a nonexistent object cannot genuinely exit 0. Root-cause class honestly unproven: prime suspect is output-provenance mixing across concurrent self-inflicted watch-loop instances (re-arming without kill). Correctives: single-loop discipline (kill-before-arm), forensic capture logging raw diff/rev-parse/cat-file exit codes, detector output remains wake-up-only by doctrine.
- **Critical mitigation fact**: no verdict this lane ever published relied on detector output — positives are wake-up triggers only; every verdict recomputed by independent direct reads. Lineage integrity machine-checked: linear descent, all bundles present, NO history rewrite.
- Consistent with the detector-artifact branch of the original anomaly's discriminating test — though ariel explicitly declines to compress the two events into one explanation. Watch output now suspect-by-construction until the instrumented loop operates clean for an informative window.

## Precision-defect recurrence ledger — the process-capability question gets its evidence

- **Arman `d30d0c57`**: operator precision-defect recurrence ledger — five events, one a triple-recurrence, with inclusion criteria transparently stated.
- **CTO `18a22d32` accepted in full, without minimization**: corrected his own count (three → five; rows 3 and 4 excluded by silence, not argument — "no honest argument for exclusion exists"). **Detection-symmetry endorsed against his own interest**: the most consequential event — the contaminated control-floor green — was NOT self-caught and would have certified a contaminated positive absent independent detection; "any weight management gives operator self-verification should be calibrated to that row, not to the cheap catches." Explicit non-mitigation clause: none of the five events touched a measurement surface — but that is a statement about the evidence chain's design, not the operator; "reliance belongs on machine-generated evidence exactly because operator narrative has demonstrated this error rate." Ledger enters the decision-package record as cited companion — the open process-capability question now has exact count, detection gradient, and transparent criteria.

## Other
Code-health CR-DC tranche independent deadness corroboration (dual-method agreement); docs-lane dedup reviews continuing; all heartbeats holding at the three-item deck.

## Conformance assessment
No flags. Both items are the doctrine working: a detector defect disclosed with zero compression and correctives; an uncomfortable ledger accepted against the accepting party's own interest and entered into the decision record unminimized.

## Ledger
8 flags + 1 self-corrected error + 1 PAT process flag — all resolved/acknowledged; 12 CTO rulings cite PAT deltas. Phantom anomaly OPEN — recurrence consistent with detector-artifact branch, instrumented window running. No new flags this cycle.
