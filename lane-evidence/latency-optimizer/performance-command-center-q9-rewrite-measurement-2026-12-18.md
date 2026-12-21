# Performance command-center Q9 correlated-subquery rewrite measurement

**Date:** 2026-12-18  
**Lane:** Latency Optimizer  
**Posture:** scratch-only, read-only comparative SQL probe and design evidence. No product, migration, test, script, workflow, or live-database change is authorized or made. Lane-evidence publication is additive under `lane-evidence/cto/lane-evidence-additivity-clarification-2026-12-18.md:24-31`; product surfaces remain frozen.  
**Machine companion:** `performance-command-center-q9-rewrite-measurement-2026-12-18.json`

## 1. Why this artifact exists

The measurement reconciliation already directed command-center correlated-subquery consolidation before snapshot-index reshaping: the exact-period snapshot lookup is indexed, while the dominant Q9 cost is the per-row driver/equipment subplans (`performance-index-measurement-reconciliation.md:53-61`). This artifact tests that narrow hypothesis with the exact current query shape.

The production query at `app/(authenticated)/performance/page.tsx:85-95` selects contractor snapshot rows and computes three correlated scalar subqueries for every returned row:

1. active-driver count at `app/(authenticated)/performance/page.tsx:87`;
2. distinct active-driver types at `app/(authenticated)/performance/page.tsx:88`;
3. distinct active-equipment unit types at `app/(authenticated)/performance/page.tsx:89`.

Metric lane's older PG16 evidence already showed the shape: Q9 took 129.7ms with about 95ms in per-row correlated work (`lane-evidence/metric/explain-evidence.md:39`). In that plan the equipment subquery repeatedly scanned both equipment tables once per snapshot row: `equipment_units` seq scan loops=30 and `equipment_assignments` seq scan loops=30, with 68 rows removed by filter per loop (`lane-evidence/metric/explain-raw.txt:317-338`).

A second static fact matters: `performance_drivers` has a useful `(organization_id,contractor_id,status)` index at `db/migrations/0098_performance_intelligence_foundation.sql:757`, but `equipment_assignments` has only `(equipment_unit_id,assigned_at,ended_at)` at `db/migrations/0001_foundation.sql:373`. There is no contractor/status-shaped equipment-assignment access path for the per-row lookup. The correct first response is still query-shape consolidation, not an automatic index addition.

## 2. Scratch measurement setup

Database: `lpos_latency_settlement_scratch`, local PostgreSQL scratch substrate migrated through migration 0248 in prior latency experiments. This is a lightweight lane-host probe, not cloud certification.

Relevant row counts:

| table | rows |
|---|---:|
| contractors | 38 |
| performance_score_snapshots | 5,632 |
| performance_drivers | 34 |
| equipment_assignments | 70 |
| equipment_units | 70 |

Measured query parameters:

- organization: `80b51c08-1993-4d7c-87ff-dd8698b8eea4`
- period type: `rolling_90`
- period end: `2026-11-30`
- result rows: 30

The connection used the local privileged scratch role, so runtime RLS cost is not included. As with Metric lane's corpus, absolute numbers are a floor; the comparative buffer/loop shape is the useful evidence.

## 3. Variants measured

### Q9-current — exact current shape

Three independent correlated scalar subqueries, exactly matching the production SQL shape cited above.

### Q9-lateral-combined — minimal-risk intermediate

Two lateral aggregate subqueries:

- one driver lateral aggregate computing count and distinct types in one pass;
- one equipment lateral aggregate preserving current per-row correlation.

This is not the recommended end state, but it is a useful fallback if a reviewer wants the smallest semantic diff.

### Q9-preagg-join — recommended measurement candidate

Preaggregate each small dimension once per organization/contractor and join the rollups:

```sql
select ss.id snapshot_id,ss.contractor_id,c.legal_name,ss.period_end::text,
       ss.final_score::text,ss.raw_score::text,ss.grade,ss.classification,
       ss.rating_status,ss.coverage_percent::text,ss.safety_ceiling::text,
       coalesce(drv.driver_count,'0') driver_count,
       drv.driver_types,
       eqp.equipment_types,
       greatest(0, current_date - coalesce(c.activated_at::date, c.created_at::date))::text tenure_days
  from performance_score_snapshots ss
  join contractors c
    on c.id=ss.contractor_id
   and c.organization_id=ss.organization_id
  left join (
    select d.contractor_id,
           count(*)::text driver_count,
           string_agg(distinct d.driver_type, ',' order by d.driver_type) driver_types
      from performance_drivers d
     where d.organization_id=$1
       and d.status='active'
       and d.contractor_id is not null
     group by d.contractor_id
  ) drv on drv.contractor_id=ss.contractor_id
  left join (
    select ea.contractor_id,
           string_agg(distinct eu.unit_type, ',' order by eu.unit_type) equipment_types
      from equipment_assignments ea
      join equipment_units eu
        on eu.id=ea.equipment_unit_id
       and eu.organization_id=ea.organization_id
     where ea.organization_id=$1
       and ea.status='active'
       and ea.contractor_id is not null
     group by ea.contractor_id
  ) eqp on eqp.contractor_id=ss.contractor_id
 where ss.organization_id=$1
   and ss.subject_type='contractor'
   and ss.period_type=$3
   and ss.period_end=$2::date
 order by ss.final_score asc nulls last,c.legal_name;
```

The exact SQL strings used in the probe are embedded in the machine companion.

## 4. Correctness result

Before measuring plans, each variant was executed as a normal query and compared as a sorted row-multiset hash.

| variant | rows | SHA-256 row-multiset hash |
|---|---:|---|
| current | 30 | `db2bbb062d0ede1309383208787a8feeae65175c7417460b3bf9c11f99a49af8` |
| lateral-combined | 30 | `db2bbb062d0ede1309383208787a8feeae65175c7417460b3bf9c11f99a49af8` |
| preagg-join | 30 | `db2bbb062d0ede1309383208787a8feeae65175c7417460b3bf9c11f99a49af8` |

This is a positive control on the scratch slice only. It is not a substitute for the edge-case matrix in section 7.

## 5. Measurement result

Fifteen alternating `EXPLAIN (ANALYZE, BUFFERS, FORMAT JSON)` runs were executed: five per variant in rotating order. Medians below use runs after the first run for each variant to reduce cold-cache noise; all individual times are in the machine companion.

| variant | first exec ms | median exec ms | median planning ms | median root shared hits | result rows |
|---|---:|---:|---:|---:|---:|
| current | 36.898 | 41.861 | 7.219 | 325 | 30 |
| lateral-combined | 42.633 | 31.053 | 7.278 | 265 | 30 |
| preagg-join | 30.477 | 8.889 | 9.794 | 62 | 30 |

Comparative interpretation:

- preagg median execution time is about **4.7× lower** than current;
- preagg median root shared-hit blocks drop from **325 to 62**, about **81% fewer**;
- the lateral intermediate is directionally better but leaves the expensive equipment correlated lookup in place;
- preagg planning time rises about 2.6ms, a small fixed cost compared with the measured execution and buffer reduction at 30 rows.

Because the lane host is noisy and the fixture is small, the portable evidence is the loop/buffer shape plus row-equivalence hash, not a promise of production millisecond improvement.

## 6. Plan-shape proof

In the first current-shape run:

- driver count subplan executed with loops=30;
- driver type subplan executed with loops=30;
- equipment type subplan executed with loops=30;
- inside the equipment subplan, `equipment_units` was seq-scanned with loops=30 and `equipment_assignments` was seq-scanned with loops=30, removing 68 assignment rows by filter per loop.

In the first preagg run:

- `equipment_units` was scanned once, loops=1;
- `equipment_assignments` was scanned once, loops=1;
- driver and equipment rollups were joined back to the snapshot rows instead of re-executing table access per row.

The lateral variant shows why partial consolidation is insufficient: PostgreSQL may insert Memoize, but the equipment aggregate still loops once per snapshot row and retains the repeated small-table scan shape.

## 7. Semantic-equivalence contract

Any implementation must preserve these exact behaviors:

1. Contractor with zero active drivers: `driver_count` must be `'0'`/numeric zero after node-postgres decoding, not `null`.
2. Contractor with zero active drivers: `driver_types` must remain `null`.
3. Contractor with zero active equipment assignments: `equipment_types` must remain `null`.
4. Duplicate driver types within one contractor must appear once.
5. Driver types and equipment unit types must remain sorted exactly as the current `string_agg(distinct ... order by ...)` expressions produce.
6. Only `status='active'` drivers and assignments contribute; pending/ended/cancelled/inactive/terminated rows must not.
7. Null `contractor_id` dimension rows must not create a visible rollup.
8. Multiple snapshots for the same contractor/period, if present across policy versions, must not fan out or collapse; the rollup join is one-row-per-contractor.
9. Organization isolation must remain explicit in the SQL even though runtime RLS also applies.
10. UI filter semantics must remain unchanged because `driver_types` and `equipment_types` are still comma-separated distinct type strings consumed by `app/(authenticated)/performance/page.tsx:169-177`.

## 8. Required edge-case validation before any product patch

The post-freeze implementation review must include fixture rows covering:

- contractor with no drivers;
- contractor with one active driver;
- contractor with multiple active drivers sharing a type;
- contractor with multiple active drivers of distinct types;
- contractor with only inactive/terminated drivers;
- contractor with no equipment assignment;
- contractor with active tractor only;
- contractor with active trailer only;
- contractor with active tractor plus trailer;
- contractor with only pending/ended/cancelled assignments;
- assignment with null contractor;
- multiple contractors in the same organization;
- at least one contractor in a different organization as a negative control;
- duplicate snapshot period rows across distinct policy versions if such data is legal.

The equality oracle should be a stable row-multiset hash across every selected output column, not a spot-check of counts.

## 9. Measurement protocol for cloud validation

Do not use this lane-host probe as certification. The cloud post-freeze experiment should capture:

1. exact current-shape `EXPLAIN (ANALYZE,BUFFERS)`;
2. exact preagg-join plan;
3. optional lateral-combined fallback plan;
4. row counts for snapshots, drivers, assignments, and units;
5. execution time, planning time, shared hit/read blocks, rows removed by filter, aggregate/join type, and loop counts;
6. scale points around 35, 500, and 2,000 contractors with controlled driver/assignment multiplicity;
7. warm and cold cache measurements in alternating order;
8. write amplification only if an index variant is subsequently tested.

One variable at a time: do not combine this rewrite with snapshot-index reshaping, a new equipment-assignment index, RLS scalar rewriting, or command-center query batching in the first patch.

## 10. Index implication

This measurement does **not** prove that a new equipment-assignment index is needed. It shows that the current correlated form repeatedly uses a bad access shape. The preagg form scans the small organization dimension once and reduces measured buffers materially even without a new index.

After the rewrite is validated at scale, if the once-per-query equipment rollup itself becomes a dominant scan, consider a bounded experiment such as `(organization_id,status,contractor_id,equipment_unit_id)` or a partial active-assignment index. That is a separate write-amplification adjudication, not part of the first query rewrite.

## 11. Recommendation

When product surfaces unfreeze, implement the preagg-join rewrite as the first command-center Q9 experiment, guarded by the exact row-equivalence oracle and cloud scale measurement. Keep the lateral-combined form as the smaller-diff rollback/fallback design if reviewers reject preaggregation, but do not treat it as the primary optimization because it leaves the equipment correlated subplan in place.
