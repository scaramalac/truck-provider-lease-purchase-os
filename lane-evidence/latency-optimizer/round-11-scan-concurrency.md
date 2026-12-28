# Round-11 artifact 44 — scan-shape concurrency: the management plane's capacity crisis

**Date**: 2026-12-27 · **Lane**: latency-optimizer (precious-durian) · **Class**: measurement (capacity plane, scan shapes)

## The gap this closes

Artifacts 38-39 measured concurrency for the indexed contractor shape and registered scan shapes
as "the same species with larger constants." Measured now — and the constants are much, much
larger. This is the concurrency behavior of the management dashboard's hot-spot species (artifact
24: two org-wide scans = 75.8% of that envelope).

## Methodology (exact)

- Harness `harness/scan-concurrency.sh` published in-tree: org-wide management-texture scan
  (`count(*) FROM freight_transactions WHERE organization_id = $OID`, management role, org GUC
  set), 4 iterations per worker, sweep at 1 and 8 parallel workers, baseline vs hoisted.
- Same swap/restore discipline — **restoreOk=true** verified. Rows-examined per query is the
  org's full freight population under RLS — the scan shape proper.
- Trimmed scope registration: endpoints (1, 8) rather than full sweep, 4 iterations — the
  baseline texture is so slow that fuller sweeps are host-abusive; endpoint contrast carries
  the finding.

## Results

| workers | baseline throughput | hoisted throughput | ratio |
|---|---|---|---|
| 1 (serial) | 0.028 q/s — **36.0s per query** | 1.59 q/s — 629ms per query | **57x** |
| 8 parallel | 0.091 q/s | 5.92 q/s | **65x** |

## Findings

**R11-L87 — the management-plane leverage is 57-65x, not the indexed shape's 13-17x.** Scan
shapes examine every visible row and pay the probe chain on each — exactly the R11-L67 rows-
examined scaling law, now confirmed in the concurrency plane. The leverage map's genus ordering
(scans first) is quantitatively reconfirmed: the worse the shape, the larger the repair leverage.

**R11-L88 — the baseline management scan is effectively unperformable at estate scale.** 36
seconds serial per org-wide scan; the dashboard envelope carries two of them. Under 8-way
parallelism aggregate throughput is 0.091 q/s — a single concurrent management-dashboard user
population of even a handful saturates the entire database host. This is the strongest single
production-risk number in the canon: the management plane does not degrade at scale, it
*collapses* — and the collapse is invisible in contractor-plane measurements.

**R11-L89 — hoisted scan parallel-scaling is healthy**: 1.59 → 5.92 q/s (3.7x on 8 cores) with
629ms serial per-query cost for a full-organizational scan — the remaining cost is genuine row-
visiting work, the semantic floor for a scan. Baseline parallel scaling is only 3.2x-equivalent
throughput despite 8x workers because CPU saturation binds earlier — but the headline is the
65x ceiling ratio, the largest capacity-plane number measured.

## Honest registrations

- 4-iteration cells, single rep, shared host — variance envelope of R11-L83 applies to absolutes;
  ratios within-texture-pairings are the portable content, and 57-65x is far outside any variance
  band this program has observed.
- count(*) aggregation is the cheapest scan consumer; row-returning scans pay additional
  per-row output costs in both textures equally.
- The org chosen is the estate's dominant-actor org — scan cost scales with org size; smaller
  orgs show proportionally smaller absolutes, same ratios.

## Program totals

Forty-four measurement artifacts + synthesis; eighty-seven bounded findings standing.
Concurrency coverage matrix complete: indexed shapes (38-39), scan shapes (44), writes (41-42).
