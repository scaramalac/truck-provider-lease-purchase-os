# Metric lane — KPI / metrics computation-path inventory

Audit target: every path that computes a metric, KPI, score, rate, median, ratio, or
aggregate presented to a user or stored as evidence. For each path: where the numbers
come from, how they are computed, and the correctness/performance questions verified
in the findings doc (`findings.md`).

Doctrine anchors: `docs/PHASE10_DATA_DICTIONARY.md`, `docs/PHASE10_ARCHITECTURE.md`,
`docs/PHASE10_ALGORITHM_LIMITATIONS_CALIBRATION.md`, migrations `0088`–`0091`
(KPI methodology + earnings-completeness CHECK), `0069`/`0070` (performance indexes).

---

## 1. Operating KPI engine (`lib/kpi.ts`)

`computeOperatingKpis(db, orgId, periodStart, periodEnd, reportingMode)` — one scalar
SQL query per metric, sequential. `validateKpiReportingPeriod` enforces calendar
alignment for monthly/quarterly/YTD modes. `CUMULATIVE_MODES` (lifetime, original
participant cohort, historical point-in-time) reset `activityStart` to `0001-01-01`,
so cumulative modes scan all event history ≤ periodEnd.

| metric_key | Query summary | Doctrine check |
|---|---|---|
| `lease_completion_rate` | `purchase_schedules` original cohorts matured ≤ periodEnd; numerator = distinct cohort with `title_transfer_completed` (child/refinance schedules mapped back via `original_purchase_schedule_id`) | matches 0088 (original cohort, verified title evidence) |
| `early_exit_rate` | original schedules with `coalesce(ci.executed_at, ps.created_at) <= periodEnd`; numerator counts `contract_outcome_type` events recorded in window; per-type breakdown | matches 0088 (mutable-status limitation documented) |
| `median_weekly_contractor_net` | `contractor_weekly_operating_records` complete rows only, `qualified_miles 2400–2700`; `percentile_cont(0.5)` of `settlement_cash − outside_expense − financing_expense − depreciation`; also computes cash-available (deducts principal+reserves) and ownership-economics (principal − depreciation) | matches 0090 (principal & refundable reserves NOT expenses; three measures kept distinct) |
| `negative_settlement_frequency` | `distinct on(contractor_id,period)` over `settlement_statements status='posted'`, prefers replacement (`corrected_statement_id is not null`) then newest; numerator `net < 0` | dedup of corrected chains correct |
| `maintenance_reserve_sufficiency` | projected obligations in window vs escrow `principal+interest` balance ≤ periodEnd; coverage % + shortfall | account-level, documented |
| `load_decline_rate` | `freight_offer_records validity_status='valid'`; numerator `outcome='declined'` | duplicates/withdrawn/unavailable excluded |
| `average_deadhead_percent` | weekly records `source_quality<>'synthetic_incomplete'`, `empty/(loaded+empty)` | synthetic-incomplete excluded |
| `time_to_ownership_months` | median months `payload.commencementDate → title_transfer_completed`, requires `final_payment_confirmed ≤ title`; days/30.4375 | matches 0088 (commencementDate, not execution date) |
| `title_administration_days` | median `title_completed − final_payment` days | lessor-controlled window only |
| `escrow_refund_cycle_days` | terminated `escrow_accounts`; `refund_status='paid'` AND lifetime transaction sum = 0 AND last `refund` txn date in window; median `final_refund − termination` | mutable-status limitation acknowledged in source_summary |
| `dispute_closure_days` | median `resolved_at − created_at` for disputes resolved in window; separate count of resolved-status rows missing `resolved_at` | event timestamps only |
| `post_title_retention_{6,12}m` | title recipients with mature cohort; numerator has `post_title_retention_Nm_verified` lifecycle event `stillOperating=true` | cohort-mature gating correct |
| `ifta_deadline_compliance` | IFTA events due in window; `filed_synthetic/completed` and `completed ≤ due` | — |
| `insurance_evidence_currency` | `contractor_compliance_records record_type='insurance'`, `status='verified'` and not expired at periodEnd | — |

`computeAndStoreKpis` (same file): sequential per-metric definition lookup +
`kpi_snapshots` upsert; on threshold breach inserts `kpi_alert_events`,
`resolveOrganizationAuthorityRecipientIds`, then per-recipient existence-check +
notification insert (N+1, small scale — see findings).

Callers: `app/(authenticated)/operating-kpis/page.tsx` (live recompute on every page
load + stored snapshot display), `lib/actions/governance.ts`
`recalculateKpiSnapshotsAction`, `scripts/simulate-lifecycle.ts`.

## 2. Performance scorecard pipeline (`lib/performance/*`)

- `scoring.ts` — pure math. `calculateMetric`: observed = num/den ×
  `standardExposureUnit`, linear interpolation target↔zeroThreshold clamped [0,100];
  nulls/`under_investigation`/`disputed`/`missing_source_data`/`excluded`/`not_applicable`
  withheld; `insufficient_exposure` when elapsed < `minimumElapsedDays`(21) or
  denominator < `minimumExposure`. `calculateComposite`: category-weighted, renormalized
  over scored categories; safety ceiling `min(raw, ceiling)`; grade bands 95/90/80/70/60;
  provisional/insufficient via coverage thresholds (85/70 defaults); bounds from
  unscored weight. Category maxPoints sum exactly to category weights (validated).
- `calculation-service.ts` — `combineRollingObservations` buckets calendar-month
  observations by `monthIndex`, applies `days0To30/31To60/61To90/days91Plus` weights to
  NUMERATOR only (weighted num / unweighted den); excluded statuses removed from both
  sides and mark `provisional`. `calculatePerformanceSnapshots` loads observations,
  groups by subject+period, per group: safety-gate query → ceiling → composite →
  snapshot insert (`on conflict do nothing`) → per-metric `performance_metric_results`
  insert (one query per metric per snapshot).
- `engine.ts` — canonical-event dedup (`mergeSourceRecordsByCanonicalKey` keeps
  highest-severity representative, flags `payload_hash` divergence) + day-grain
  `recencyWeight` (0–30/31–60/61–90/90+ all→days61To90 bucket). NOTE: `recencyWeight`
  and `weightedEventCount` are exported but **unused** outside tests — the production
  path uses the month-bucket version in `calculation-service.ts`.
- `ingestion.ts` — telematics CSV zod validation; precise location prohibited;
  personal-conveyance rows must not carry location; speed-limit confidence →
  data-quality tri-state.
- `policy-backtest.ts` — `backtestPerformancePolicyVersion`: loads ALL
  `calendar_month` observations ≤ periodEnd, combines with version recency weights,
  per-contractor safety-gate query (N+1), composite vs configured ceilings/weights;
  `comparePolicyBacktests` deltas.
- `financial-correlation.ts` — `getPerformanceProfitabilityRows`: one CTE query.
  latest rolling_90 per contractor + rolling 12-month `avg(final_score)`;
  per-category earned/max from `performance_metric_results` (unweighted across
  months — differs from snapshot's recency-weighted math); 12-month windows
  `> latest − 12mo AND ≤ latest` for settlements (fixture-only `source_type`),
  incidents, load RPM, violations, overdue; `titles` CTE is UNBOUNDED (lifetime
  count shown next to 12-month financials); `conduct` category omitted from output.
- `reports.ts` — CSV/XLSX/PDF serializers for the above rows; PDF caps at 24 rows
  and 2 MB.
- `policy-config.ts` — config validation: weights total 100, ceilings non-increasing,
  recency weights non-increasing incl. `days91Plus`, lookback 30–365.

Callers: `app/(authenticated)/performance/page.tsx` (command center; ~14 sequential
queries), `performance/analytics`, `performance/policy` (backtest compare),
`portal/performance/page.tsx` (contractor self-view: latest rolling_90 + per-metric
results + UNBOUNDED history + driver latest + coaching/disputes),
`app/api/reports/performance.{csv,xlsx,pdf}` (access-log insert then rows),
`app/api/portal/performance-report.pdf`, `scripts/performance-seed.ts` (calls
`calculatePerformanceSnapshots` for each of 4 period types),
`scripts/calculate-performance-scores.ts`.

## 3. Settlement / finance computation paths

- `lib/settlements.ts` `calculateSettlement`: BigInt integer cents; `percentOfCents`
  rounds half-up `(num + 5000)/10000`; deductions stored negative;
  `net = compensation − deductions + adjustmentCredits`; negative → `requires_review`.
- `lib/actions/settlements.ts` `createSettlementDraftAction`: prorated weekly charges
  (IRP 6500/wk, ELD 20000/mo ÷ 365×12 — matches seeded business config); tractor
  pass-through whole-weeks only; ancillary charge selection `for update of ce`
  ordered; reconciliation control totals; posting → journal batches +
  revenue-recognition entries per legal entity.
- `lib/finance/engine.ts` + `ancillary.ts` + `equipment-group.ts`: pure in-memory
  scenario model (no SQL): program splits 77%/70%, actuarial weekly financing
  allocation, IRR/NPV solvers, fixed 25% program markup, "principal is never profit".
- `app/api/reports/ancillary/route.ts`: group-by over `ancillary_service_charge_events`,
  cancelled/reversed excluded; per-entity rollup.
- `app/api/finance/profitability-pdf`: in-memory engine + controlled-export guard.

## 4. Dashboard / page-level aggregates

- `app/(authenticated)/dashboard` + `settlements`, `escrow-reserves`,
  `equipment-financing`, `portal` pages: sequential multi-query dashboards
  (7–14 queries each); tenant scoping relies on RLS (queries carry no explicit
  `organization_id=$` filter on the driving table) — consistent codebase posture,
  verified against RLS policy migrations.
- `operating-kpis/page.tsx` trend query unbounded; `portal/performance` history
  query unbounded (both grow with period count — currently small).

## 5. Migration-layer defects found during setup

- `db/migrations/0027_backup_search_path_hardening.sql`: the `alter function` DO
  loop iterates `pg_proc` rows `proowner = current_user` without `prokind='f'`,
  so it hits the citext `min(text,text)` AGGREGATE → `ERROR: "public.min" is an
  aggregate function` on PG16. Fresh-bootstrap failure (mechanically reproduced);
  workaround for the evidence DB only, file left untouched.

---

Query-plan evidence: `explain-evidence.md`. Findings (ranked, mechanically
reproduced): `findings.md`.
