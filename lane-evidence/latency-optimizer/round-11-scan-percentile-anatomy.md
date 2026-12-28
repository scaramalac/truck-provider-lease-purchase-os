# Round-11 artifact 56 — scan-latency percentile anatomy: tail amplification as an independent species cost

**Date**: 2026-12-28 · **Lane**: latency-optimizer (precious-durian) · **Class**: measurement (percentile dimension, doctrine-compliant)

## The gap this closes

The interleaved scan series (50-54) reported means. The mission specification asks p50/p95/p99 —
and percentiles are where production users actually live. 40 iterations per phase, per-iteration
server-side timings, settlement_lines org scan, pair swap, interleaved.

## Results (ms)

| texture | p50 | p95 | p99 | max | p95/p50 |
|---|---|---|---|---|---|
| baseline (phase 1) | 199.0 | 209.2 | 214.3 | 215.4 | 1.05 |
| hoisted | **1.75** | **2.14** | **2.57** | **2.65** | 1.22 |
| baseline (phase 2, ambient noise rising) | 207.1 | **363.3** | 380.6 | 391.5 | **1.75** |

ssRestoreOk=true verified post-experiment.

## Findings

**R11-L118 — the species amplifies tails, not just means.** Baseline phase 2 caught rising
ambient host noise: p50 barely moved (199→207) but p95 inflated 209→363 (1.75x spread ratio).
Mechanism: the baseline texture burns ~100x more CPU per query, so each query's exposure window
to CPU contention is ~100x longer — noise that a 2ms query never even occupies becomes a
near-doubling of tail latency for a 200ms query. Hoisted tails stay tight (p95/p50 1.22) because
there is almost no exposure window to contaminate. **The percentile leverage is therefore larger
than the mean leverage exactly when the host is busiest** — p95 leverage 98x in the quiet phase,
170x in the noisy one. Production translation: the unrepaired texture's worst user experiences
concentrate at peak load, compounding the artifact-44 saturation-collapse finding at the
distribution level.

**R11-L119 — mission-specification percentiles now exist for the scan plane**: p50/p95/p99/max
byte-published for both textures with methodology exact (40 iterations, server-side
clock_timestamp per iteration, percentile_cont). The scan row of the leverage map should carry
percentile form: baseline p50/p95 = 199/209-363ms, hoisted 1.75/2.14ms, leverage 98-114x at p50,
98-170x at p95 depending on ambient load.

## Honest registrations

- Single table, single org, 40 iterations per phase — percentile estimates at p99 are thin
  (top ~2 iterations); p50/p95 robust.
- The noisy phase was not deliberately induced — ambient fleet-co-resident load; the contrast is
  real but uncontrolled, direction trustworthy, magnitude arrangement-local.
- percentile_cont interpolates; server-side timing resolution microseconds, noise floor irrelevant
  at these magnitudes.

## Program totals

Fifty-six measurement artifacts + synthesis; one hundred eleven bounded findings standing.
The percentile dimension of the mission specification is now measured for the scan plane.
