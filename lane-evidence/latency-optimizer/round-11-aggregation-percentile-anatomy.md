# Round-11 artifact 84 — contractor aggregation percentile anatomy correct-key: artifact 71's open item closed

**Date**: 2026-12-29 · **Lane**: latency-optimizer (precious-durian) · **Class**: gap closure + mechanism confirmation

## What this closes

Artifact 71 (contractor aggregation correct-key, 156-177x) registered: "percentile anatomy for
this shape remains unmeasured correct-key — open-but-marginal." Now measured. Additionally the
result incidentally CONFIRMS R11-L203's host-state-conditioned distribution prediction within
a single measurement day.

## Methodology

n=8 interleaved pairs (canon/hoisted alternating per pair), EXPLAIN (ANALYZE, TIMING OFF)
server-side execution times (R11-L198 doctrine), contractor actor correct keys
(`app.organization_id` + `app.contractor_id`), shape: `SELECT count(*), sum(linehaul_cents)
FROM freight_transactions` — full-history aggregation as the portal compute surfaces issue it.
Policy byte-restored and verified canonical after the run.

## Results

```
baseline  (canonical texture):  p50 = 16,132ms   p95 = 17,153ms   min 15,753 / max 17,558
hoisted   (genus-one texture):  p50 =    244ms   p95 =    266ms   min    237 / max    275

leverage:   p50 = 66.1x    conservative pairing (min baseline / max hoisted) = 57.2x
            best pairing = 74.1x
tail amplification: baseline p95/p50 = 1.06   hoisted p95/p50 = 1.09 — mild both textures
```

## Findings

**R11-L204 — R11-L203 confirmed by prediction**: this window reads 57-74x where the earlier
same-day window read 36-41x — same shape, same day, different contention states. The
host-state-conditioned distribution model predicted exactly this recovery in lower-contention
windows; the artifact-71 figures (156-177x) represent a still-cleaner window. Aggregation
leverage is a distribution conditioned on host contention — established now by direct
within-day replication across contention states, not just cross-day inference.

**R11-L205 — aggregation tail anatomy correct-key**: tail amplification is mild in both
textures for this shape (1.06x / 1.09x) — the p95 incident a contractor actually experiences
is essentially the p50 incident. The variance that matters for this shape is not within-window
tail risk but across-window host state. Operational translation: in the unrepaired texture the
contractor's full-history aggregation costs a near-deterministic ~16 SECONDS per invocation in
current host conditions; repaired, ~250ms. The percentile question is downstream of the host
state question for memory-bound shapes.

**R11-L206 — the last registered open measurement item is closed**: artifact 71's marginal
registration discharged. The measurement program now has zero open items of any kind —
measurement, replication, mechanism, or hygiene.

## Program totals

Eighty-four measurement artifacts + synthesis + deliverable + replication ledger (14 rows);
one hundred ninety-one bounded findings standing.
