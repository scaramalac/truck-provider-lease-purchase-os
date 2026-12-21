# Equipment recency-feed index/query-shape measurement

**Date:** 2026-12-18

**Lane:** Latency Optimizer

**Posture:** scratch-only performance evidence. No product, migration, test, script, workflow, or live-database change is authorized or made. Lane-evidence publication is additive under `lane-evidence/cto/lane-evidence-additivity-clarification-2026-12-18.md:24-31`; product surfaces remain frozen.

**Machine companion:** `equipment-recency-index-measurement-2026-12-18.json`

## 1. Why this artifact exists

The canonical equipment page has two organization-wide recency feeds:

- assignments at `app/(authenticated)/equipment/page.tsx:17`, ordered by `ea.assigned_at desc` with **no row limit**;
- history at `app/(authenticated)/equipment/page.tsx:18`, ordered by `h.occurred_at desc limit 100`.

Neither query states the organization id as a direct SQL predicate. Tenant isolation is instead left to RLS. That is security-correct as an enforcement layer, but it means the planner does not receive a normal equality predicate such as `ea.organization_id = $1` or `h.organization_id = $1` from the application query.

Existing indexes are subject/integrity-shaped rather than org-time recency-shaped:

- `equipment_assignments_equipment_dates` is `(equipment_unit_id,assigned_at,ended_at)` at `db/migrations/0001_foundation.sql:373`;
- the overlap exclusion index is organization/equipment/range-shaped for active assignment correctness at `db/migrations/0003_concurrency_exclusion_constraints.sql:7-12`;
- `equipment_history_events` has only identity/foreign-key supporting uniqueness in its base definition at `db/migrations/0033_contractor_equipment_ownership_lifecycle.sql:119-142`; no secondary organization/time btree exists.

The RLS policies are also important to the result. Equipment assignments use the generated tenant/contractor policy pattern from `db/migrations/0011_contractor_rls_hardening.sql:15-18`, with `contractor_visible()` defined through direct actor/context calls at `db/migrations/0027_backup_search_path_hardening.sql:5-12`. Equipment history has an assignment-correlated contractor visibility policy at `db/migrations/0035_portal_child_record_rls.sql:20-33`. Actor identity is role-derived under `db/migrations/0223_role_derived_actor_identity.sql:130-146`; this experiment does not weaken that authority model.

## 2. Scratch substrate

Database: `lpos_latency_settlement_scratch`

Organization: `80b51c08-1993-4d7c-87ff-dd8698b8eea4`

Runtime actor: direct connection as `lpos_runtime_management`, with organization context set, so runtime RLS was active.

Before this experiment the scratch substrate had 70 equipment assignments and zero equipment-history rows. I generated scratch-only synthetic rows so the recency shapes would be measurable:

| table | baseline rows | generated rows | final rows |
|---|---:|---:|---:|
| equipment_assignments | 70 | 8,000 ended historical assignments | 8,070 |
| equipment_history_events | 0 | 20,000 mixed-type events | 20,000 |
| equipment_units | 70 | 0 | 70 |
| contractors | 38 | 0 | 38 |

Markers: generated assignments use `assignment_reason='latency-scratch-generated-assignment-history'`; generated history rows carry `payload->>'latencyScratchGenerated'='true'`. These rows remain in the scratch fixture and are documented here for future lane measurements. They are not source/product data.

Candidate scratch indexes were tested and then dropped:

```sql
equipment_history_events(organization_id, occurred_at desc)
equipment_assignments(organization_id, assigned_at desc)
```

The scalar-policy probe replaced only the two base-table policies on `equipment_assignments` and `equipment_history_events` for measurement, then restored the original direct policies. Post-experiment verification in the machine companion shows zero remaining `latency_scratch_equipment_*` indexes and the original direct policies restored.

## 3. Negative control: indexes alone do not fix the current query shape

The first factorial compared the production-shaped queries before and after creating the candidate org/time indexes, still **without** explicit organization predicates. Root shared-hit medians did not move:

| query shape | no candidate index | candidate index present | plan result |
|---|---:|---:|---|
| assignments exact production, unbounded | 16,762 hits / 8,070 rows | 16,762 hits / 8,070 rows | still sequential scan + sort |
| assignments hypothetical `limit 100` | 16,762 hits / 100 rows | 16,762 hits / 100 rows | still scanned all 8,070 rows before top-N sort |
| history exact production, `limit 100` | 40,839 hits / 100 rows | 40,839 hits / 100 rows | still scanned all 20,000 rows before top-N sort |

The exact plan nodes are in the JSON companion. The reason is visible in the scan filters: RLS contributes expressions shaped like:

```sql
(app_actor_type() = 'system' or organization_id = app_current_organization_id())
```

Because the organization equality is inside an actor-dependent OR, it does not become a usable leading-column scan key for the new btree. This is not an index failure; it is a query/planner interface failure. An org/time index added without a query-shape change would be write amplification with no read benefit on these shapes.

Timing values in this negative-control phase were noisy because the lane host was contended; the robust evidence is the unchanged plan node and identical shared-hit shape.

## 4. Positive measurement: explicit organization predicate plus recency index

The second factorial kept the original direct RLS policies active, added the candidate indexes, and rewrote only the query shape to include the organization id explicitly:

```sql
where h.organization_id = $1
-- or
where ea.organization_id = $1
```

This is redundant with correct RLS enforcement, but it is not a security bypass. It gives the planner a normal equality constraint while RLS remains the authoritative boundary.

Four alternating runs per query were measured; medians below exclude the first run. Correctness controls used sorted row-multiset SHA-256 hashes.

| variant | median exec | median root shared hits | rows | correctness |
|---|---:|---:|---:|---|
| history explicit org + limit 100, direct RLS + history index | 19.600ms | 426 | 100 | hash matched production history result |
| assignments explicit org + limit 100, direct RLS + assignment index | 29.330ms | 557 | 100 | hash matched hypothetical limited result |
| assignments explicit org unbounded, direct RLS + assignment index | 1,546.094ms | 16,699 | 8,070 | hash matched production unbounded result |

Comparison to the baseline production shapes:

- history root shared hits fell from **40,839 to 426**, about **99.0% fewer**, and the plan used `latency_scratch_equipment_history_org_occurred_idx` with `organization_id = $1` as the index condition;
- bounded assignment reads fell from **16,762 to 557**, about **96.7% fewer**, and the plan used `latency_scratch_equipment_assignments_org_assigned_idx`;
- the unbounded assignment query still read and returned all 8,070 rows. Its buffer shape remained table-sized even with the index and explicit org predicate.

Row-equivalence controls:

| comparison | row count | SHA-256 |
|---|---:|---|
| production history vs explicit-org history | 100 | `6ab634fcd35500203bf6d26f974215d09aef8bc5c1106900de17f90593b25d6a` |
| production unbounded assignments vs explicit-org unbounded assignments | 8,070 | `6a42aa88cec20272ef913b191f872c428b0a1b708fac6bbaab4a80765567cdb4` |
| hypothetical limited assignments, baseline vs explicit-org/index | 100 | `83bde783c5b05b3b470e035cc7e3f12e0b9421d62eca51a25fcb552d8048840b` |

The history rewrite is therefore row-equivalent on this fixture because the production query already has `limit 100`. The assignment `limit 100` variant is **not** row-equivalent to the production unbounded feed; it is only a bounded-design probe.

## 5. Scalar-RLS interaction

The same explicit-org/index variants were measured after converting only the two base-table policies to scalar-initplan forms. Original direct policies were restored afterward.

| variant | direct RLS | scalar base-table RLS |
|---|---:|---:|
| history explicit org + limit 100 | 19.600ms / 426 hits | **5.670ms / 285 hits** |
| assignments explicit org + limit 100 | 29.330ms / 557 hits | **6.770ms / 359 hits** |
| assignments explicit org unbounded | 1,546.094ms / 16,699 hits | **18.849ms / 424 hits** |

This does not mean equipment policy scalarization is approved. It confirms the corpus-wide RLS finding on an equipment surface: direct stable-function evaluation remains a large multiplier when many rows are scanned. The unbounded assignment result is the clearest example. Scalar policies reduce per-row evaluation cost dramatically, but they do not change the fact that the query returns 8,070 rows.

A further planner consequence matters: even scalar InitPlans do not by themselves make the `organization_id` arm of the actor-dependent policy OR a clean leading-column scan key. The explicit query predicate is what unlocked the recency indexes in this experiment. Role-specific policy architecture may reduce that problem in the long term, but it is a Security/CTO design decision, not a latency-lane unilateral change.

## 6. Design conclusions

1. **Do not land equipment recency indexes alone.** On the current production query shape they were not selected and did not reduce shared hits.
2. **The strongest bounded candidate is history-only:** add an explicit `h.organization_id=$1` predicate and validate `(organization_id,occurred_at desc)`. This is row-equivalent on the scratch fixture because the query already limits to 100 rows.
3. **The assignment feed is a structural unbounded-read problem.** An index can support ordering after explicit organization predicates, but it cannot make returning every historical assignment cheap. Do not naively add `limit 100`: assignment rows also feed active-assignment counts and page metrics, so a blind cap would change semantics.
4. **Assignment remediation needs product-shaped pagination/aggregation design.** Likely directions are paginating the visible assignment table while using separate aggregate queries for counts, or narrowing the default visible feed with an explicit operator-controlled filter. That is a product semantics decision.
5. **Equipment policies belong in the future RLS scalar/role-specific pilot inventory.** The scalar probe is evidence for a separate security-reviewed migration, not approval to rewrite policies in the recency patch.
6. **Cloud validation is still required.** This scratch host is noisy and the fixture is synthetic. The portable evidence is plan shape, rows scanned, buffer counts, and row-equivalence hashes.

## 7. Recommended post-freeze experiment ladder

1. Capture cloud `EXPLAIN (ANALYZE,BUFFERS)` for the exact production equipment-page queries at realistic tenant scale.
2. Test the smallest history-only patch: explicit organization predicate plus candidate history recency index, with identical row hash and write-amplification measurement.
3. Separately design assignment pagination/aggregation semantics before considering `(organization_id,assigned_at desc)` as a permanent index.
4. Keep the RLS scalar-policy pilot separate; add equipment assignment/history policies to its expansion inventory only after the settlement pilot and truth-table gates.
5. Measure contractor-role visibility as a positive/negative control before any product migration. This experiment used management runtime visibility only.

## 8. Bottom line

The equipment recency finding is not “missing index” in the simple sense. It is a three-part interaction:

- missing org/time recency indexes;
- missing planner-visible organization predicates in the application SQL;
- direct actor/context RLS expressions that multiply per-row cost.

For the already-bounded history feed, the scratch evidence supports a small, row-equivalent explicit-organization-plus-index experiment after freeze. For assignments, the primary defect is the unbounded result contract; pagination/aggregation semantics must come before index design. Scalar RLS policy improvement is a separate high-blast-radius track and must not be bundled into either change.
