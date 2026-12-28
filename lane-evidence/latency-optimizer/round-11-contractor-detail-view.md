# Round-11 artifact 62 — contractor detail view: noise-level leverage, completing the portal spectrum

**Date**: 2026-12-28 · **Lane**: latency-optimizer (precious-durian) · **Class**: measurement (negative result, mission-spec shape closure)

## The shape this closes

Mission item 2 specifies settlement-statement list/detail portal paths. The list path was
measured in artifact 48 (~1.2-1.5x, floor-dominated). The **detail view** — statements JOIN
lines for a single statement, the two-table inheritance-paired evaluation path — was the last
unmeasured portal shape. In-session interleaved, n=25/phase, atomic pair swap per R11-L52,
canonical text captured byte-exact from pg_get_expr before experimentation.

## Results — contractor detail join, medians (ms per query)

```
B1=0.17  H1=0.16  pair1 = 1.06x
B2=0.17  H2=0.15  pair2 = 1.13x   drift check 1.00
restoreCheck = t (canonical, verified)
```

## Findings

**R11-L130 — the contractor detail view carries no meaningful texture leverage (~1.1x,
noise-level).** The rows-examined law (artifact 58) predicts exactly this: a single-statement
detail join examines one statement row plus tens of lines through indexes — the probe chain
fires on dozens of rows at most, so total species cost is sub-millisecond and the query is
floor-dominated. Consistent with artifact 48's list-view finding and opposite to artifact 58's
full-history aggregation finding (73-90x). The portal leverage spectrum is now measured at all
three points:

| portal shape | rows examined | leverage |
|---|---|---|
| detail view (single statement join) | tens | **~1.1x — negligible** |
| list view (LIMIT-50 paginated) | ~50 | ~1.2-1.5x — small |
| full-history aggregation | thousands | 73-90x — dominant |

**R11-L131 — the portal verdict sharpens to its final form**: texture repair does almost nothing
for navigation shapes (list/detail browsing — what users click through page by page) and almost
everything for computation shapes (scorecards, period accumulations, any aggregation over a
contractor's history). An adjudicator weighing portal impact should weight the aggregation
shapes; the navigation shapes were never the cost center. Honest negative result, published
with the same doctrine rigor as the positive ones.

**R11-L132 — open tension registered honestly**: the detail-view total cost (~0.17ms for tens
of evaluated rows) implies per-row evaluation cost materially lower than the ~150-200µs/row
derived from scan-cost arithmetic. Candidate explanations: scan cost includes non-probe row
visiting overhead mis-attributed in the arithmetic; probe cost varies with which chain path
evaluates; or small-row-count queries hit warm cache paths scans don't. Not resolved here —
registered as a canon-level open question rather than papered over. Does not affect any leverage
ratio (those are direct measurements, not arithmetic).

## Harness discipline notes

- First run had wrong policy names (tenant_isolation vs tenant_contractor_isolation) — swaps
  silently no-opped; caught because error visibility doctrine printed SWAP-ERROR. The artifact-
  41 lesson recurring one more time; published numbers are from the corrected harness only.

## Program totals

Sixty-two measurement artifacts + synthesis; one hundred twenty-three bounded findings standing.
Mission item 2 (portal query paths, list/detail) now has every specified shape measured.
