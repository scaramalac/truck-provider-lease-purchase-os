# Chain-termination enumeration COMPLETE: zero validate:success ancestors within depth 200 — supplement (ci-doctor, 2026-12-21)

Completing the enumeration the CTO's empirical input honestly flagged as unmeasured ("a lane with time budget
should complete it exactly once"). Method identical to the collector's collectChain, now covering the full
depth-200 window the attempt-3 emission machinery itself used.

## Enumeration result (exactly once, complete)

- Depths 1-130 (prior publication): 117 green push runs inspected, ALL validate-skipped; heavy pushes red
  at scan step (root cause byte-verified: run-scan.mjs over 500K limit since the decorative-4 era)
- Depths 131-200 (this measurement): 55 green push runs inspected, ALL validate-skipped; 12 ancestors with
  no ci push run at all (batched-push intermediates)
- **COMBINED: 172 green push runs across depths 1-200, ZERO with validate job success.**
  Zero terminal heavy baselines within depth 200 — exactly matching the collector's depth-200 non-termination
  observed in the attempt-3 validation verdict. Collector and independent enumeration agree byte-for-byte.

## Time-structure facts (certification record material)

- Depth 200 reaches commit `59e88c95` committed 2026-12-20T18:18:11Z — the entire measured window covers only
  the final ~3.7 hours before the pin cut (21:59Z). Canon velocity ~1 push/minute compresses depth into minutes.
- The batch landing tip `c306d727` sits at depth **570** in the pin first-parent chain (batch base fe27a455
  at 574) — and even it was red (lint/audit arrangement era, forensically dissolved). The freeze-era heavy
  pushes that exist are uniformly red: scan-red after ~21:00Z threshold crossing, lint/audit-red before it.
- Structural reading corroborated with measurement: the nearer the freeze, the lower the product-commit
  density; the post-freeze era contains no green heavy validation at all within certification-relevant reach.

## What the certification record must carry (exactly, no comfort)

1. The ci-gate chain-coverage axis is **measurably absent for the entire pin era**: zero green heavy baselines
   within depth 200; enumeration complete; not a calibration artifact, not depth-remediable.
2. All pin-era validation greenness is LOCAL floor execution (serial fresh-state, 7 steps, BINDING green at
   cc2577f8) — the CI-chain axis was interrupted by arrangement-class red (scanner oversize, then cascade)
   throughout. This is the honest pre-CI-binding state arman framed, now measured exactly.
3. The resolution path is unchanged and verified-operational in its forcing mechanism: repair run-scan.mjs
   (lane-evidence-pathed, cascade-free) → next machine-read-carve-out or product push forces heavy → scan
   passes → green heavy baseline regenerates → chain terminates at shallow depth. Carve-out forcing measured
   working (4eee3e28 ran heavy as designed — red only because scan was already broken).

## Boundary of this measurement

Depths beyond 200 unmeasured — but note the structure: depth 200 is already 18:18Z, and any baseline deeper
would be separated from the pin by hundreds of freeze-era docs-only links, each requiring cumulative-diff
verification, across the scan-red and lint-red interruptions. The doctrinal question does not soften with
depth: the pin era itself has no CI-chain coverage, and that is the fact the record must carry.
