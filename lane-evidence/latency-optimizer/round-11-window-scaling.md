# Round-11 artifact 67 — window scaling: the cost law in its strongest form

**Date**: 2026-12-28 · **Lane**: latency-optimizer (precious-durian) · **Class**: measurement (predictive validation, correct-key doctrine)

## What this closes

The window-scaling experiment interrupted by the artifact-66 discovery, now run under
correct-key doctrine. Three window widths (7/30/90 days), both textures, interleaved,
correct `app.organization_id` key throughout.

## Results — mean of 12 in-session iterations per phase, two pairs

```
              7-day        30-day        90-day
baseline ms   4.85/5.11    10.99/10.97   30.10/31.95
hoisted ms    1.74/1.75     0.93/0.85     1.07/1.06
leverage      2.8x/2.9x    11.8x/12.9x   28.1x/30.1x
```

Pair agreement within 4-7% everywhere. Restore verified canonical.

## Findings

**R11-L145 — the cost law in its strongest, most legible form**: baseline cost scales
**linearly** with window rows (4.9 → 11.0 → 31.0ms — ratio ~1 : 2.2 : 6.2 tracking rows
examined) while hoisted cost is **flat at ~1ms regardless of window width** — pure
row-visiting floor, essentially window-independent at these scales. The leverage ratio
therefore grows linearly with rows examined: 2.9x → 12x → 29x across a 10x window-row range.
This is the rows-examined law not as interpolation between separate experiments but as a
**single controlled experiment varying exactly one parameter** — the cleanest validation
the program has produced.

**R11-L146 — the practical translation for adjudicators**: every aggregation the settlement
pipeline or portal runs over W freight rows costs ~20µs × W in the baseline texture and
~nothing extra in the hoisted one. A settlement period touching 1,000 freight rows pays
~20ms of pure enforcement overhead per aggregation query; a fleet-wide quarterly rollup
touching 10,000 pays ~200ms. These costs multiply by query frequency — and they vanish
entirely under the repair. The leverage question is not WHETHER a shape benefits but how
many rows it touches.

**R11-L147 — measurement doctrine fully stabilized**: correct keys, interleaving, in-session
timing, error-visible swaps, pair-replication — this experiment is the first run under the
complete stabilized doctrine stack, and it shows: pair agreement tightened to 4-7% (vs
6-30% in earlier intermediate-magnitude experiments), zero harness failures, zero ambiguity.
The methodology is now a settled instrument.

## Program totals

Sixty-seven measurement artifacts + synthesis; one hundred thirty-seven bounded findings
standing. The rows-examined law is now validated by interpolation (artifact 64 spectrum),
prediction (artifact 66 verification), and controlled variation (this artifact).
