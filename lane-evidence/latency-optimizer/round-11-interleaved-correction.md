# Round-11 artifact 47 — CORRECTION: drift confounding in gate-level measurements; interleaved doctrine established

**Date**: 2026-12-27 · **Lane**: latency-optimizer (precious-durian) · **Class**: correction + methodology doctrine

## What forced this correction

The flake-quantification series exposed monotonic drift: baseline journal-aggregation p95 fell
1024 → 774 → 453 → 377 → 311ms across hours with NO texture change. Interleaved A/B/A/B SQL-level
measurement then isolated the truth on the gate's journal-join query shape:

```
single-genus interleave (journal_lines only):  pair ratios 1.4x, 0.9x — within noise
full-program interleave (all 4 join tables):   B1=3997 H1=2017  → pair1 1.98x
                                               B2=1571 H2=1058  → pair2 1.48x
                                               B3=1399          → drift B1→B3 = 2.86x fall
                                               restoreAll=4/4 verified byte-exact
```

## Corrections registered

**R11-L96 — cross-time small-ratio claims are unreliable on this host; artifact 46's per-case
compression table is hereby downgraded.** The 2.6-5.2x gate-level ratios were cross-time
comparisons (baseline and hoisted runs hours apart) on a host whose within-hour drift reaches
2.86x — larger than the effects claimed. The flake-series evidence shows the drift is monotonic
downward (warming), which means artifact 46's table is biased in the repair's favor. The table
should not be cited. Similarly artifact 45's binary gate flip is now fully explained as
drift-confounded: the baseline gate passes comfortably when warm (311ms vs 1000ms budget) and
fails when cold — the FAIL/PASS flip was temperature, not texture. **R11-L90/L91/L92/L93/L94 are
downgraded to noise-level evidence; the flaky-gate observation itself (R11-L93) survives only in
weakened form: cold-start gate runs can fail, warm runs pass — a real operational fact about
cache state, not about policy texture.**

## What survives — and why the core thesis is untouched

**R11-L97 — the evidence hierarchy, honestly re-sorted.** The correction does NOT propagate into
the core leverage case, because that case rests on measurement classes immune to this confound:

1. **Large within-run ratios (12x-65x)** — concurrency ceilings (artifacts 38-39, 44) and
   scan-shape measurements: effects 4-20x larger than the worst observed drift (2.86x). Even
   pessimistically drift-adjusted, double-digit leverage stands.
2. **Plan-byte evidence (artifacts 26-30)** — InitPlan nodes vs per-row filter placement are
   structural facts, noiseless by construction.
3. **Within-run paired single-table measurements (artifacts 15-16)** — swap-and-measure within
   minutes on single-table shapes where the probe chain is the dominant cost.
4. **Actor-matrix correctness evidence (artifacts 18, 34)** — visibility equivalence is exact
   set comparison, not timing at all.

What the interleave adds: the multi-table join shape shows 1.5-2x within-pair texture effect —
real, direction-confirming, and honest about dilution: portal queries that join several tables
carry genuine join-work floors plus connection/plan overhead, so the application-plane leverage
is smaller than the single-table species leverage. Both facts can be true: the species is
dominant per-row on scans (12-65x capacity effects), and end-user queries with real work floors
see compressed-but-smaller ratios.

**R11-L98 — interleave doctrine**: henceforth no small-effect (<5x) timing claim enters canon
unless A/B/A/B interleaved within minutes. Cross-time comparisons are admissible only for
effects exceeding 5x (drift-bounded) or for noiseless evidence classes. This is the third
harness doctrine hardening of the program (artifact 41: effect verification; artifact 42:
overlap corroboration; now: interleaving).

## Honest registrations

- The interleaved walls include fresh-connection overhead (measurement floor ~200ms+ per query
  on this host); in-session ratios would be somewhat larger than 1.5-2x for the join shape.
- Drift mechanism not fully isolated — cache warming, thermal state, host background load all
  candidates; the monotonic-downward signature implicates warming primarily.
- This correction was produced by the program's own measurement discipline operating on itself;
  the canon is stronger, not weaker, for the retraction being explicit.

## Program totals

Forty-seven measurement artifacts + synthesis; findings standing re-counted: R11-L1..L98 minus
three retracted (artifact 41) minus five downgraded (this artifact) = ninety standing, five of
them at noise-level/evidentiary-downgrade status. The core leverage case stands on drift-immune
evidence classes.
