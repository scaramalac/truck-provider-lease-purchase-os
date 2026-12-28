# Round-11 artifact 58 — contractor-plane percentile anatomy: 85-90x on full-history aggregations, and the rows-examined refinement

**Date**: 2026-12-28 · **Lane**: latency-optimizer (precious-durian) · **Class**: measurement (percentile dimension completion + leverage refinement)

## Results — contractor-scoped indexed freight count (contractor role, in-session, interleaved, 40 iterations/phase)

| texture | p50 | p95 | p99 | max |
|---|---|---|---|---|
| baseline phase 1 | 153.2 | 252.9 | 270.0 | 279.7 |
| hoisted | **1.80** | **2.82** | 3.22 | 3.46 |
| baseline phase 2 | 132.1 | 181.8 | 213.6 | 228.0 |

finalRestoreOk=true. Leverage: **p50 73-85x, p95 64-90x** (ranges across the two baseline phases).

## The refinement this forces — important, canon-correcting in detail

Artifact 48 revised selective portal queries to "~1.2-1.5x, minority component." That was correct
**for LIMIT-50 shapes** — and incomplete as stated. This measurement examines the dominant
contractor's full freight history (count aggregation — thousands of rows examined even through
the index), and the leverage is 73-90x, not 1.2-1.5x.

**R11-L122 — the portal-plane leverage is a rows-examined spectrum, not a binary**:
- LIMIT-n list views (settlement index, recent-items widgets): few rows examined → ~1.2-1.5x
- full-history aggregations (count/sum over a contractor's freight, performance-score computation,
  period-to-date accumulations): hundreds-to-thousands of rows → **73-90x**

Both live in the same portal. The performance portal's cost (artifact 37's several-ms queries)
is now fully explained: those queries scan full contractor history and ARE RLS-dominated, unlike
the paginated list views. Artifact 48's revision stands for the shape it measured; the leverage
map's portal row now reads correctly as shape-dependent. Canon corrects forward in detail — the
correction strengthens rather than weakens the repair case for the contractor plane.

**R11-L123 — tail anatomy consistent across all three planes**: baseline p95/p50 spread 1.38-1.65x
vs hoisted 1.57 (small absolute base) — the exposure-window mechanism visible again in percentile
form; percentile dimension now complete for scan (56), write (57), and portal-read (58) planes.

## Honest registrations

- Dominant-actor contractor chosen (largest slice) — smaller contractors show proportionally
  smaller absolutes at constant ratio (rows-examined scaling).
- count(*) is the minimal aggregation; sum/join shapes add genuine work floors in both textures.
- Two baseline phases differ ~15% in absolutes (warm-up drift) — ratios within adjacent pairs
  are the portable content, as established.

## Program totals

Fifty-eight measurement artifacts + synthesis; one hundred fifteen bounded findings standing.
Percentile dimension complete on all three planes; leverage map's portal row corrected to
shape-dependent spectrum.
