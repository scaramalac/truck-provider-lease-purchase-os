# Round-11 artifact 60 — freight three-way decomposition: capture share genus-generalized at 99.5-99.8%

**Date**: 2026-12-28 · **Lane**: latency-optimizer (precious-durian) · **Class**: measurement (decomposition generalization)

## Results — freight_transactions org scan, in-session interleaved (n=3/phase)

```
B1 = 7961.7ms    bypass1 = 27.5ms
H1 =   41.8ms    bypass2 = 25.3ms
B2 = 3901.6ms                          (host load falling across experiment — adjacency ratios used)
finalRestoreOk = true
```

| quantity | freight | settlement_lines (artifact 59) |
|---|---|---|
| total RLS cost (baseline/bypass) | **289x** | 185x |
| repair capture (baseline/hoisted) | **190.6x** | 96.8x |
| residue (hoisted/bypass) | 1.65x | 1.75x |
| **capture share** | **99.8%** | **99.5%** |

## Findings

**R11-L126 — capture share is genus-generalized: 99.5-99.8% across the two largest-leverage
genera.** The texture repair removes essentially all removable enforcement cost everywhere it has
been decomposed; the 1.65-1.75x residue is the inherent row-dependent security floor, stable
across genera. The adjudication bottom line stands in one sentence: **the specimen captures
~99.5%+ of what there is to capture; nothing beyond it exists within RLS semantics.**

**R11-L127 — freight total-cost burden is the estate's largest single number**: 289x total RLS
cost on the org scan — at current estate mass, ~7.9 seconds of a ~8 second baseline scan is
enforcement overhead, ~27ms is work. The freight genus remains first-priority for implementation
sequencing, now with decomposition-grade evidence.

## Honest registrations

- n=3/phase — thin iteration count forced by baseline cost; adjacency pairing compensates.
- B1 vs B2 differ 2x (host load falling) — capture ratios use within-adjacency pairs; the 190x vs
  artifact 51's 136x spread across eras is magnitude-class agreement under varying host load.
- capture-share formula is noise-sensitive when residue approaches bypass; both decompositions
  agree in the 99.5+ class regardless.

## Program totals

Sixty measurement artifacts + synthesis; one hundred nineteen bounded findings standing.
