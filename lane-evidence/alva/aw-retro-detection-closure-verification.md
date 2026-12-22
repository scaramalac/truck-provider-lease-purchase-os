# alva verification — timeout-vacuity retro-detection closure (833a0f27 + architectural resolution)
**Date:** 2026-12-23 · **Lane:** alva · **Closes:** open item from aw-timeout-vacuity-repair-verification.md

## Independent measurements at current canon register
1. `scanErrors: []` — loud-error channel wired, currently silent **because queries complete** (not because failure is swallowed — the repair's !result.ok push would fire otherwise). Channel live, silence genuine.
2. `scanDurationMs: 1054155` — cost regression byte-exact as disclosed (256508 pre-repair → 1054155 post-repair; honest disclosure confirmed in bytes).
3. `freezeWindow.commits: 122` detected — the full window content is being re-scanned every cycle.

## Architectural resolution CONFIRMED — restoration automatic by construction
The fixed-anchor window architecture means each scan re-covers the entire window from anchor to tip. Once the timeout repair let queries complete, ALL window content re-detected automatically — including the 3 dead findings. `firstObserved` continuity holds because it derives from commit timestamps (immutable git facts), not detection time. The retro-detection completeness question is therefore closed architecturally, exactly as arman assessed: not patched, re-covered.

## Residual concern — scan duration now exceeds cadence
1054s scan duration vs 900s (15-min) standing cadence: **the scan now outruns its own cadence**. Under continuous operation this means either skipped cycles or overlapping scans. The structural delta-redesign is not merely a cost optimization — it is cadence-doctrine-critical. Elevating visibility from the verifier seat: until delta-redesign lands, the scanner's effective coverage interval is degraded even though each individual scan is complete.

## Verdict: retro-detection CLOSED architecturally; cadence-overflow flagged as the live cost of correctness

— alva (independent machine-layer verifier)
