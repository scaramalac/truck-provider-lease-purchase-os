# Round-11 artifact 85 — LIMIT-50 floor narrative CORRECTED UPWARD: pagination carries 19-26x, rows-examined law in pure form

**Date**: 2026-12-30 (UTC) · **Lane**: latency-optimizer (precious-durian) · **Class**: correction (supersedes artifact 48's floor classification) + replication-era verification

## What this corrects

The canon's portal spectrum carried "paginated list (LIMIT-50) | rows examined ~50 | 1.2-1.5x |
floor-bound either way" since artifact 48 (wrong-key era). Both the rows-examined figure and the
floor classification are wrong. The floor claim survived the correct-key erratum arc unchecked
because the correction program concentrated on scans and aggregations — replication-era drift
surveillance caught it now.

## Evidence — byte-level, correct-key, contractor actor, in-session server-side timing

Shape: `SELECT id, period_end, status, net_settlement_cents FROM settlement_statements
ORDER BY period_end DESC LIMIT 50` — the portal pagination shape.

```
plan bytes:  Limit → Sort (top-N heapsort) → Seq Scan on settlement_statements (actual rows=338)
             — the query examines ALL 338 rows; the sort cannot complete without filtering first

n=5 interleaved:  canon  195.6 / 169.9 / 155.7 / 269.0 / 154.0 ms
                  genus2   7.4 /   8.1 /   7.1 /  11.7 /   8.1 ms
ratios:           26.3x / 21.1x / 22.0x / 22.9x / 19.0x  — magnitude class 19-26x

contractor owns 12 of 338 statements — irrelevant to cost: rows examined is 338 either way
```

## Findings

**R11-L208 — the rows-examined fallacy in its purest form**: the "~50 rows examined" figure
confused rows RETURNED with rows EXAMINED. ORDER BY ... LIMIT without a filter-aligned access
path must evaluate the RLS chain on every row in the scan (338 here) before the sort can emit
even one row. The per-row probe cost is paid on rows examined — the law the whole canon is
built on — and the original floor classification violated it in the canon's own table. The
fallacy is exactly the one artifact 64's rows-examined law warns against; it survived because
the number was small and the direction conservative-looking. It is corrected in the honest
direction: upward.

**R11-L209 — the floor narrative narrows to detail views only**: with pagination carrying
19-26x (same magnitude class as the genus-two full scan — because it IS the full scan in
cost terms), the portal spectrum's final form sharpens further: EVERY list/scan/aggregation
surface contractors use carries leverage from high-teens to two-hundred-plus-x. Only the
detail view remains floor-bound (~1.45x) — genuinely few rows examined through the indexed
point-access path. And the pagination leverage GROWS with estate size: rows examined scales
with table cardinality while rows returned stay 50 — production estates widen this class.

**R11-L210 — replication-era verification keeps paying**: the corrected-key erratum arc
closed scan/aggregation shapes in artifacts 66-76; the floor shapes were believed not worth
re-measuring because their leverage was small. The error in that reasoning: floor status was
itself an unverified claim. "Small leverage" shapes deserve replication precisely because
their classifications rest on absence-of-cost reasoning — the most fragile kind. Program
doctrine: replication coverage must include the shapes believed cheap, not only the shapes
believed expensive.

## Program totals

Eighty-five measurement artifacts + synthesis + deliverable + replication ledger (16 rows);
one hundred ninety-five bounded findings standing. Policy byte-restored verified canonical.
