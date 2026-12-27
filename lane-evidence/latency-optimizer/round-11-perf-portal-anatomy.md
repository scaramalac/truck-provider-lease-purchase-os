# Round-11 Performance-Portal Anatomy — The Last Contractor Surface, and the Index-Selectivity Counterpoint

Lane: latency-optimizer (precious-durian). Artifact 37 of the round-11 series.
The performance portal (app/portal/performance/page.tsx, 7 queries) was the last un-anatomized
contractor surface — and the only one reading the 123k-row org-only genus tables. Its anatomy
carries a model-confirming counterpoint.

## Per-query anatomy (contractor runtime role, production RLS, byte-copied queries)

| rank | query | p50 | rows | share |
|---|---|---|---|---|
| 1 | driver_scores (join + correlated max subquery) | 2.41ms | 1 | 31.4% |
| 2 | metric_results (snapshot-scoped) | 1.72ms | 22 | 22.4% |
| 3 | history_24 | 1.30ms | 12 | 16.9% |
| 4 | current_snapshot | 1.23ms | 1 | 16.0% |
| 5-7 | coaching / disputes / protected_count | ~0.35ms | 0-1 | ~13% |

Composite serial envelope p50: **7.91ms**; sum of parts 7.67ms — linear composition again.

## Findings registered

- **R11-L67 (index-selectivity counterpoint — table size is irrelevant when selectivity is high)**:
  despite reading the schema's second-largest table family (123,904 metric rows / 5,632 snapshots),
  the performance envelope is the CHEAPEST surface measured (7.91ms vs home 19.6ms this session-class)
  because every query is contractor/snapshot-scoped through selective indexes — rows EXAMINED are few
  regardless of table size. This confirms the cost model's core invariant from the positive side:
  per-row RLS cost scales with rows examined, not rows present. The leverage map's focus on scan
  shapes and org-wide textures is evidence-correct — selective indexed paths are already near their
  floor even before the repair (residual upside here is the 2.7-2.9x indexed-query genus, real but
  small in absolute terms).
- **R11-L68 (correlated-max-subquery texture cost)**: the dominant query pays for a join plus a
  correlated max(period_end) subquery re-probing the snapshots table — a query-shape cost species
  independent of RLS (same texture family as R11-L46's duplicate-scan: shape-level waste visible
  only in anatomy). Small absolute magnitude; registered as the second shape-level lever the anatomy
  program surfaced.
- **Portal surface coverage complete**: home envelope (23), detail render (25), performance portal
  (this artifact), management dashboard (24) — every user-facing query surface in the tree is now
  anatomically decomposed byte-exactly with per-query attribution.

## Arrangement disposition

Read-only probes, rolled back; production RLS; byte-copied production query text; probe = most
recent estate snapshot row.

## Series state

Thirty-seven measurement artifacts plus synthesis, sixty-nine bounded findings. Surface coverage
complete; cost model validated in both directions (scan-side explosion AND selectivity-side floor);
every leverage claim in the canon now has anatomy-level evidence on every user-facing surface.
