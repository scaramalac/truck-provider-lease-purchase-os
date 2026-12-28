# Round-11 Estate-Scale Write-Path Scaling — The Last Registered Surface, Measured

Lane: latency-optimizer (precious-durian). Artifact 21 of the round-11 series.
The settlement batch is fleet-scale serialized persist loops (artifact 11). This artifact measures
the two scaling questions that determine batch-generation architecture: batch-volume drift and
concurrent-writer contention.

## Experiment A — batch-volume drift (120 sequential inserts, windows of 20)

| window | p50 | max |
|---|---|---|
| inserts 0-19 | 0.72ms | 13.98ms (warmup spike) |
| inserts 20-39 | 0.60ms | 0.99ms |
| inserts 40-59 | 0.60ms | 2.12ms |
| inserts 60-79 | 0.61ms | 0.78ms |
| inserts 80-99 | 0.68ms | 2.03ms |
| inserts 100-119 | 0.58ms | 1.68ms |

**Finding R11-L40 (no batch-volume drift)**: per-insert cost is flat across batch accumulation
(0.60ms at insert 20 vs 0.58ms at insert 119) — index growth and exclusion-constraint probe costs
do not measurably degrade at estate scale. The write path's cost is purely per-row enforcement texture
(artifact 11), not volume-sensitive. Batch sizing decisions are free of drift penalties.

## Experiment B — concurrent-writer scaling (warm, 50 inserts/writer)

| writers | rows | wall | throughput | scaling efficiency |
|---|---|---|---|---|
| 1 | 50 | 34.1ms | 1,465 rows/s | 1.0 |
| 2 | 100 | 49.8ms | 2,007 rows/s | 0.69 |
| 4 | 200 | 59.3ms | 3,371 rows/s | **0.58** |

**Finding R11-L41 (write path parallelizes where reads could not)**: concurrent writers achieve
2.3x throughput at 4 writers (58% scaling efficiency) — a structural contrast with the read-path
parallelization ceiling of 1.68x at 22 ways (artifact 6, R11-L5). Mechanism: serialized single-row
inserts are round-trip-latency-bound, not CPU-saturated — overlapping writers fill the latency gaps.
Contention species (lock/index) costs the missing 42% but does not cap scaling at estate-relevant
writer counts.

**The compound architecture implication** (measurement-registered, implementation authority elsewhere):
fleet batch generation CAN parallelize across contractors with positive scaling — the artifact-11
projection (56 minutes serialized persist for a 100-contractor batch) decomposes into two independent
multipliers: batching texture (7.2x, artifact 12) × writer parallelization (2.3x at 4 writers) ≈
**16x compound write-path improvement available** — projecting ~3.5 minutes for the same fleet batch.
Projection labeled as projection; the multipliers are independently validated, their interaction
is not.

## Honest bounds

- Concurrency probe isolates lock/index contention by using distinct contractors and periods;
  real batch generation for the SAME contractor across writers would hit exclusion-constraint
  serialization — the fleet batch is naturally contractor-sharded, so this arrangement is
  production-representative.
- Writer scaling measured to 4 ways; higher writer counts unmeasured (connection-pool realities
  bound production anyway).
- Single-host loopback latencies; production network round trips would INCREASE the parallelization
  upside (more latency to overlap) while leaving throughput ratios directionally intact.

## Arrangement disposition

All inserts rolled back; zero durable writes; production RLS enforcement throughout; no policy variants.

## Series state

Twenty-one measurement artifacts plus synthesis, forty-one bounded findings. With this artifact the
last registered unmeasured surface from the round-11 mission is closed: read paths (anatomy, textures,
tails), write paths (enforcement, batching, scaling, drift), index plane (shipped + specified),
structural ceilings (parallelization, planning), CPU plane (foreclosed), cross-genus validation
(5/5), security-adjudication inputs (actor matrix). The measurement program's registered surface
is empty.
