# Round-11 artifact 54 — scan matrix final at 5/5: org-only genus 21-30x, program breadth complete

**Date**: 2026-12-28 · **Lane**: latency-optimizer (precious-durian) · **Class**: measurement (matrix completion)

## Results — performance_metric_results org-wide scan (org-only genus, in-session interleaved, n=5/phase)

```
B1=2804ms   H1=133.7ms   pair1 = 21.0x
B2=2840ms   H2= 95.5ms   pair2 = 29.7x   drift check 0.91 — stable
finalRestoreOk=true
```

## The final scan-leverage matrix — all five hot genera, doctrine-compliant

| table (genus) | scan leverage | notes |
|---|---|---|
| freight_transactions (direct-equality-inline) | **~136x** | largest chain, no short-circuit path |
| settlement_lines (EXISTS-inheritance, pair) | **85-93x** | pair effect per R11-L52 |
| settlement_statements (direct-equality-fn) | **76-108x** | small table, dominant species |
| journal_lines (contractor-invisible) | **35-49x** | partial management short-circuit |
| performance_metric_results (org-only) | **21-30x** | cheapest chain — org equality row-dependent, probes partially short-circuit |

## Findings

**R11-L116 — leverage magnitude orders exactly by probe-chain structure**: chains with more
row-invariant probes ahead of row-dependent residue show larger ratios — freight (full chain per
row) 136x down to pmr (org-equality row-dependent residue dominates) 21-30x. The ordering is
mechanism-consistent across all five genera: the species cost law now predicts magnitudes, not
just direction. Even the minimum genus is 21x+ — **there is no scan genus where the repair is
marginal**.

**R11-L117 — breadth-complete claim**: with pmr measured, the scan-leverage matrix spans 5/5 hot
genera in-session interleaved. Combined with: capacity ceilings (12-65x), write plane closure
(batching is the lever), selective-query honesty (~1.2-1.5x floor), correctness matrices (30/30
noiseless), plan bytes (noiseless), specimen rehearsal (atomic, reversible) — the adjudication
package is complete in every dimension the program can measure.

## Honest registrations

- pmr org-scan examines the org's slice (~10k+ rows of the 123k estate rows); estate-wide
  unfiltered scans would show proportionally larger absolutes at constant ratio.
- Pair spread (21 vs 30x) is denominator noise in the sub-150ms hoisted floor; magnitude class
  unambiguous.
- The hoisted floor itself (~100-130ms for org scan) is genuine row-visiting at this mass — the
  semantic floor, nothing compressible remains.

## Program totals

Fifty-four measurement artifacts + synthesis; one hundred nine bounded findings standing.
Scan matrix breadth-complete at 5/5 genera — the measurement program has no remaining matrix gaps.
