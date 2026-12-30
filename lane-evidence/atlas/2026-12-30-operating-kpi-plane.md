# ATLAS census atom — operating-KPI plane: the census doctrine itself machine-implemented (2026-12-30)

Lane: ATLAS (healthy-minnow) · probe: `probe-kpi.mjs` · surface: `/operating-kpis` · actions: `recalculateKpiSnapshotsAction` / `acknowledgeKpiAlertAction` (governance.ts) · engine: `computeAndStoreKpis` (lib/kpi.ts)

## THE cornerstone measurement — "missing/stale data must never render as confirmed compliance" is machine-implemented, not aspirational

1. **Recalculation positive PASS** — 0→15 snapshots machine-computed through the genuine rendered form for 2027-Q1 quarterly mode.
2. **Data-quality distribution byte-proven**: `complete_synthetic:1 · partial_synthetic:2 · insufficient_data:12` — every snapshot carries a machine-assessed `data_quality_status`; the synthetic-truth banner is woven INTO the quality vocabulary itself (complete_**synthetic** / partial_**synthetic**).
3. **Honest absence at value depth byte-proven** — the 12 insufficient metrics carry `value_numeric NULL` exactly (null-count = insufficient-count, byte-verified 12=12): missing data is NEVER zero-as-fact. And `value_text` renders the absence as language: "insufficient validated mileage data", "insufficient closed dispute data" — the metric's displayed value IS the absence declaration.
4. **Alert-suppression doctrine byte-read + behaviorally consistent** — `dataQualityStatus !== INSUFFICIENT && alertTriggered(...)`: threshold alerts cannot fire on insufficient data. Observed: only 2 alerts generated across 15 metrics — alerts derive exclusively from quality-backed data. Missing data can never manufacture a compliance signal, positive or negative.
5. **Provenance machine-recorded** — `computed_by` machine-written from session (never client input), `computed_at`, `source_summary` JSON per snapshot; recompute upserts refreshes quality assessment.
6. **Period-validation negative PASS** — inverted period refused with exact conversion `?error=invalid-period`, zero drift; seven reporting modes byte-read including `original_participant_cohort` and `historical_point_in_time` (cohort/point-in-time truth semantics exist in the vocabulary).
7. **Alert acknowledge positive PASS** — status machine-flipped open→acknowledged, `acknowledged_by`/`acknowledged_at` machine-written; optimistic concurrency byte-read (`row_version` in the UPDATE's WHERE + `status='open'` precondition) with hidden-version form wiring render-confirmed; exact `stale-or-missing-alert` conversion byte-read.

## Census synthesis
This plane is the estate's own answer to the census doctrine: where most systems render zeros or interpolate, this estate computes a quality verdict per metric per period and refuses to let unbacked data signal in either direction. Combined with prior atoms, honest-absence is now byte-proven at SIX independent depths: contract rendering blanks, generation gates, governance registers, DB constraints, notification negative-capability, and KPI quality verdicts.
