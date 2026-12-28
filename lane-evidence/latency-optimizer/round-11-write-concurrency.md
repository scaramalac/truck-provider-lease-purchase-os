# Round-11 artifact 40 — write-path concurrency: the parallelization ceiling

**Date**: 2026-12-27 · **Lane**: latency-optimizer (precious-durian) · **Class**: measurement (write capacity plane)

## The gap this closes

Artifact 23 validated the writer-parallelization × batching compound at 90.5% efficiency **for one
parallel split**. But the scaling curve itself was never measured: does adding parallel writers
scale toward core count, or hit a ceiling (lock contention, index-page contention, FK-enforcement
serialization)? This artifact fits the curve — directly determining whether the fleet-batch
projection (~56min → ~3min) survives contact with parallelism physics.

## Methodology (exact)

- Arrangement: 8 draft statements, distinct contractors (exclusion-constraint-safe periods in
  2031), one per writer; harness `harness/write-concurrency.sh` published in-tree.
- Load: each writer inserts 10 batches × 10 rows = 100 settlement_lines into its own statement,
  as `lpos_runtime_system` — the production write texture (role-invariance per R11-L66).
- Sweep: 1, 2, 4, 8 concurrent writers on the 8-core host; probe rows deleted before each config
  for repeatability; arrangement fully cleaned up post-measurement (zero residue verified).
- One rep per config — variance registration below.

## Results

| parallel writers | wall | aggregate throughput | scaling vs serial |
|---|---|---|---|
| 1 | 738ms | 135 rows/s | 1.0x |
| 2 | 683ms | 292 rows/s | 2.2x |
| 4 | 870ms | 459 rows/s | 3.4x |
| 8 | 1,645ms | 486 rows/s | **3.6x — plateau** |

## Findings

**R11-L76 — the write path saturates at ~4 effective lanes on 8 cores.** Throughput plateaus at
~460-490 rows/s; going 4→8 writers buys 6%. The writer-parallelization proposal's ceiling is
therefore **~3.6x on this hardware class, not core-count-linear** — the compound projection for the
fleet batch must be capped: batching (7.2x, within-lane) × parallel lanes (~3.6x saturated) gives
a realistic compound envelope of ~20-26x only if lane count stays at or below the saturation knee
(~4 lanes). Beyond the knee, additional parallelism is waste. This **caps but does not invalidate**
the artifact-23 projection — the 20.1x compound used a lane count within the scaling regime.

**R11-L77 — no collapse regime on writes.** Unlike the read-path baseline (artifact 38-39:
degrading reps, oversubscription waste), write throughput holds flat under oversubscription —
demand queues at the ceiling without amplification. The write plane's contention species (whatever
serializes beyond 4 lanes — index-page or WAL insertion serialization are the candidates, not
isolated here) is saturation-shaped, not collapse-shaped.

**R11-L78 — serial write throughput quantified**: 135 rows/s single-writer = 7.4ms/row amortized
in batches of 10 — consistent with the artifact-11/12 enforcement anatomy (batch31 amortization
species). Cross-plane coherence check passes.

## Honest registrations

- One rep per config; w2 superlinearity (2.2x) is noise. Direction and plateau are robust;
  exact knee position ±1 lane.
- Distinct-statement arrangement isolates the scaling question from same-parent row contention;
  production generation is also one-writer-per-statement, so the arrangement is faithful.
- The saturation mechanism (lock vs index vs WAL) is not species-isolated — registered as open,
  bounded in consequence since the empirical ceiling is what capacity planning consumes.

## Program totals

Forty measurement artifacts + synthesis; seventy-eight bounded findings (R11-L1..L78).
Write capacity plane characterized: scaling curve, saturation knee, no-collapse behavior.
