# Round-11 artifact 48 — interleaved re-validation + the leverage map revision

**Date**: 2026-12-27 · **Lane**: latency-optimizer (precious-durian) · **Class**: correction + synthesis revision

## The interleaved re-validation (doctrine-mandated)

Artifact 47's interleave doctrine requires re-validating artifact 46's flagship claims. The
settlement-index-list query (the 5.2x compression claim) measured A/B/A/B with both join tables
swapped together, tight alternation:

```
B1=637  H1=547   pair1 = 1.16x
B2=565  H2=373   pair2 = 1.51x
B3=439           drift B1→B3 = 0.69 (31% fall within minutes — drift present again)
restoreOk verified byte-exact both tables (ssOk=true ctOk=true)
```

**Artifact 46's 5.2x does not survive interleaving.** The honest application-plane texture effect
on this query is **~1.2-1.5x** (somewhat higher after subtracting the fresh-connection constant,
perhaps ~1.7x — but nowhere near 5.2x).

## The mechanism insight this forces — and it's clarifying, not damaging

Why is the interleaved effect small here when single-table scan measurements showed 12-65x?
**Because a LIMIT-50 selective query was never RLS-dominated in the first place.** R11-L67 already
established the cost law — per-row probe cost scales with rows *examined*. A selective index-driven
LIMIT-50 query examines ~50 rows plus join lookups: even at 150-200µs probe cost per row that is
~10ms of RLS cost inside a wall dominated by connection, planning, join execution, and output
floor. The probe chain was never the majority of this query's cost — so compressing it cannot
compress the query much.

**R11-L99 — the leverage map revision, stated plainly**: the repair's leverage is concentrated
exactly where rows-examined is large:

| shape class | rows examined | leverage (drift-immune evidence) |
|---|---|---|
| org-wide scans / aggregations | 10^3-10^5 | **12-65x** (concurrency ceilings, scan shapes) |
| write enforcement (batch settlement generation) | every written row | **7.2x batching + pairing effects** |
| selective indexed portal queries (LIMIT n) | ~10^1-10^2 | **~1.2-1.5x — minority component** |

The portal-experience framing of the mission needs this honest revision: for a contractor opening
a paginated settlement list, the texture repair is a minor latency factor. For management running
aggregations, for the settlement-generation batch, and for *everything under concurrency*, the
repair is the difference between viable and unperformable. The case for repair does not weaken —
it sharpens: **fix the scans, the writes, and the capacity ceiling; the selective queries were
never the problem.**

**R11-L100 — the gate's budgets now read correctly**: the performance gate's portal-selective
cases were green-when-warm even unrepaired because selective queries are floor-dominated — the
gate does not measure the shapes where the species lives (no org-wide scan case exists in it).
A scan-shape gate case would be red constantly, warm or cold. Recommended gate addition registered
for product lanes: one org-wide aggregation case per hot table — cheap to add, measures the
species directly.

## Honest registrations

- Interleaved walls include fresh-connection constants (~200-300ms on this host); true in-session
  selective-query ratios are modestly higher but same magnitude class.
- Two pairs + drift check, single org — sufficient for the magnitude-class verdict; the claim
  being corrected was itself larger than any plausible refinement of this measurement.
- Artifact 46's table remains in history marked downgraded; artifact 45/46 citations elsewhere in
  canon should be read through artifact 47-48's lens. Canon corrects forward, does not rewrite.

## Program totals

Forty-eight measurement artifacts + synthesis; ninety-two findings standing (three retracted,
five downgraded). The leverage map is now drift-validated end to end — every surviving number in
it is either noiseless evidence or exceeds the demonstrated confound envelope.
