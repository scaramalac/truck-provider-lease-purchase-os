# Round-11 artifact 63 — contractor-path scan: 78-84x, and the cost anatomy tension resolved

**Date**: 2026-12-28 · **Lane**: latency-optimizer (precious-durian) · **Class**: measurement + correction (resolves R11-L132)

## The gap this closes

All prior scan measurements were management-GUC org scans or system scans. The contractor-path
scan was never measured — and R11-L132 registered a tension between scan-arithmetic per-row
cost and detail-view observations. Both close here. In-session interleaved, contractor GUC,
count-scan over freight (153,557 rows examined — RLS filtering cannot limit scan scope since
baseline quals are per-row function calls).

## Results

```
B1=3084.5ms  H1=39.5ms   pair1 = 78.1x
B2=3325.7ms  H2=39.8ms   pair2 = 83.6x   drift 0.93
finalRestoreOk = true
```

## Findings

**R11-L133 — contractor-path scan leverage 78-84x**: contractors scanning their own freight
history pay the full probe chain per examined row — and because the chain terminates in a
row-dependent contractor comparison with no earlier short-circuit available, there is no
cheap path. The contractor portal's heaviest shapes are now confirmed leverage-dominant
consistent with artifact 58's aggregation measurement (73-90x) — two independent shapes agree.

**R11-L134 — the per-row cost anatomy is now uniform and the R11-L132 tension RESOLVED**:
correct arithmetic across all measured scan paths (cost / rows-examined, where rows-examined
is the full table since baseline quals can't index-filter):

| actor path | per-row cost (baseline) | hoisted residue |
|---|---|---|
| system (short-circuit) | ~8.7µs/row | ~0.2µs/row |
| management (org scan) | ~21.3µs/row | ~0.26µs/row |
| contractor (own history) | ~20.1µs/row | ~0.26µs/row |
| settlement_lines scan | ~19.8µs/row | — |

**Universal probe-chain cost ≈ 20µs/row across non-system actor paths and across tables.**
Cross-check with the detail view (artifact 62): tens of evaluated rows × ~20µs ≈ hundreds of
µs of species cost, consistent with the measured ~0.17ms total once index/join floor costs are
counted — the tension dissolves. **Correction registered**: the ~150-200µs/row figure cited in
earlier canon narrative (mechanism summaries) was inflated arithmetic; direct measurement says
~20µs/row. No leverage ratio is affected — all ratios are direct measurements; only the
cost-anatomy narrative corrects.

**R11-L135 — actor-path cost ordering final**: system < contractor ≈ management in per-row
terms, with leverage ratios inverting that ordering (system 40-60x < contractor 78-84x <
management-org 136x) because leverage depends on both baseline cost AND residue share — the
scan matrix's magnitude ordering (R11-L116) now has its cost-anatomy foundation measured
rather than inferred.

## Program totals

Sixty-three measurement artifacts + synthesis; one hundred twenty-five bounded findings standing.
All three actor paths now have direct scan measurements; the cost model is internally consistent.
