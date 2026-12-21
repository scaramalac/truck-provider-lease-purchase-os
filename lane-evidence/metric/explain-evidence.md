# EXPLAIN (ANALYZE, BUFFERS) evidence — `lpos_metric` disposable database

Environment: portable PostgreSQL 16.16, `localhost:5432`, db `lpos_metric`,
all repo migrations applied through `0236` (migration `0027` needed the
`prokind='f'` workaround — see findings C2). Role `lpos` (table owner; runtime
roles would additionally evaluate RLS predicates, so these plans are a floor,
not a ceiling, on production cost).

Seeded fixture (`scripts/seed.ts` defaults, wall-clock ≈ 65 min on a loaded box —
the sequential-insert pipeline itself, see P1):

| object | rows | expectation |
|---|---|---|
| contractors | 35 | ≥30 ✓ |
| performance_drivers | 34 | ≥30 ✓ |
| performance_metric_observations | 16,896 | >10,000 ✓ |
| distinct period_ends | 12 (2025-12-31..2026-11-30) | ≥12 ✓ |
| performance_score_snapshots | 5,632 (768/type × 8 types) | ≥700 ✓ |
| performance_metric_results | 123,904 | >10,000 ✓ |
| settlement_statements fixture posted | 338, 0 unjournaled | 338 / 0 ✓ |
| equipment_assignments active | 70 | (test expects 60 — see note) |
| contractor_weekly_operating_records | **0** | KPI paths Q3/Q4 unexercised |
| maintenance_projected_obligations | **0** | same |

Raw plans: `explain-raw.txt`. Queries used: `explain-queries.sql`.

## Results

| # | Path | Exec time | Key plan facts |
|---|---|---|---|
| Q1 | `calculatePerformanceSnapshots` observation fetch (`period_type='calendar_month'`, whole history — runs once per period type, and `periodEnd` is ignored for aggregate types) | **1384.8 ms** | index scan → nested-loop left join materializes ALL org drivers per row: **417,384 rows removed by join filter**; incremental sort of 16,896 rows |
| Q2 | `getPerformanceProfitabilityRows` mega-CTE | **438.4 ms** | `finances` CTE re-evaluated per latest snapshot (30× seq scans of `settlement_statements`); `latest` index-only scan 146ms cold; Planning 685ms |
| Q3 | `median_weekly_contractor_net` | 0.63 ms | index scan, but table EMPTY in seed → metric unverifiable at scale |
| Q4 | `maintenance_reserve_sufficiency` | 0.36 ms | same — obligations/escrow tables empty |
| Q5 | `negative_settlement_frequency` | 1.65 ms | seq scan 338 rows + sort for distinct-on |
| Q6 | command-center operational summary | **437.5 ms** | dominated by `count(distinct(contractor_id,period_end))` over 7,920 obs (sort 873kB); seq scans on `performance_roadside_inspections`/`violations` |
| Q7 | per-group safety-gate lookup | **25.3 ms** | executed once per snapshot group: 5,632 × ~25ms ≈ **~142 s** of sequential gate queries in one seed run; plus same pattern per contractor in `policy-backtest` |
| Q8 | portal history (unbounded) | 0.27 ms | index-covered today; unbounded by design |
| Q9 | command-center snapshot list (3 correlated subqueries/row) | **129.7 ms** | SubPlan3 equipment_types ≈2.5ms×30, SubPlan2 driver_types ≈1.5ms×30 — ~95ms of the 130ms is per-row correlated work; scales linearly with contractor count |

## Interpretation

1. **Snapshot calculation is O(history) per call and O(metrics) round trips per
   snapshot.** Q1's 1.38s fetch + sort runs for every period type even when a
   single `periodEnd` is requested; each of the 5,632 groups then issues its own
   gate query (~25ms) and ~24 single-row `performance_metric_results` inserts
   (123,904 inserts total in seed). This is the mechanical basis for P1.
2. **Q2/Q6/Q9 are fine at 30 contractors** but all scale linearly; Q2's per-row
   re-evaluation of the `finances` CTE and Q9's correlated subqueries are the
   first costs to grow.
3. **Q3/Q4 KPI queries are unexercised** — the performance fixture does not
   populate `contractor_weekly_operating_records` or
   `maintenance_projected_obligations`, so `median_weekly_contractor_net`,
   `average_deadhead_percent`, and `maintenance_reserve_sufficiency` currently
   report `insufficient_data` on the seeded fleet. Their correctness can only be
   verified through `tests/unit/kpi-operating-calculations.test.ts` fixtures.
4. Q7's 25ms per-call cost on a 4-row table is inflated by cold-cache reads on
   the loaded box, but the sequential-per-group pattern is the defect regardless
   of per-call latency.
