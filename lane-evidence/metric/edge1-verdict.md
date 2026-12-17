# METRIC-EDGE-1 — mechanical verification of trailing-window synthesis divergence

Lane: metric | Date: 2026-12-17 | Verdict basis: mechanical repro on disposable synthetic DB `lpos_metric_v2` (migrated 0001→0247 at current integration tip; production code unmodified)

## Verdict: CONFIRMED — trailing-window synthesis divergence is real

`calculatePerformanceSnapshots` at current tip **materializes a rolling snapshot at a requested
periodEnd even when zero source observations exist for that end**, synthesizing it from
trailing-window observations. Pre-P1 behavior enumerated only the period ends actually present
in `performance_metric_observations`.

## Mechanical repro (exact commands)

```
createdb lpos_metric_v2   # migrated 0001..0247 with migrationFixtureDb
VERIFY_DATABASE_URL=postgres://lpos:****@127.0.0.1:5432/lpos_metric_v2 npx tsx verify-edge1.ts
```

Fixture (script: `lane-evidence/metric/verify-edge1.ts`): one org, one contractor, full policy
version + 24 metric definitions, and exactly 3 `calendar_month` observations for metric
`speeding_events_weighted`: period ends **2026-09-30, 2026-10-31, 2026-11-30** — deliberately
nothing for December.

Two runs of `calculatePerformanceSnapshots` with `periodType: 'rolling_90'`:

| run | requested periodEnd | result |
|---|---|---|
| control | `2026-11-30` (an observed end) | `snapshotsInserted: 1, metricResultsInserted: 22` at period_end `2026-11-30` |
| repro | `2026-12-31` (**zero** source observations) | `snapshotsInserted: 1, metricResultsInserted: 22` at period_end `2026-12-31` |

Materialized rolling_90 snapshot ends after both runs:

```
[{"period_end":"2026-11-30","c":"1"},{"period_end":"2026-12-31","c":"1"}]
```

The `2026-12-31` snapshot exists only because the pipeline synthesized it: its 90-day window
(2026-10-02..2026-12-31) contains only the October/November observations, i.e. it is a
trailing-window recomputation stamped at an end date with no observed data.

## Why this diverges from pre-P1

Pre-P1 the observation scan was unbounded and the set of computed period ends was derived
**from the observations themselves** — a request for `2026-12-31` with no December observations
produced snapshots only at observed ends (or none, depending on filter order), never a row
stamped `2026-12-31`. Post-P1 the requested `periodEnd` itself becomes the snapshot end and the
scan is merely bounded by it — same numeric results for any *observed* end (bit-identical hash
`225d8950…` over 768 snapshots in the P1 evidence), but a new row appears for *unobserved* ends.

## Impact assessment (measurement lane, not adjudication)

- Any caller passing the current calendar date / month-end as periodEnd (the natural dashboard
  or cron pattern) will now always get a snapshot row, even in months where the source feeds
  delivered nothing. Pre-P1 the absence of observations meant absence of a snapshot — an
  implicit data-freshness signal that is now masked.
- The snapshot content itself is not wrong: it is a truthful trailing-90-day aggregate. The
  divergence is purely about **which period_end values get materialized**.
- `snapshotsAlreadyExisting` idempotency is unaffected (re-runs still no-op via upsert).

Adjudication of whether trailing-window synthesis is the *desired* semantic belongs to the
governance stream (see `metric-interim-assignment-2026-12-16`); this lane reports the mechanism.
