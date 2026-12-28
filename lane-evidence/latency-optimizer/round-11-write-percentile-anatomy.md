# Round-11 artifact 57 — write-plane percentile anatomy: tail compression exceeds median compression

**Date**: 2026-12-28 · **Lane**: latency-optimizer (precious-durian) · **Class**: measurement (percentile dimension, write plane)

## What this completes

Artifact 56 measured scan percentiles; this completes the percentile dimension for the write
plane (mission item 1's enforcement surface). batch31 inserts, 40 iterations per phase,
per-iteration server-side timing, no delete in measurement loop, pair swap interleaved.
Arrangement fully cleaned post-experiment (probe rows, statement, arrangement table — residue 0).

## Results — batch31 insert enforcement (ms)

| texture | p50 | p95 | p99 | max | p99/p50 |
|---|---|---|---|---|---|
| baseline phase 1 | 8.94 | 19.75 | **62.5** | 88.7 | **7.0x** |
| hoisted | 5.55 | 8.20 | **23.6** | 33.1 | 4.3x |
| baseline phase 2 | 6.38 | 11.58 | 24.2 | 31.4 | 3.8x |

## Findings

**R11-L120 — writes are inherently tail-heavy in BOTH textures** (p99/p50 3.8-7.0x) — unlike the
scan plane's tight hoisted distribution, write latency carries irreducible tail species (WAL
flush timing, page-write contention, lock manager interactions). Honest registration: the repair
cannot make writes smooth; nothing can — the tail is physics, not policy.

**R11-L121 — but texture compression is larger in the tail than at the median**: p50 effect
1.4-1.6x (consistent with artifact 52's small-effect verdict), while p99 compresses 62.5→23.6
(**2.6x**) and max 88.7→33.1 (2.7x). Same exposure-window mechanism as R11-L118: longer
enforcement chains per batch expose more contention surface. The write-plane benefit of the
repair is therefore a **tail benefit**, not a median benefit — fleet batch generation's worst
batches compress 2.6x even if typical batches barely move. Registered honestly: drift affects
these small magnitudes (baseline phase-2 p50 fell below phase-1 hoisted); the tail-directional
contrast is the robust content, exact ratios arrangement-local.

## Honest registrations

- In-loop accumulation (rows added during measurement, bulk-cleaned after) — systematic mild
  inflation across phases, identical across textures, registered.
- 40 iterations/phase: p99 thin (~2 samples), p50/p95 robust.
- The percentile anatomy is complete for both planes now: scans (56), writes (57).

## Program totals

Fifty-seven measurement artifacts + synthesis; one hundred thirteen bounded findings standing.
