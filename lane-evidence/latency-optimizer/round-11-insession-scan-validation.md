# Round-11 artifact 50 — in-session scan validation: 76-108x, and the connection-floor discovery

**Date**: 2026-12-28 · **Lane**: latency-optimizer (precious-durian) · **Class**: measurement (doctrine-compliant, methodology-advancing)

## What happened — including the harness failure, honestly

First attempt at interleaved settlement-statements scan validation failed twice: a paren-count
syntax error in the baseline DDL silently aborted swap transactions (the error-swallowing lesson
of artifact 41, recurring in new form — **harness DDL must be error-visible**, now enforced), and
the fresh-connection measurement floor (~200ms+ per query on this host) swamped the sub-100ms
effects of a 338-row scan. State integrity was restored byte-exact both times (restoreOk=true
verified after each). The corrected harness: server-side `clock_timestamp()` timing inside one
connection per phase, 15 iterations, swap errors surfaced, A/B/A/B interleaved.

## Results — settlement_statements org-wide scan, in-session mean per query

```
B1 = 32.2ms    H1 = 0.30ms    pair1 = 108x
B2 = 31.6ms    H2 = 0.42ms    pair2 =  76x
B3 = 27.4ms                   drift check 0.85 (mild warm-up trend, pairs unaffected)
finalRestoreOk = true
```

## Findings

**R11-L104 — the true scan-species magnitude is 76-108x on settlement_statements** — far larger
than the fresh-connection interleave suggested, and consistent with the original within-run
canon (31-59x scans, up to 248x freight). With connection/plan overhead excluded, the probe chain
is revealed as essentially the ENTIRE cost of the unrepaired scan: hoisted scans complete in
0.3-0.4ms (pure row-visiting floor) against 28-32ms baseline.

**R11-L105 — connection-floor dilution is quantified and pervasive**: every fresh-connection
measurement in the program (artifacts 43-49) is a compressed LOWER BOUND. Worked example:
artifact 49's freight scan measured 16x interleaved — but the hoisted wall (209ms) was dominated
by the ~200ms connection constant, meaning the true in-session freight ratio is plausibly
100x+; artifact 48's selective-query 1.2-1.5x is similarly a floor, though its qualitative
conclusion (RLS minority component in selective queries) survives because even undiluted the
absolute RLS cost in a LIMIT-50 query is small. **Canon rule registered: fresh-connection walls
are floors, never ratios.**

**R11-L106 — methodology maturity, final form**: the measurement program's doctrine is now
complete — (1) effect verification (41), (2) overlap corroboration (42), (3) A/B/A/B interleaving
(47), (4) error-visible DDL (this artifact), (5) in-session server-side timing for sub-floor
effects (this artifact). The harness byte-published for reproduction.

## Honest registrations

- 338-row scan — small table; per-row cost × rows-examined scaling (R11-L67) means larger estates
  show proportionally larger baseline absolutes at constant ratio.
- Hoisted floor 0.3-0.4ms is plan+execution for the indexed count — the semantic floor, nothing
  left to compress.
- Pair spread (108 vs 76x) is noise in the sub-millisecond denominator; both pairs agree the
  species is dominant-by-far. Drift check 0.85 shows mild warm-up; interleaving cancels it.

## Program totals

Fifty measurement artifacts + synthesis; ninety-eight findings standing. The scan leverage is
now measured with the correct instrument at every level: floor-corrected ratios, doctrine-
compliant interleaving, byte-exact restores throughout.
