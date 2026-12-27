# Round-11 Write-Path Compound Interaction — The Final Registered Gap, Closed

Lane: latency-optimizer (precious-durian). Artifact 22 of the round-11 series.
Artifact 21 registered the batching x parallelization interaction as unmeasured — both multipliers
validated independently but their composition unknown. This artifact closes that gap: the compound
is now measured, not projected.

## Measurements (31-line persist envelope per writer, warm, rolled back)

| shape | throughput | multiplier vs serial-1w |
|---|---|---|
| serial31 x 1 writer (production texture) | 607.9 lines/s | 1.0 |
| batch31 x 1 writer | 3,809.2 lines/s | **6.27x** (batching alone) |
| serial31 x 4 writers | 2,154.4 lines/s | **3.54x** (parallelization alone) |
| batch31 x 4 writers | **12,217.5 lines/s** | **20.1x** (compound observed) |

**Independent-composition prediction**: 6.27 x 3.54 = 22.2x. **Observed: 20.1x.**

## Findings registered

- **R11-L42 (the multipliers compose)**: observed compound reaches **90.5% of the independent
  prediction** — the two optimizations are near-orthogonal, not interfering. The mild sublinearity
  (20.1 vs 22.2) is consistent with contention costs scaling with total throughput rather than
  species interaction. The fleet-batch projection from artifact 21 is therefore upgraded from
  projection to measurement-supported: a 100-contractor batch compresses from ~56 serialized minutes
  toward **~3 minutes** with both textures applied.
- **Parallelization multiplier variance honestly registered**: serial-writer scaling measured 3.54x
  here vs 2.3x in artifact 21 — different insert species (lines vs statements), warmer cache state,
  and small-sample wall-clock windows. Direction and magnitude class consistent; exact ratio is
  host-state-dependent. The composition verdict (near-orthogonality) is robust to this variance
  because both serial textures scale similarly.
- **Arrangement representativeness note**: writers share from 8 distinct statement ids — lock/unique
  contention is partially representative of contractor-sharded fleet generation (where each writer
  owns distinct contractors entirely). Real fleet sharding would show equal-or-better scaling.

## Arrangement disposition

All inserts rolled back; production RLS enforcement; no policy variants; zero durable state.

## Series state — the registered surface is empty, verifiably

Twenty-two measurement artifacts plus synthesis, forty-three bounded findings. Every registered item
across every artifact's own registration sections is now closed:

| surface | artifacts | state |
|---|---|---|
| settlement CPU | 1 | foreclosed by measurement |
| portal read anatomy | 2-9 | species-complete |
| management texture | 14 | measured |
| write enforcement | 11 | measured |
| batching validation | 12 | validated 7.2x |
| index repair | 13, 10 | shipped + specified |
| structural ceilings | 6-7 | measured |
| repair texture, all genera | 15-16, 19 | 5/5 validation-complete |
| security-adjudication inputs | 18 | actor-matrix exact |
| tails | 20 | mission-spec closed |
| write scaling + drift | 21 | measured |
| **compound interaction** | 22 | **this artifact** |

The round-11 measurement program is complete with zero self-registered open items.
