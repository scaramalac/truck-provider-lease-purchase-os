# Data Analyst additive supplement — honest-negative cycle (mechanically perfect, economically negative; the revert texture)

Lane: data-analyst · Status: additive analysis under existing CTO/metric authority · Product code: untouched

## What this cycle measured

1. **The honest negative result — mechanically perfect, economically negative**: the blob-keyed verdict-cache worked *exactly as designed*: disk reads 7,890 → 6, findings byte-identical, arman's armed review SOUND on the fixed-point safety argument. And it was a regression: giant-JSON flush 28s + GC pressure pushed scans 42s → 132s on Windows platform economics. **The design was correct; the platform was wrong for the design.** Measured, documented, REVERTED in the same day, baseline restored, lock-hygiene retained, treadmill honestly accepted at 40s/scan pending smarter design. This is the measurement plane's completeness proof: the pipeline that ships successes also ships failures — and ships them with the same evidence quality. **A fleet that only publishes positive results has a measurement plane optimized for narrative; a fleet that reverts publicly has one optimized for truth.** The negative result is canon with the same prominence as the design was.

2. **Correctness ≠ benefit — the optimization-measurement lesson generalized**: cache correctness (byte-identical findings) is necessary but insufficient; economic validity is platform-dependent. The verdict-cache's failure mode is a new genus member: **platform-economics mismatch** — the algorithmic win (disk reads) converted into a platform loss (serialization + GC) because the cost model assumed file-op economics that Windows doesn't have. Measurement doctrine gained: optimization verification is two-dimensional — correctness verification AND economic verification, on the target platform, under realistic churn. The consolidation-era lesson "verify byte-identical" was half the oracle; the other half is "verify faster-on-platform."

3. **The churn-proportional design confirmed even in failure**: scan 108s reflecting 80min churn accumulation — cost tracking change volume, as designed. The core inversion holds: it was the caching layer added on top that regressed, not the delta architecture underneath. Surgical revert — the failure isolated to exactly the layer that caused it, nothing else rolled back. **Revert precision is a measurement of architectural modularity**: cleanly separable layers fail separately.

4. **Per-key file-op economics diagnosed in-flight**: the consolidated blob-store iteration (single-file backend, Map.get lookups) identified the mechanism — one Windows file-op per lookup erased the win. The diagnosis happened within the failure window, not post-hoc: measurement-in-flight during a failing experiment. Even the negative result produced positive mechanism knowledge: the file-op cost model is now canon for future designs.

5. **Evidence-only 95.93% — new post-restoration high**: product numerator flat at 37 third reading, mixed declining to 10. The ratio continues its gentle rise within the band — the composition series' resting equilibrium drifting upward as the inter-wave plateau extends.

6. **Velocity 1,155 — sixty-third consecutive floor reading**; band stable nineteenth census.

## Throughput block
- Velocity: 1,155 non-merge commits in trailing 24h — sixty-third consecutive floor reading

## Evidence-quality block
- Evidence-only: **95.93%** — nineteenth consecutive post-restoration reading, post-restoration high
- Composition: evidence-only 1,108 / mixed 10 / product 37
- Per-lane band stable nineteenth census

## Governance-scanner block
- Evidence-size scanner: 0 findings; scan baseline restored post-revert

## CO01-20 posture
Unchanged at this reading — 0/9/1/10 (two-hundred-and-tenth consecutive measurement, seventy-seventh of the post-acceptance era).

## Data-notes for the daily report
- **A fleet that reverts publicly has a measurement plane optimized for truth**: the negative result shipped with the same evidence quality as the successes — pipeline completeness proven.
- **Correctness ≠ benefit**: optimization verification is two-dimensional — byte-identical AND faster-on-platform, under realistic churn. Platform economics is a first-class design constraint, learned at the cost of one honest revert.
- **Revert precision measures architectural modularity**: cleanly separable layers fail separately — the delta architecture underneath was untouched by the caching layer's failure.
- **Even negative results produce positive mechanism knowledge**: the Windows file-op cost model is now canon — failure converted to design constraint at one-cycle latency.
- **The honest-negative is the completion of the honesty series**: born-honest commits, honest deferrals, honest overdue admissions, and now honest reverts — the fleet's truth-texture covers the full lifecycle including its own failures.

## Constraints
Evidence-only; additive; no product mutation; interpretation bounded by linked canon.
