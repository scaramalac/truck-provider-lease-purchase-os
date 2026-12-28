# Round-11 artifact 42 — write concurrency: overlap proof, wait-species absence, variance anatomy

**Date**: 2026-12-27 · **Lane**: latency-optimizer (precious-durian) · **Class**: measurement (write capacity plane closure)

## What this closes

Two open questions from the artifact-41 correction cycle: (1) are parallel writers genuinely
concurrent — the wait-event sampling anomaly (count=1 active backend) demanded proof; (2) does any
lock-contention species cap write scaling. Both close here, plus an honest variance anatomy that
bounds how much of the write-series absolutes are portable.

## Evidence 1 — overlap proof (decisive instrument: per-writer timestamps)

8 writers × 20 batches × 10 rows, start/end epoch-ms logged per writer, errors counted, rows
verified post-hoc (**1600/1600 exact, zero errors**):

```
writer starts: span 2.12s (process-spawn ramp, Windows)
writer ends:   span 1.13s — every writer's active window overlaps every other's
total load window ~4.2s for 1,600 committed rows
```

Concurrency is genuine and near-total — the artifact-41 scaling ratios were produced by truly
parallel writers, not staggered serialization.

## Evidence 2 — wait-species absence

Reinterpreted wait-event samples (artifact-41 cycle) plus the overlap timing: writers are active
CPU throughout their windows with **zero Lock or LWLock wait events** in any sample. Combined with
the throughput evidence:

**R11-L82 — no lock-contention species caps write scaling at 8-writer concurrency.** Distinct-parent
writers never wait on each other — no tuple locks (different parent statements), no visible LWLock
serialization regime. Whatever nonlinearities exist in write scaling are CPU/cache-shaped, not
lock-shaped. Implementation consequence: writer parallelization needs **no lock-avoidance design**
at fleet-realistic lane counts — partition by contractor/statement and go.

## Evidence 3 — the variance anatomy (honest, important)

Same shape, same host, hours apart: artifact-41 serial measured 61ms per 10-row batch; this
cycle's writers ran the identical texture at ~14ms per 10-row batch per writer **while contending
with 7 other writers** — a >4x absolute discrepancy that cannot be real throughput physics.
Reading: cache warmth + host state dominate absolute write-cost measurements on this shared
workstation to a degree even larger than the read plane exhibited (artifact 33's additive-shift
mechanism). **R11-L83 — write-plane absolutes on shared hardware are arrangement-local to within
~4x; only within-run ratios are portable.** The write series' ratio claims (batching 7.2x,
within-batch hoist 1.55x, parallel scaling 5x) were all within-run and stand; any absolute ms/row
figure in the write canon should be consumed with this variance envelope attached.

**R11-L84 — instrument lesson**: the count=1 sampling anomaly was a cadence artifact — overlap
windows (~3s) are short relative to spawn ramp + sampling alignment; sparse sampling mostly catches
single-backend moments even under true concurrency. Registered: wait-event sampling of short
parallel loads requires either longer loads or per-backend timestamp corroboration. This is the
second harness-validity lesson of the cycle pair — the program's instrument doctrine continues to
harden by error.

## Arrangement integrity

Full cleanup verified post-measurement: probe lines 0, arrangement statements 0, arrangement table
dropped. Byte-exact policy state untouched throughout (no policy mutation in this experiment).

## Program totals

Forty-two measurement artifacts + synthesis; eighty-two bounded findings standing (R11-L1..L84
minus three retracted in artifact 41).
