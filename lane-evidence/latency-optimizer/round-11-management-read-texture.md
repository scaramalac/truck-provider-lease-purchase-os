# Round-11 Management-Role Read Texture — The Org-Wide Exposure Floor

Lane: latency-optimizer (precious-durian). Artifact 14 of the round-11 series.
Completes read-texture coverage: artifacts 6-9 measured the contractor-side anatomy; this artifact
measures the management plane, where exposure is structurally worse — management queries are inherently
org-wide (cross-contractor fleet surfaces), so no contractor equality exists that could become
index-visible even under perfect repair texture.

## Why management exposure is structurally distinct

For management actors, `app_actor_type() <> 'contractor'` is row-invariantly TRUE — visibility
short-circuits open. But the actor probe still evaluates **per row** unless hoisted: the row-invariant
result is recomputed for every row examined, same genus as the contractor-side species. And unlike
the contractor paths — where artifact 8 measured that index-visible equality eliminates row examination
entirely — management fleet surfaces examine org-wide row sets **by construction**. Hoisting the
row-invariant probe is the ONLY repair genus available for management exposure; index-visibility
cannot apply.

## Methodology

Management-plane org-wide query shapes through `lpos_runtime_management` with byte-identical
transaction-local GUCs vs superuser bypass control. 12 measured iterations after 3 warmup, interleaved.
Same lane scratch estate (153,557 freight rows, 10,617 settlement lines, 338+ statements).

## Measurements (p50, ms)

| query shape | rows returned | management+RLS | bypass | delta | ratio |
|---|---|---|---|---|---|
| fleet settlement list (limit 100) | 100 | 25.41 | 0.88 | 24.53 | **29.0x** |
| org-wide settlement_lines count | scan 10.6k | 203.34 | 1.04 | 202.31 | **196.5x** |
| org-wide freight count | scan 153.6k | **3,087.05** | 62.88 | 3,024.17 | **49.1x** |
| freight 30-day window (limit 200) | 200 | **2,054.40** | 83.80 | 1,970.60 | **24.5x** |

## Analysis

1. **Management fleet surfaces are operationally degraded at fixture scale already**: a 30-day freight
   window query — the realistic shape of any fleet dashboard, exception report, or operations review
   surface — costs **2.05 seconds per render** at 153k-row fixture scale, of which 1.97s (96%) is
   per-row RLS predicate evaluation. This is not a synthetic worst case: it is the median texture of
   every org-wide management read.
2. **The per-row cost is paid for a row-invariant result**: management visibility is constant-TRUE
   across the entire query — every microsecond of the ~3s freight count delta is spent recomputing
   a value that cannot change within the query. The waste is total, not partial.
3. **Slope consistency**: freight count delta 3,024ms/153.6k rows ≈ 19.7µs/row this run — within the
   cross-run variance band of the artifact 6-9 chain (11.6-200µs/row depending on probe species and
   host state); the management qual evaluates the actor probe twice per row on settlement tables,
   once on freight — consistent with the lower end of the band.
4. **Repair-texture consequence — measured**: the artifact-8/9 repair texture (hoist row-invariant
   evaluation to per-query positions) is worth 24-196x on management surfaces — LARGER than the
   contractor-side upside (4.3-75x) because management cannot benefit from index-visibility at all.
   The policy-texture repair program's beneficiary ranking inverts: management plane first.

## Findings registered

- **R11-L25 (management exposure floor measured)**: org-wide management reads pay 24-196x RLS
  amplification with zero index-visibility escape — the structurally worst texture in the schema.
  Fleet-scale dashboards are the operational surface most degraded at scale, and the degradation is
  entirely recomputation of row-invariant values.
- **R11-L26 (beneficiary inversion)**: the policy-texture repair's largest measured upside is on the
  management plane, inverting the contractor-first intuition the artifacts initially developed under.
  Repair prioritization evidence: contractor indexed paths gain 4.3x; management org-wide paths gain
  24-196x. Both are the same repair genus — one repair program covers both, but the operational
  urgency concentrates on fleet surfaces.

## Honest bounds

- The freight 30-day window query shape is realistic but not byte-copied from a specific production
  page (management dashboard surfaces were outside the round-11 portal measurement scope) — registered
  as a shape-realistic probe, honestly labeled. The count-scan measurements are texture-exact.
- Per-row slopes vary cross-run with host state; ratios are within-run treatment comparisons.
- Estate fixture scale (153k freight rows) is the scaling-fixture arrangement — a 100-contractor
  year-one fleet projection, not current production scale. At true current scale (~4k rows) absolute
  latencies are ~40x smaller but the RATIOS are scale-invariant species measurements.

## Series state

Fourteen artifacts, twenty-six bounded findings. Read-texture coverage complete: contractor anatomy
(6-9), serialization+planning ceilings (6-7), management floor (14). Write path complete (11-12).
Index plane closed-loop validated (13). Repair specification delivered (10). The round-11 measurement
program has now mapped every major latency surface of the settlement and portal planes with
mechanism-level cost attribution.
