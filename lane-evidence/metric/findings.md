# Metric lane — ranked findings (Item 1 audit evidence)

Ranked: correctness > performance > hygiene. Every finding includes a mechanical
reproduction (script output or query plan) — no claim is inference-only.

Repro artifacts: `repro/*.ts` run via `node tsx` against the lane clone;
SQL evidence in `explain-evidence.md`.

## Item 2 status — fixes landed (one commit each, pushed to integration branch)

- **C1** `b675618` — `calculateComposite` now evaluates `safety_review_required`
  before coverage thresholds; regression test pins 80% and 35% coverage with an
  active critical ceiling (`tests/unit/performance-scoring.test.ts`).
- **C2** `99fa73a` — migration 0027 `prokind='f'`; verified on a scratch PG16 db
  (citext `min`/`max` are `prokind='a'` and are skipped).
- **P3** `631e71b` — command-center 12-month windows bounded both sides
  (`> periodEnd−12mo` AND `<= periodEnd`/`+1 day`); source-contract test
  `tests/unit/performance-window-bounds.test.ts` pins every window predicate.
- **P1** `8958662` — snapshot pipeline batched: safety gates prefetched once
  per distinct period (was 1 query per group), metric rows inserted as one
  multi-row INSERT per snapshot (was ~24 single-row inserts), and a requested
  `periodEnd` now bounds the observation scan (`<=`) and combines only that
  end period (was: fetch all history → combine every end period → discard).
  Verified on the seeded fixture via scratch-clone recompute: identical output
  (768 rolling_365 snapshots / 16,896 results, md5 `225d8950…` unchanged)
  in **42.9s vs 107.2s** old code (~2.5×).
- **P2** `778b3d1` — policy-backtest gate N+1 hoisted to one scan per period
  window; smoke-verified on fixture clone (30 rows, gate ceiling preserved).
- **P4** `4e0550d` — three dashboard trend/history queries bounded via
  `desc limit` subquery + ascending re-sort (command-center trend 24 periods,
  kpi trend 60 rows, portal history 24); contract test pins the pattern.
- **H1** `fdcfced` — dead day-grain recency model in `engine.ts` marked
  `@deprecated` test-only (production model is month-grain in
  calculation-service).
- **H2** `b7fc31a` — `computeAndStoreKpis` batched: one definition prefetch,
  cached recipient resolution, single insert-select per alert with
  `NOT EXISTS` dedupe; verified 15 snapshots + idempotent notifications on
  fixture clone.

Remaining: **P5** fixture coverage gap is a *seed* concern (no
`contractor_weekly_operating_records` / `maintenance_projected_obligations`
rows) — flagged for the seed lane, not a metric-code defect.

---

## C1. Safety-gate status masked by data coverage — `ratingStatus` order bug (correctness, high)

**Where:** `lib/performance/scoring.ts` `calculateComposite`, lines ~282–288.

**Claim:** An active safety ceiling produces `rating_status='safety_review_required'`
only when coverage ≥ `standardCoveragePercent` (85). With coverage between the
provisional (70) and standard (85) thresholds, an active CRITICAL safety gate is
reported as `provisional`, hiding the safety signal from every consumer that keys on
`rating_status` (seed safety-alert insert `performance-seed.ts` ~line 885 filters
`rating_status='safety_review_required'`; command-center `safetyAlerts` count on
`app/(authenticated)/performance/page.tsx` line ~112 does the same).

**Mechanical reproduction:** `repro/safety-rating-mask.ts` — categories safety/
compliance/reliability/productivity at 95 with equipment+financial+conduct missing
(coverage 80) and `activeSafetyCeiling: 39` produced:

```json
{ "coverage": 80, "ratingStatus": "provisional", "finalScore": 39, "classification": "provisional" }
```

The score is still capped at 39, but the status conceals the gate. Doctrine says a
verified safety gate requires review regardless of data completeness; a partially
covered contractor with a critical gate currently raises **no** critical alert.

**Fix direction (Item 2):** evaluate `safety_review_required` before coverage
thresholds (or emit a distinct flag), then add a regression test with a low-coverage
+ active-gate case.

## C2. Migration 0027 fresh-bootstrap failure on PG16 (correctness, medium — outside metric scope but blocks setup)

**Where:** `db/migrations/0027_backup_search_path_hardening.sql` DO block.

**Claim:** The `alter function … set search_path` loop selects
`pg_proc` rows by `proowner = current_user` without restricting `prokind`, so it
attempts `ALTER FUNCTION` on the citext `min(text,text)` AGGREGATE and aborts with
`ERROR: "public.min" is an aggregate function`. Any fresh install on PG16 fails at
migration 27 of ~236.

**Mechanical reproduction:** running the repo's own migration runner against a clean
`lpos_metric` database on PostgreSQL 16.16 reproduced the abort; adding
`and p.prokind = 'f'` to the loop's WHERE let all remaining migrations apply.
File left untouched (evidence DB workaround was reverted).

## P1. `calculatePerformanceSnapshots` — full-table observation scan + N×M sequential inserts (performance, high)

**Where:** `lib/performance/calculation-service.ts` lines ~241–435.

**Claims:**
1. For aggregate period types (rolling_30/90/180/365, quarter, YTD, lifetime) the
   `options.periodEnd` fast path is disabled (`usePeriodEnd=false` when
   `isMonthlyAggregatePeriod`): the function loads EVERY `calendar_month`
   observation for the org, builds snapshots for EVERY distinct `period_end`,
   then discards all but the requested period at line ~279.
2. Per snapshot group: one sequential safety-gate query (lines ~317–332).
3. Per snapshot: one `performance_metric_results` insert per metric (~24) —
   sequential round trips.

**Mechanical reproduction:** the repo's own `scripts/performance-seed.ts`
(30 contractors × 12 months) ran 8 sequential `calculatePerformanceSnapshots`
calls and took **~65 minutes** on a loaded box. `pg_stat_activity` showed the
whole cost is sequential single-row `insert into performance_metric_results`
(123,904 inserts total). `explain-evidence.md`: the observation fetch alone is
**1384.8 ms** per call (re-executed 8×, nested-loop join removing 417,384
filtered rows), and each per-group safety-gate lookup costs ~25 ms → ≈142 s of
sequential gate queries per full calculation.

**Fix direction (Item 2+):** filter source rows to the window
(`period_end > periodEnd − lookback`), batch gate lookups per period via one
`in (contractor_ids)` query, and use one multi-row INSERT (`unnest`) for
metric results.

## P2. `backtestPerformancePolicyVersion` — same unbounded scan + per-contractor gate N+1 (performance, medium)

**Where:** `lib/performance/policy-backtest.ts` lines ~153–201. Loads all
`calendar_month` observations ≤ periodEnd (no lower bound — a 10-year history
would combine+discard), then one gate query per contractor row.

## P3. Inconsistent 12-month window bounds across report/dashboard queries (correctness, low)

**Where:** `lib/performance/financial-correlation.ts` uses
`x > latest − interval '12 months' AND x <= latest` (exclusive lower bound);
`app/(authenticated)/performance/page.tsx` `metricRates` (line ~125) uses the same
`>` bound while the adjacent `operational` block (lines ~132–138) uses inclusive
`>=` on `occurred_at/incident_date/inspection_date`. A record exactly 12 months
old counts toward the operational card totals but not the rate/finance rows.
Also `titles` CTE (financial-correlation line ~79–85) has NO period bound —
a lifetime count displayed beside 12-month financials — and the `conduct`
category is omitted from report output while the other six categories are shown.

## P4. Unbounded growth queries on dashboards (performance, low)

- `app/(authenticated)/operating-kpis/page.tsx` trend query — all
  `kpi_snapshots` for 5 metric keys, no period bound/limit.
- `app/portal/performance/page.tsx` history query — all rolling_90 snapshots
  per contractor, no limit.
- `app/(authenticated)/performance/page.tsx` trend — all periods per type.

Currently small (~periods × metrics) but unbounded by design.

## H1. Dead duplicate recency implementation (hygiene)

`lib/performance/engine.ts` `recencyWeight`/`weightedEventCount` implement a
day-grain 3-bucket weighting (no `days91Plus`) that is exported but referenced
only by tests; production weighting lives in `calculation-service.ts`
(month-grain, 4 buckets). Two divergent recency models invite drift.

## P5. Fixture coverage gap — three KPI queries return `insufficient_data` on the seeded fleet (testing gap)

The performance seed populates no `contractor_weekly_operating_records` and no
`maintenance_projected_obligations`, so `median_weekly_contractor_net`,
`average_deadhead_percent`, and `maintenance_reserve_sufficiency` always report
`insufficient_data` against `lpos_metric`. Their SQL paths are exercised only by
unit-test fixtures; no end-to-end scale check exists. Also observed:
`equipment_assignments` seeded 70 active rows where
`performance-pipeline.test.ts` asserts 60 — fixture drift or an outdated
expectation worth confirming in Item 2.

## H2. `computeAndStoreKpis` sequential writes (performance, low)

`lib/kpi.ts` ~lines 293–323: per-metric definition select + upsert, then per-alert
`resolveOrganizationAuthorityRecipientIds` + per-recipient existence check + insert.
Bounded today (~13 metrics) — fine at current scale.

---

### Verified non-issues (checked, not defects)

- `rolling_365` lookback: `Math.ceil(365/30)=13` is clamped to 12 by
  `Math.min(12, …)` → window = 12 calendar months ≈ 365 days
  (`repro/rolling365.ts` output: `lookbackMonths 12`, period_start
  2025-07-01 → 2026-06-30). Month-grain approximation is by design
  (architecture doc: monthly grain for rolling windows).
- `financial-correlation` strict `>` lower bound yields exactly 12 monthly
  periods (boundary month-end excluded) — consistent intent.
- `negative_settlement_frequency` corrected-statement dedup
  (`distinct on` prefers `corrected_statement_id is not null` then newest)
  matches doctrine.
- Settlement math is BigInt integer cents with explicit half-up rounding —
  no float drift possible (`lib/settlements.ts`).
- `combineRollingObservations` applies recency weight to numerator AND
  denominator, and drops unverified/excluded statuses from both — consistent
  with a recency-weighted rate.
