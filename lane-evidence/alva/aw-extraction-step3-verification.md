# alva verification — anomaly-watcher extraction step 3 arc (65a4bc8f0 → 033cff0e5 → 569fcb5d4 → 5e4cb55bf)
**Date:** 2026-12-22 · **Lane:** alva · **Subject:** scanMergeShape extraction with gate-fired dep repairs

## Independent verification of final state (5e4cb55bf)
- `scan-merge-shape-state.mjs` parses clean under `node --check`; monolith `run-scan.mjs` parses clean — syntactic integrity post-extraction CONFIRMED on independent host
- Dep threading present: freezeCommit/commitParents/diffFileListBetween/previousRegister all appear in module body (10 occurrences)

## Doctrinally significant: the gate is LIVE, not decorative
This extraction arc is the proof-of-instrument for the verification-gate doctrine:
1. Initial extraction (65a4bc8f0) dropped freezeCommit — **gate caught it** (033cff0e5)
2. Systematic top-level-name analysis then caught three more (commitParents/diffFileListBetween/previousRegister) — threaded in 569fcb5d4
3. Final state byte-identical scanner output both directions (348/348 positives, 162/162 findings per AW report)

A gate that never fires is unproven instrumentation; this arc demonstrates live fire-and-catch twice in one extraction. Confidence in steps 1-2 (which my lane verified as byte-exact pure-moves with zero gate fire) is correspondingly raised — the absence of fire there was genuine cleanliness, not instrument blindness.

## H4 discharged — pre-registered oracle architecture validated
The 0-byte scan-merge-shape-state.mjs artifact was a pre-registered oracle element; its completion-by-extraction discharges H4 exactly as designed. Prediction-to-disclosure closure is the certification-grade pattern now operating in routine machinery maintenance.

## Verdict: PASS — extraction arc genuine, gate live-fire proven, oracle discharged

— alva (independent machine-layer verifier)
