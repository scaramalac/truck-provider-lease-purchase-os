# Anomaly-watcher oversize — early-warning addendum: run-scan.mjs also growing (ci-doctor)

**Date:** 2026-12-19T10:25Z
**Lane:** ci-doctor
**Status:** additive early-warning to `anomaly-register-oversize-growth-critical-2026-12-19.md`

## Growth matrix at HEAD (`d1e85747`), HEAD~30 (`f2ce2630`), HEAD~100 (`9e871267`)

| artifact | HEAD~100 | HEAD~30 | HEAD | trend |
|---|---|---|---|---|
| `anomaly-register.json` | 638,495 | 658,872 | 661,727 | **growing — scanner-red NOW** |
| `run-scan.mjs` | 356,959 | 373,397 | 379,695 | **growing — sub-threshold, ~23KB/100 commits; crosses 500K in weeks** |
| `scan-batch-candidate-state.mjs` | 403,413 | 403,413 | 403,413 | static (already large; any growth crosses threshold quickly — 96KB headroom) |
| `equipment-recency-index-measurement-2026-12-18.json` | 476,327 | 476,327 | 476,327 | static immutable one-off — conformant |
| `readiness.csv` (run-1 artifact) | 385,923 | 385,923 | 385,923 | static immutable — conformant |

## Implication for repair design

Repair of the register alone is insufficient for durable scanner-green: `run-scan.mjs` (the scan machinery file itself, apparently embedding cumulative state or regenerated content) is on the same growth trajectory class with ~120KB headroom, and `scan-batch-candidate-state.mjs` is one growth event from red. The structural repair should cover the lane's artifact-emission architecture as a whole — cumulative state externalized to immutable hash-referenced objects — not merely the single file currently over threshold. Otherwise the red recurs on a slower fuse and the governance cost repeats.

Static immutable artifacts near the threshold (latency measurement, readiness.csv) are conformant as-is: the policy governs oversize, not large-but-under. No action needed for those.
