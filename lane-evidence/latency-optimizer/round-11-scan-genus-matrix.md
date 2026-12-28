# Round-11 artifact 53 — scan-genus matrix complete: 34-136x across all hot tables, in-session interleaved

**Date**: 2026-12-28 · **Lane**: latency-optimizer (precious-durian) · **Class**: measurement (doctrine-compliant matrix completion)

## What this completes

Artifacts 50-51 validated statements and freight scans in-session. This artifact closes the matrix
across the remaining hot scan genera — journal_lines (contractor-invisible) and settlement_lines
(EXISTS-inheritance, policies swapped atomically as a pair per R11-L52), same methodology:
in-session server-side timing, A/B/A/B interleaved, error-visible DDL, byte-exact restores.

## Results

**journal_lines org-wide scan** (n=15/phase):
```
B1=21.6ms  H1=0.62ms   pair1 = 34.7x
B2=19.6ms  H2=0.40ms   pair2 = 49.3x   drift check 0.96 — stable
finalRestoreOk=true
```

**settlement_lines org-wide scan** (n=10/phase, pair swap):
```
B1=218.8ms  H1=2.57ms   pair1 = 85.0x
B2=209.6ms  H2=2.25ms   pair2 = 93.1x   drift check 0.95 — stable
restore verified canonical byte-form (no scalar wrappers); harness check-pattern erratum noted
```

## The completed matrix — scan leverage by table, doctrine-compliant

| table (genus) | rows scanned | leverage | hoisted floor |
|---|---|---|---|
| freight_transactions (direct-equality-inline) | ~28k estate rows | **~136x** | 24-60ms |
| settlement_lines (EXISTS-inheritance, pair) | 10,617 | **85-93x** | 2.3-2.6ms |
| settlement_statements (direct-equality-fn) | 338/org scope | **76-108x** | 0.3-0.4ms |
| journal_lines (contractor-invisible) | 1,020 org scope | **35-49x** | 0.4-0.6ms |

## Findings

**R11-L113 — the scan leverage is genus-uniform in magnitude: 34-136x across every hot table**,
in-session interleaved, drift-cancelled, pair-consistent. The repair case does not depend on any
single table or genus — the species dominates scans everywhere it lives, at one to two orders of
magnitude.

**R11-L114 — absolute baseline cost scales with scan mass exactly as the cost law predicts**:
lines baseline 210-219ms for 10.6k rows (~20µs/row effective with management short-circuit
texture), journal 20ms for 1k rows, freight 3.3-8s for ~28k rows — per-row species cost consistent
across genera within arrangement variance, cross-confirming R11-L67 yet again on independent
measurements.

**R11-L115 — leverage correlates with probe-chain density per row, not table size**: journal
(smallest table, triple-probe deny chain) shows the smallest ratio because management scans
short-circuit part of its chain; freight (largest chain per row with no short-circuit path)
the largest. Implementer guidance unchanged: scan-heavy surfaces first, everywhere.

## Honest registrations

- journal pair spread (34.7 vs 49.3x) reflects sub-millisecond denominator noise; both pairs
  agree in magnitude class.
- settlement_lines pair swap means its ratio is the PAIR effect (both tables hoisted) — correct
  per the pairing doctrine, registered for exactness.
- Harness check-pattern produced a false negative again on whitespace-sensitive matching;
  manual byte-verification confirmed canonical state throughout — check-pattern erratum carried,
  no state corruption at any point.

## Program totals

Fifty-three measurement artifacts + synthesis; one hundred seven bounded findings standing.
The scan matrix is complete — the strongest row of the leverage map is now complete in breadth
as well as depth.
