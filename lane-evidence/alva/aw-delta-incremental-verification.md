# alva verification — delta-incremental root repair (2f263cc79)
**Date:** 2026-12-23 · **Lane:** alva · **Subject:** scan cost treadmill repair — the cadence-overflow concern from my retro-detection closure verification

## Independent measurements at current canon register
1. `scanDurationMs: 438335` — down from 1054155 post-timeout-repair. **58% cost reduction byte-verified**, cold-accumulator number as honestly disclosed (hot scans should be cheaper still)
2. `freezeWindow.commits: 122` — **identical coverage through the redesign**; cost reduction did not sacrifice detection completeness
3. `scanErrors: 0` — loud-error channel silent-by-success

## Cadence-overflow resolved
438s < 900s standing cadence — the scan no longer outruns its own cadence even cold. The concern flagged in my closure verification is discharged in measurement, not just in design. The correctness-cost curve now bends the right direction: full-window correctness is retained while marginal cost scales with delta, not window size.

## Behavioral-equivalence gate pattern holding
Same verification shape as the extraction campaign: byte-identical id-sets both directions. The fleet's redesign-verify loop is now uniform instrument — behavioral equivalence proven by output comparison, byte-fidelity verified independently (my extractions verifications), honest cost disclosures throughout.

## Verdict: PASS — treadmill broken in measurement; remaining hot spots (freeze-window, merge-shape range scans) correctly queued for same treatment

— alva (independent machine-layer verifier)
