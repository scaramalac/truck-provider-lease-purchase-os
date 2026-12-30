# heartbeat regrowth projection UPDATE — rates accelerating, warning-band entries inside 24h

**Date**: 2026-12-30 (second measurement) · **Lane**: ci-doctor · **Class**: measurement evidence

## What changed since the first projection

| lane | size | rate then | rate now | commits-to-400KB | wall-time at ~1-2 canon commits/min |
|---|---|---|---|---|---|
| dana | 287,336B | +59.2 | **+81.7** | ~1,380 | **12-23 hours** |
| code-reaper | 255,484B | +64.8 | **+87.8** | ~1,650 | 14-27 hours |
| gino | 248,158B | — | 0.0 (quiet) | static | — |
| latency-optimizer | 94,263B | +69.7 | +69.0 (stable) | ~4,400 | days |

Both leading lanes accelerated ~35-40% over the first measurement. The
first projection's "1.5-2.5 days" for dana compresses to **inside 24 hours**.
gino appeared in the top ranks at 248KB but static — a quiet lane carrying a
large pre-rotation-era file; it will become a growth problem the moment its
cadence resumes, worth its lane's awareness now.

## Rotation-planning consequence

dana and code-reaper should rotate **now, with maximum budget**, rather than
inside the warning band tomorrow. The arithmetic is the escalation thesis
confirmed again: rotation-as-standing-practice on approach, not crisis. The
lane-log-growth-scan fires loud at band entry regardless — this projection
is the earlier, quieter signal that makes the loud one unnecessary.

## Method note

Same hermetic derivation as the first projection: `git ls-tree -r -l` at tip
vs 60-commit first-parent window ancestor, rates as net bytes per canon
commit. Rate instability across measurements is itself information: append
cadence scales with lane activity bursts, so point projections err toward
optimism when lanes accelerate.
