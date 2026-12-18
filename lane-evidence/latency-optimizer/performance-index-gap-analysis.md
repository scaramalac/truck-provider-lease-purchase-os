# Performance-intelligence index-gap follow-up

**Date:** 2026-12-17  
**Lane:** Latency Optimizer / `precious-durian`  
**Code surface analyzed:** `63947179c8d83b216c442c0197e28e86253c341b` (`63947179`). At audit time this was an ancestor of `origin/devin/phase11-ancillary-election-consent`; the integration branch had advanced only through lane-evidence commits, with zero `app/`, `lib/`, `db/`, `scripts/`, `tests/`, or `.github/` diff from this surface.  
**Freeze posture:** design-only. This note proposes no product, migration, workflow, script, or test landing during the CTO hard-freeze window.

## 1. Executive verdict

The Phase-10 performance-intelligence schema is indexed primarily for **subject-centric drill-downs** (`organization → contractor/driver → time`). That is a sound baseline for portal and snapshot-detail evidence, but it does not match several dominant query families that were added on top of it:

1. **Fleet-wide score-period reads** filter by `(organization_id,subject_type,period_type)` and often aggregate/order by `period_end`; the explicit snapshot btree omits `period_type`, while the uniqueness btrees place contractor/driver/policy-version columns before it.
2. **Calculation/backtest observation scans** filter first by `period_type` and then optionally by subject; the existing observation btree starts with subject columns and places `period_type` after nullable contractor/driver columns.
3. **Operations and analytics surfaces are org-wide recency/reporting queries**, while canonical events, inspections, telematics, load offers, equipment incidents, and obligations only have contractor/equipment-first time indexes.
4. Several low-volume detail tables (`safety_gates`, `coaching_plans`, `data_quality_assessments`, `ingestion_runs`) have no explicit secondary index at all. These are not first-patch emergencies, but they are clear static gaps if their row counts grow.

This is not an integration regression: no later migration removed these indexes. It is an original schema/query-shape mismatch exposed by the integrated performance surfaces.

> **Measurement reconciliation update:** `performance-index-measurement-reconciliation.md` supersedes the priority ordering in this note where they conflict. Measured PG16 evidence shows that PostgreSQL already uses the existing observation and snapshot-uniqueness btrees on key paths; the first confirmed performance costs are structural write round trips, join fan-out, scan breadth, and correlated subqueries. Treat the matrix below as a static candidate map, not as proof that every mismatched path needs an index.

## 2. Existing performance-index baseline

Relevant explicit indexes:

- `performance_drivers(organization_id,contractor_id,status)` at `db/migrations/0098_performance_intelligence_foundation.sql:757`.
- Subject/time indexes for canonical events, exposure, inspections, telematics, load offers, availability, equipment incidents, obligations, snapshots, metric results, and disputes at `db/migrations/0098_performance_intelligence_foundation.sql:758-769`.
- A plain snapshot uniqueness btree `(organization_id,subject_type,contractor_id,driver_id,policy_version_id,period_type,period_start,period_end)` implied by the table constraint at `db/migrations/0098_performance_intelligence_foundation.sql:568`; because nullable driver_id participates in that plain constraint, the later nullsafe expression index was added at `db/migrations/0099_performance_schema_refinements.sql:58-68`.
- Nullsafe unique expression indexes for drivers, exposure, and snapshots at `db/migrations/0099_performance_schema_refinements.sql:44-68`.
- `performance_metric_observations` nullsafe unique key at `db/migrations/0100_performance_metric_observations.sql:32-43` and btree `(organization_id,subject_type,contractor_id,driver_id,period_type,period_end)` at `db/migrations/0100_performance_metric_observations.sql:45-46`.
- `performance_alert_events(organization_id,status,severity,last_detected_at)` at `db/migrations/0104_performance_alerting.sql:46`.

Important absence evidence: the foundation table definitions for `performance_safety_gates` (`db/migrations/0098_performance_intelligence_foundation.sql:492-516`), `performance_data_quality_assessments` (`db/migrations/0098_performance_intelligence_foundation.sql:607-623`), `performance_coaching_plans` (`db/migrations/0098_performance_intelligence_foundation.sql:659-683`), and `performance_ingestion_runs` (`db/migrations/0098_performance_intelligence_foundation.sql:685-704`) define only identity/tenant uniqueness; the explicit index block at `db/migrations/0098_performance_intelligence_foundation.sql:756-769` contains no secondary indexes for them. I also searched the integrated migration chain for later `CREATE INDEX`/`DROP INDEX` statements naming the performance hot tables; the only later performance-index DDL found was the 0099 nullsafe uniqueness batch (`db/migrations/0099_performance_schema_refinements.sql:44-68`), the 0100 metric-observation unique/read indexes (`db/migrations/0100_performance_metric_observations.sql:32-46`), and the 0104 alert-event btree (`db/migrations/0104_performance_alerting.sql:46`), with no performance-index drops.

## 3. Query-pattern matrix

### 3.1 Score snapshots and fleet command center

| Query | Shape | Existing coverage | Verdict |
|---|---|---|---|
| latest period, `app/(authenticated)/performance/page.tsx:83` | org + subject + period_type; `max(period_end)` | `performance_snapshots_subject_idx` at `db/migrations/0098_performance_intelligence_foundation.sql:767` supports only org+subject prefix; the uniqueness btrees at `db/migrations/0098_performance_intelligence_foundation.sql:568` and `db/migrations/0099_performance_schema_refinements.sql:58-68` also interpose contractor/driver/policy-version before period_type/period_end | **partial; fleet-scale gap** |
| selected-period snapshot list, `app/(authenticated)/performance/page.tsx:91-94` | org + subject + period_type + exact period_end, then final-score/legal-name sort | static shape mismatch versus the explicit subject btree, but measured PG16 evidence shows the planner using the plain snapshot uniqueness btree with contractor/period_type/period_end in the index condition | **static partial; not a proven index bottleneck** |
| 24-period trend, `app/(authenticated)/performance/page.tsx:104-109` | org + subject + period_type, group/order period_end | same | **partial; scans all period types for the subject class** |
| safety count, `app/(authenticated)/performance/page.tsx:114` | same exact-period shape plus rating-status residual | same | **partial** |
| distinct period list, `app/(authenticated)/performance/page.tsx:115` | org + subject + period_type order period_end desc limit 12 | same | **partial** |
| movement window function, `app/(authenticated)/performance/page.tsx:116-121` | org + subject + period_type + period_end upper bound, partitioned by contractor over period_end | same | **partial; ordering cannot come from index across contractors** |
| rated-driver count, `app/(authenticated)/performance/page.tsx:123` | org + driver subject + period_type + exact period_end | same | **partial** |
| profitability latest/ranked snapshots, `lib/performance/financial-correlation.ts:30-41` | org + contractor subject + rolling_90 + rolling 12-month period_end range; row_number per contractor | same | **partial; multiplies through analytics** |
| contractor portal current/history/driver rows, `app/portal/performance/page.tsx:19`, `app/portal/performance/page.tsx:24`, `app/portal/performance/page.tsx:28-30` | org + contractor + subject + rolling_90, ordered/latest period_end | contractor-leading existing btree is useful at portal scale; period_type is not an index column | **mostly covered at contractor scale** |
| snapshot-detail history, `app/(authenticated)/performance/snapshots/[snapshotId]/page.tsx:36-38` | org + subject + contractor + `coalesce(driver_id::text,'')` + period_type order period_end | expression does not match either the plain nullable-driver btree or the uuid-based nullsafe unique expression at `db/migrations/0099_performance_schema_refinements.sql:58-68` | **query rewrite before index design** |
| category rows by snapshot ids, `app/(authenticated)/performance/page.tsx:97-102` | org + `snapshot_id = any(...)` group category | exact `(organization_id,snapshot_id,category_code)` at `db/migrations/0098_performance_intelligence_foundation.sql:768` | **covered** |
| snapshot metric detail, `app/(authenticated)/performance/snapshots/[snapshotId]/page.tsx:33-35` and portal metric detail `app/portal/performance/page.tsx:21-23` | org + exact snapshot, order category/metric | exact snapshot-leading index; metric_code ordering residual | **covered enough for bounded detail rows** |

**Design direction:** do not blindly add a second wide snapshot btree, and do not treat this reshape as proven by static shape alone. If exact current plans show a real latest/trend/movement scan problem, benchmark replacing `performance_snapshots_subject_idx` with:

```sql
(organization_id, subject_type, period_type, contractor_id, driver_id, period_end)
```

That shape preserves contractor/driver drill-down selectivity while making `period_type` part of the equality prefix. If planner evidence shows fleet trend/latest-period queries still dominate, evaluate a narrower complementary `(organization_id,subject_type,period_type,period_end)` index rather than another wide subject index. Include columns only after measuring index-only-scan benefit and write amplification. Because the plain uniqueness btree and nullsafe expression uniqueness btree already overlap heavily, any post-freeze migration should also evaluate index/constraint consolidation; adding a third wide snapshot index without retiring or reshaping redundant coverage could impose unnecessary write cost.

### 3.2 Metric observations, calculation, and policy backtest

| Query | Shape | Existing coverage | Verdict |
|---|---|---|---|
| calculation source observations, `lib/performance/calculation-service.ts:255-270` | org + source `period_type`, optional period_end bound/equality and optional subject, ordered by subject/contractor/driver/period_end/metric | observation btree at `db/migrations/0100_performance_metric_observations.sql:45-46` starts org/subject/contractor/driver, so period_type is not a leftmost equality column; measured PG16 evidence nevertheless shows the planner using this btree with org+period_type in the index condition | **shape mismatch; not proven uncovered** |
| trailing-window aggregation contract, `lib/performance/calculation-service.ts:252-283` | rolling/quarter/YTD/lifetime periods read source `calendar_month` observations up to requested end | same as above; point-in-time rolling scans currently lack a lower bound even though rolling windows are capped at 12 months | **scan-breadth rewrite before index proof** |
| seed-time repeated calculations, `scripts/performance-seed.ts:1333-1337` | calls `calculatePerformanceSnapshots` for eight period types serially | each call repeats an observation scan | **structural multiplier, not solely an index problem** |
| backtest latest month, `lib/performance/policy-backtest.ts:139-145` | org + subject + calendar_month max period_end | existing index uses org+subject prefix, but period_type remains after contractor/driver | **partial** |
| backtest rolling source scan, `lib/performance/policy-backtest.ts:148-155` | org + subject + calendar_month + unbounded period_end upper bound across contractors | same shape mismatch; scan is broader than the capped rolling window it later combines | **scan-breadth rewrite before index proof** |
| active policy selection, `lib/performance/calculation-service.ts:219-224` | org + approved statuses, ordered effective_from/version desc limit 1 | policy-version table has only `(organization_id,policy_id,version_number)` uniqueness visible at `db/migrations/0098_performance_intelligence_foundation.sql:74-76` | **uncovered but low priority; tiny configuration table** |
| metric definitions, `lib/performance/calculation-service.ts:229-234` and backtest `lib/performance/policy-backtest.ts:114-118` | org + exact policy_version + enabled, ordered display/metric | `(organization_id,policy_version_id,metric_code)` uniqueness at `db/migrations/0098_performance_intelligence_foundation.sql:99-101` supports equality prefix | **covered enough at configuration scale** |
| safety-gate windows in calculation, `lib/performance/calculation-service.ts:302-307`; backtest `lib/performance/policy-backtest.ts:178-183` | org + activated_at upper bound + resolved/open overlap | no safety-gates secondary index in foundation index block | **uncovered; probably low cardinality** |

**Design direction:** benchmark replacing or complementing `performance_metric_observations_subject_period_idx` with one of two intentionally different shapes:

```sql
-- grouping/order-shaped for calculatePerformanceSnapshots
(organization_id, period_type, subject_type, contractor_id, driver_id, period_end, metric_code)

-- range-first shaped for bounded rolling/backtest windows
(organization_id, period_type, period_end, subject_type, contractor_id, driver_id, metric_code)
```

The first matches the calculation scan ordering at `lib/performance/calculation-service.ts:255-270`; the second is more selective for bounded period_end windows but requires a sort for the calculation grouping order. Do not choose between them, or decide whether both are justified, without planner evidence. The existing unique nullsafe expression key at `db/migrations/0100_performance_metric_observations.sql:32-43` remains a correctness constraint and should not be conflated with read-path indexing.

**Semantic coupling:** the command-center aggregate at `app/(authenticated)/performance/page.tsx:124-130` filters observations by org/subject/applicable/period_end/metric but **does not constrain `period_type`**. The schema treats period_type as part of the observation identity (`db/migrations/0100_performance_metric_observations.sql:38-40`). If non-calendar observations are ever materialized, this query can mix grains as well as defeat a period-type-leading index. Post-freeze, first clarify/rewrite the intended period grain; do not index around an ambiguous predicate.

### 3.3 Operations-page org-wide recency feeds

The operations page executes multiple independent org-wide feeds inside one server render at `app/(authenticated)/performance/operations/page.tsx:26-82`. These are not subject drill-downs; contractor/driver-first indexes are therefore mostly the wrong leading shape. The awaits are also serial, so even perfect indexing would leave a query-batching/fan-out cost that must be measured separately.

| Query | Shape | Existing coverage | Verdict |
|---|---|---|---|
| violations feed, `app/(authenticated)/performance/operations/page.tsx:30-36` | org-wide violations ordered by parent inspection_date desc, violation created_at desc limit 80 | inspection time index is `(org,contractor,driver,inspection_date)` at `db/migrations/0098_performance_intelligence_foundation.sql:761`; violation uniqueness is inspection/code/description at `db/migrations/0098_performance_intelligence_foundation.sql:260` | **uncovered org-wide recency gap** |
| telematics feed, `app/(authenticated)/performance/operations/page.tsx:39-42` | org order occurred_at desc limit 80 | `(org,contractor,driver,occurred_at)` at `db/migrations/0098_performance_intelligence_foundation.sql:762` | **uncovered org-wide recency gap** |
| load-offer feed, `app/(authenticated)/performance/operations/page.tsx:43-47` | org order offered_at desc limit 100 | `(org,contractor,driver,offered_at)` at `db/migrations/0098_performance_intelligence_foundation.sql:763` | **uncovered org-wide recency gap** |
| equipment feed, `app/(authenticated)/performance/operations/page.tsx:51-55` | org order incident_date desc limit 80 | `(org,contractor,equipment_unit,incident_date)` at `db/migrations/0098_performance_intelligence_foundation.sql:765` | **uncovered org-wide recency gap** |
| complaints feed, `app/(authenticated)/performance/operations/page.tsx:56-60` | org order complaint_date desc limit 80 | no complaint btree in `db/migrations/0098_performance_intelligence_foundation.sql:756-769`; only tenant/id uniqueness at `db/migrations/0098_performance_intelligence_foundation.sql:418` | **uncovered** |
| compliance feed, `app/(authenticated)/performance/operations/page.tsx:61-65` | org order due_at desc nulls last limit 100 | no compliance-record btree in `db/migrations/0098_performance_intelligence_foundation.sql:756-769`; only tenant/id uniqueness at `db/migrations/0098_performance_intelligence_foundation.sql:487` | **uncovered** |
| obligations feed, `app/(authenticated)/performance/operations/page.tsx:66-70` | org order due_date desc limit 100 | `(org,contractor,due_date,status)` at `db/migrations/0098_performance_intelligence_foundation.sql:766` | **uncovered org-wide recency gap** |
| availability aggregate, `app/(authenticated)/performance/operations/page.tsx:48-50` | org-wide group by status/scoring_treatment, count distinct contractors | `(org,contractor,driver,availability_date)` at `db/migrations/0098_performance_intelligence_foundation.sql:764` is not grouping-shaped | **structural aggregate; measure before indexing** |
| counts block, `app/(authenticated)/performance/operations/page.tsx:71-80` | seven org-wide filtered count subqueries | mixed; most filter status/attribution columns after contractor-first indexes or no index | **selective partial-index candidates only after cardinality evidence** |

**Measurement closure 2026-12-18:** `performance-operations-feeds-measurement-2026-12-18.md` measured the three hot feeds (compliance 286-528ms/17,028 hits, obligations 180-316ms/8,671, loads 227-267ms/8,386 — violations ~35ms and telematics ~36ms moderate, remainder cheap) with exact production query texts under runtime RLS. Org-time indexes are **measured-rejected**: the planner does not select candidates even after ANALYZE (ratio 1.0x, identical plans) because the dominant cost is join-multiplication before the limit, not scan/sort. The correct structural fix is the limit-first join-deferral rewrite (measured 5-6x compliance / ~3x obligations / 1.4-2x loads, exact row-equivalence on high-cardinality orderings). Two additional findings: (a) the compliance feed carries a pre-existing tie-straddling nondeterminism defect at the limit boundary (same defect class as backtest evidence ordering — tie-breaker patch contract recorded); (b) the page executes all feeds as serial awaits in one `withDbContext` callback, so parallel fan-out is an unexploited ~1.7-2x orthogonal lever. The org-time verdicts below are therefore superseded for obligations/complaints/compliance/load-offer recency; index hypotheses survive only as scale-dependent reopenings for the rewritten shapes.

**Design direction:** measure a small org-time recency batch before considering broader status indexes:

```sql
performance_roadside_inspections(organization_id, inspection_date)
performance_telematics_events(organization_id, occurred_at)
performance_load_offers(organization_id, offered_at)
performance_equipment_incidents(organization_id, incident_date)
performance_complaints(organization_id, complaint_date)
performance_compliance_records(organization_id, due_at)
performance_financial_obligations(organization_id, due_date, status)
performance_canonical_events(organization_id, occurred_at)
```

Do not land all eight automatically. Telematics and canonical events are the most write/append-heavy; validate write amplification and actual planner selection first. For violations, the cheapest correct plan may drive from an org+inspection_date inspection index and join nested violations rather than adding a denormalized violation date.

### 3.4 Profitability/correlation analytics

`getPerformanceProfitabilityRows` is one large reporting query at `lib/performance/financial-correlation.ts:28-110`. It combines rolling snapshot windows with rolling 12-month evidence:

- snapshots: `lib/performance/financial-correlation.ts:30-41` — partial as described above;
- settlement fixture rollup: `lib/performance/financial-correlation.ts:51-55` — existing settlement period indexes help some date access, but this is a reporting aggregate rather than a simple btree case;
- repairs: `lib/performance/financial-correlation.ts:56-60` — org + verified statuses + incident_date range; existing equipment index leads contractor/equipment, so **gap**;
- accepted completed load rates: `lib/performance/financial-correlation.ts:61-66` — org + response/outcome + offered_at range; existing load index leads contractor/driver, so **gap**;
- violation frequency: `lib/performance/financial-correlation.ts:67-73` — driven through inspection date, so dependent on the org+inspection_date gap;
- overdue obligations: `lib/performance/financial-correlation.ts:74-78` — org + overdue/scoring/attributable + due_date range; existing obligations index leads contractor, so **gap**;
- final ordering: `lib/performance/financial-correlation.ts:109` sorts aggregated result rows, not directly indexable.

**Design direction:** treat this as a reporting workload. First measure whether the org-time recency indexes above are sufficient. If not, evaluate selective composite shapes such as equipment `(organization_id,incident_date,investigation_status,scoring_excluded)` and obligations `(organization_id,status,due_date,contractor_id)` rather than adding overlapping one-off indexes for every filter column. A materialized or pre-aggregated performance-financial mart may be the correct structural answer if this becomes frequently used.

### 3.5 Alerting, detail evidence, and low-volume support tables

| Query | Shape | Existing coverage | Verdict |
|---|---|---|---|
| alert events feed, `app/(authenticated)/performance/analytics/page.tsx:31` | org, custom severity ordering then last_detected desc limit 24 | `(org,status,severity,last_detected_at)` at `db/migrations/0104_performance_alerting.sql:46` requires status equality to be fully useful and cannot satisfy the custom severity expression ordering | **partial; small bounded feed, not first patch** |
| alert rules feed, `app/(authenticated)/performance/analytics/page.tsx:30` | org order severity/code | no explicit alert-rules index beyond uniqueness/identity | **low priority small config table** |
| coaching counts/grouping, `app/(authenticated)/performance/page.tsx:111`; analytics `app/(authenticated)/performance/analytics/page.tsx:32` | org-wide status counts/grouping | no coaching secondary index | **uncovered but likely low volume** |
| dispute count, `app/(authenticated)/performance/page.tsx:112` | org-wide open-status count | dispute index `(org,contractor,driver,status)` at `db/migrations/0098_performance_intelligence_foundation.sql:769` does not lead status | **partial/uncovered depending dispute cardinality** |
| ingestion latest, `app/(authenticated)/performance/page.tsx:113` | org order created_at desc limit 1 | no ingestion secondary index | **uncovered; tiny append log** |
| safety-gate detail, `app/(authenticated)/performance/snapshots/[snapshotId]/page.tsx:44-47` | org + contractor + optional driver, order activated_at desc | no safety-gates index | **clear static gap, low volume** |
| coaching detail, `app/(authenticated)/performance/snapshots/[snapshotId]/page.tsx:48-51`; portal `app/portal/performance/page.tsx:32` | org + contractor + optional/inclusive driver, order created_at desc limit | no coaching index | **clear static gap** |
| dispute detail, `app/(authenticated)/performance/snapshots/[snapshotId]/page.tsx:52-55`; portal `app/portal/performance/page.tsx:34` | org + contractor order created_at desc limit | dispute index leads contractor but stops ordering at status, not created_at | **partial** |
| data-quality detail, `app/(authenticated)/performance/snapshots/[snapshotId]/page.tsx:56-59` | org + contractor order created_at desc limit 8 | no data-quality index | **clear static gap** |
| attributed-event detail, `app/(authenticated)/performance/snapshots/[snapshotId]/page.tsx:40-43` | org + contractor + optional driver order occurred_at desc limit 20 | exact subject/time shape at `db/migrations/0098_performance_intelligence_foundation.sql:758` | **covered** |
| protected availability count, `app/portal/performance/page.tsx:33` | org + contractor + scoring treatment | contractor-leading availability index helps but treatment is residual | **mostly covered at contractor scale** |

**Measurement closure 2026-12-18:** `performance-detail-pages-measurement-2026-12-18.md` measured all eight detail queries and the analytics ancillary feeds with exact production texts under runtime RLS: detail serial wall 12.6-15.7ms total, every query 0.0-1.8ms. Static gaps measured-negative — subject-scoped queries are cheap regardless of secondary indexes. **No detail-evidence indexes warranted; the narrow index shapes sketched below are unnecessary.** The nullsafe-driver history wart is confirmed correctness/semantics-only (0.8ms). Performance-domain read inventory now complete.

**Design direction:** these are not the first batch. If measurement shows meaningful detail-page cost, prefer narrow subject recency indexes:

```sql
performance_coaching_plans(organization_id, contractor_id, created_at)
performance_data_quality_assessments(organization_id, contractor_id, created_at)
performance_score_disputes(organization_id, contractor_id, created_at)
performance_ingestion_runs(organization_id, created_at)
```

The portal and detail queries do not consistently constrain driver_id, so placing driver_id before created_at would defeat recency ordering; if driver filtering proves important, evaluate driver-inclusive variants separately. For safety gates, choose after measurement between calculation-oriented `(organization_id,activated_at)` and detail-oriented `(organization_id,contractor_id,activated_at)`; do not add both by default for a low-cardinality table.

## 4. Ranked post-freeze candidates

### Batch P-A: measurement and structural prerequisites, validate first

1. **Capture exact current plans and calculation phase timing.** Re-run `EXPLAIN (ANALYZE,BUFFERS)` for the exact current bounded/unbounded calculation scans, command-center list, full operational summary, profitability query, and operations feeds. Instrument the rolling_365 recompute into observation fetch, synthesis/composite calculation, snapshot writes, metric-result writes, and gate prefetch. This precedes every index decision.
2. **Cross-snapshot write batching design.** Current code performs one snapshot insert per group (`lib/performance/calculation-service.ts:368-374`) and one multi-row metric-result insert per inserted snapshot (`lib/performance/calculation-service.ts:431-440`). Metric lane measured 768 rolling_365 snapshots / 16,896 results in 121.5s at tip versus 525.6s pre-P1 with identical output (`lane-evidence/metric/edge1-scale-remeasurement.md:9-16`); the next structural target is the remaining 1,536-statement write loop. Guardrails: identical stable output hash, idempotency counts, and conflict semantics.
3. **Observation join fan-out rewrite.** The measured pre-P1 plan used the existing observation btree but removed 417,384 rows by join filter (`lane-evidence/metric/explain-raw.txt:8-20`). Compare driver-prefetch/application-memory join and alternate SQL join formulations before assuming an index answer.
4. **Point-in-time rolling scan lower bounds.** Rolling calculation/backtest scans currently use only `period_end <=` even though rolling windows are capped at 12 months (`lib/performance/calculation-service.ts:261-281`, `lib/performance/policy-backtest.ts:148-160`). Measure a lower-bound rewrite before deciding whether a range-first index is justified.
5. **Command-center correlated-subquery consolidation.** The exact-period snapshot lookup is already indexed efficiently in measured Q9; the cost is the per-row driver/equipment subplans. Rewrite the subqueries at `app/(authenticated)/performance/page.tsx:86-90` into grouped joins/aggregates and verify identical display values.
6. **Resolve observation grain semantics before indexing command-center metric rates.** Add the intended `period_type='calendar_month'` predicate or otherwise document/encode the grain contract at `app/(authenticated)/performance/page.tsx:124-130`; then measure against whatever observation index shape survives the experiments.
7. **Remove the snapshot-history expression mismatch.** Rewrite `coalesce(driver_id::text,'')=coalesce($4::text,'')` at `app/(authenticated)/performance/snapshots/[snapshotId]/page.tsx:36-38` into null-safe uuid-compatible logic aligned with the schema expression index, or use separate contractor/driver query shapes. Do not create a text-cast expression index as the first response.

### Batch P-B: index replacement/consolidation experiments, not additive defaults

8. **Snapshot read-shape replacement/consolidation.** Benchmark replacing `performance_snapshots_subject_idx` with `(organization_id,subject_type,period_type,contractor_id,driver_id,period_end)` only after exact latest/trend/movement plans show a real scan/buffer problem. Include the overlapping plain/nullsafe uniqueness btrees in the same write-amplification review; do not add another wide snapshot btree by default.
9. **Observation read-shape replacement/complement.** Benchmark the grouping/order-shaped and range-first period-type-leading variants in section 3.2 after join/lower-bound rewrites are measured. The measured use of the current btree means this is a shape optimization experiment, not a proven missing-index fix.
10. **Metric-result/snapshot write-index consolidation review.** Inventory primary keys, uniqueness constraints, foreign-key-required composite uniqueness, explicit read indexes, and insert amplification. Remove or reshape only non-constraint redundant coverage proven unused by exact plans; never weaken uniqueness semantics.

### Batch P-C: org-time reporting indexes, selectively validated

11. `performance_canonical_events(organization_id,occurred_at)` for command-center incident windows and any org-wide event recency.
12. `performance_roadside_inspections(organization_id,inspection_date)` for inspection/violation windows and the operations violations feed.
13. `performance_equipment_incidents(organization_id,incident_date)` for operations and profitability repair rollups.
14. `performance_load_offers(organization_id,offered_at)` for operations and profitability load-rate windows.
15. `performance_financial_obligations(organization_id,due_date,status)` for operations recency and overdue windows.
16. `performance_telematics_events(organization_id,occurred_at)` for the operations feed, only after write-amplification measurement because telematics is likely the highest-volume append surface.
17. `performance_complaints(organization_id,complaint_date)` and `performance_compliance_records(organization_id,due_at)` if those operations feeds remain hot after query batching/pagination decisions.

### Batch P-D: detail/support indexes, only if measured

18. Subject recency indexes for coaching, disputes, and data-quality detail rows.
19. A single safety-gate index shaped for the dominant measured workload, not duplicate calculation/detail indexes by default.
20. `(organization_id,created_at)` on ingestion runs if the latest-ingestion probe becomes measurable.
21. Alert-events ordering remains a query-design problem because severity ordering is a custom `case` expression; a plain btree cannot solve the complete ordering.

### Do not index first

- Policy versions, metric definitions, and alert rules: configuration-scale tables; measure only if real row counts invalidate the assumption.
- Availability org-wide aggregation and the seven-count operations block: these are aggregate/selectivity design questions. Partial indexes may help only if status distributions are highly selective.
- Financial correlation as a whole: if query consolidation does not suffice, compare composite indexes against a pre-aggregated reporting mart instead of assuming btree is the correct endpoint.

## 5. Required measurement protocol

Under the CTO heavy-validation placement ruling, do not run lifecycle-scale or large synthetic benchmarks on the saturated lane host. The post-freeze experiment should run in a cloud validation session and capture:

1. Row counts for each performance table at lifecycle-scale and at a larger disposable synthetic scale.
2. `EXPLAIN (ANALYZE, BUFFERS)` before/after for the exact query shapes cited above, not simplified approximations.
3. Planner choice, shared hit/read blocks, execution time, sort method/memory, and rows removed by filter.
4. Write amplification for batch inserts into observations, canonical events, telematics, load offers, equipment incidents, obligations, and snapshots.
5. One-variable-at-a-time experiments: structural rewrites first, then only the index replacement/consolidation candidates proven necessary by exact planner evidence. Do not combine index replacement, query rewrite, and structural aggregation redesign in a single non-factorial patch.

## 6. Bottom line

The performance-intelligence domain has real index-shape mismatches, but measured evidence does not support starting with additive indexes. Subject-centric indexes are appropriate for portal/detail evidence and should not be duplicated indiscriminately; key measured paths already use existing snapshot/observation btrees. The first post-freeze work should be exact current-plan capture, calculation phase instrumentation, cross-snapshot write batching, join/scan-breadth rewrites, and command-center correlated-subquery consolidation. Snapshot/observation index replacement or consolidation and org-time recency indexes remain deliberate second-stage experiments. Several apparent gaps are query-semantic issues first: observation grain selection and the snapshot-history nullsafe driver expression must be corrected before their index design can be evaluated honestly.
