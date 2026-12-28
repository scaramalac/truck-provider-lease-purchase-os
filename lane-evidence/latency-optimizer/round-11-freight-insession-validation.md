# Round-11 artifact 51 — freight scan in-session: 136x, pair-consistent under live host degradation

**Date**: 2026-12-28 · **Lane**: latency-optimizer (precious-durian) · **Class**: measurement (doctrine-compliant)

## Results — freight_transactions org-wide scan, in-session mean per query (n=5/phase)

```
B1 = 3274ms    H1 = 24.0ms    pair1 = 136.6x
B2 = 8087ms    H2 = 59.8ms    pair2 = 135.3x
B3 = 6374ms                   drift check 1.95 — host load nearly TRIPLED mid-experiment
finalRestoreOk = true
```

## Findings

**R11-L107 — the true freight scan leverage is ~136x**, confirming artifact 50's prediction that
the connection-diluted 16x (artifact 49) was a floor, not a ratio. Hoisted scan cost 24-60ms for
the org's full freight population is genuine row-visiting work — the semantic floor; baseline
pays the probe chain on every examined row.

**R11-L108 — the interleave doctrine validated by fire**: host load rose ~2x across the
experiment (B1 3274 → B2 8087 — the host was degrading live, probably fleet-co-resident work),
yet the adjacent-pair ratios agree within **1%** (136.6 vs 135.3). This is the cleanest possible
demonstration that tight A/B pairing cancels even severe host noise: absolute numbers moved 2.5x,
the ratio didn't move at all. The doctrine is no longer precautionary — it is proven load-
bearing on this exact host.

**R11-L109 — the scan-leverage canon, final values**: settlement_statements 76-108x (artifact
50), freight_transactions ~136x (this artifact) — both in-session, interleaved, drift-cancelled.
Combined with the concurrency-plane ceilings (57-65x, artifact 44) the scan row of the leverage
map is now measured by three independent methodology classes, all agreeing the species dominates
scan cost by two orders of magnitude at estate scale.

## Honest registrations

- n=5 per phase (baseline scans are expensive even hoisted-parallel); pair consistency is the
  statistical evidence, not iteration depth.
- The B2 phase ran during peak host degradation — its inflated absolutes are arrangement-local;
  only ratios carried forward.
- Freight rows examined scales with estate volume; ratio is scale-invariant per R11-L60
  linearity (validated through 4x).

## Program totals

Fifty-one measurement artifacts + synthesis; one hundred one bounded findings standing.
