# `/settlements` performance remediation and measurement design

**Date:** 2026-12-17
**Lane:** Latency Optimizer
**Base:** measurement tree `f0f0e4a042da`; rebased for publication onto integration tip `05ffc01a114e` after confirming the intervening commits did not touch the frozen product surface
**Machine-readable companion:** `lane-evidence/latency-optimizer/settlements-performance-measurement-2026-12-17.json`
**Freeze posture:** design and read-only/scratch-database measurement only. No product, migration, script, test, workflow, or evidence-surface change is proposed for the freeze window.

## 1. Executive finding

The CTO's accepted-risk decision stands: `/settlements` is a real sustained hotspot, not a freeze gate, and remediation is post-freeze (`lane-evidence/cto/perf-deadlane-adjudication-2026-12-16.md:5-9`). The new exact-query decomposition changes the remediation order, however:

1. **The measured canonical-like substrate does not exercise the ancillary approval-correlation path at all.** In the current-migration populated database used for exact decomposition, the measured organization has **3,867 freight rows, 338 settlement statements, and 10,617 settlement lines**, but **zero** ancillary charge events, ancillary ledger links, correction artifacts, and approval events. The two correlated candidate queries return zero rows and cost only single-digit/low-double-digit milliseconds even on a contended host. They remain a real scale-shape hazard, but they cannot explain Angel's measured `/settlements` hotspot on a substrate with this row shape.
2. **The dominant measured database cost is ordinary recency-feed scan/sort shape.** The serial exact-query medians were: settlement lines **1,710.6ms**, freight **531.5ms**, settlement statements **213.8ms**, versus correction candidates **14.5ms** and classification candidates **3.4ms**. The eight page queries' serial median sum was **2,501ms**. This is the first concrete decomposition evidence for the 3.36s warm median route response reported by Angel (`lane-evidence/angel/queue3-performance-sanity.md:66-72`).
3. **Scratch index experiments show very large headroom on the two worst feeds.** Adding only narrow `(organization_id, created_at desc)` experiment indexes in a scratch clone changed the final warm EXPLAIN measurement for the exact settlement-lines query from **552.1ms / 23,648 root shared-hit buffers** to **16.4ms / 410 buffers**; the exact freight query changed from **400.9ms / 8,474 buffers** to **7.7ms / 215 buffers**. These are single warm final plans in one scratch run, not a closure claim, but the buffer reduction is structural and large.
4. **A systemic RLS evaluation cost sits underneath the index story.** With the same scratch indexes, disabling row security reduced the rewritten settlement-lines query to **0.11–0.20ms / 20 root buffers** and freight to **0.14–0.21ms / 11 root buffers**. The difference is not proof that RLS should be weakened; it is evidence that policy evaluation itself is expensive. The follow-up actual-policy scratch experiment in `lane-evidence/latency-optimizer/settlements-rls-policy-experiment-2026-12-17.md` recreated the settlement-surface policies with scalar-initplan forms, preserved measured management/contractor/anonymous visibility, and reduced alternating-median exact-query cost from 74.6ms/410 hits to 5.6ms/78 hits for the existing lines query, 34.9ms/320 hits to 2.9ms/22 hits for the lines rewrite, 29.7ms/215 hits to 5.3ms/15 hits for freight, 328.1ms/1,036 hits to 5.2ms/87 hits for settlement statements, and 34.4ms/77 hits to 1.6ms/3 hits for contractors. This is a fleet-wide performance intelligence finding, not just a `/settlements` issue.
5. **Query batching should no longer be the first implementation assumption.** `withDbContext` uses one `PoolClient` transaction (`lib/db.ts:47-66`), so `Promise.all` inside the existing callback would still serialize on that client. More importantly, local-loopback round trips are not the measured dominant cost; scan/sort work and RLS predicate evaluation are. Batching may still reduce residual wall latency, but only after total database work is reduced and measured.

Two terminology corrections matter for future evidence:

- Angel's warm-repeat artifact proves high **`responseEnd`**, not literally “pre-first-byte” time. `responseEnd` is the end of the navigation response. It is strong route-cost evidence on localhost, but a first-byte claim requires `responseStart`/TTFB. The existing audit script captures `responseEnd`, DCL, load, transfer size, and encoded body bytes (`scripts/frontend-performance-audit.ts:40-69`) but not `responseStart`.
- Angel's statement that the cause is consistent with Pluto's static signal is only a consistency statement (`lane-evidence/angel/queue3-performance-sanity.md:72`). Pluto explicitly described the static implementation signal as “not proof without runtime query evidence” (`lane-evidence/pluto/q3-performance-triage-2026-12-16.md:22-29`). The runtime evidence now points first to recency feeds and RLS evaluation.

## 2. Measurement basis and caveats

### 2.1 Substrate

Exact serial measurement used read-only queries against `lpos_alva_bindverify` as `lpos_runtime_management`, migration tip `0248_posting_batches_source_unique_constraint_rename.sql`, organization `80b51c08-1993-4d7c-87ff-dd8698b8eea4`:

| object | rows visible in measured org |
|---|---:|
| contractors | 38 |
| contract_instances | 1 |
| freight_transactions | 3,867 |
| settlement_statements | 338 |
| settlement_lines | 10,617 |
| reconciliation_records | 0 |
| ancillary_service_charge_events | 0 |
| ancillary_charge_ledger_links | 0 |
| ancillary_charge_correction_artifacts | 0 |
| approval_events | 0 |

This is close to the canonical seeded settlement scale reported by Angel (30+ contractors, 338 posted fixture settlements), but it is **not** Angel's original `lpos_angel_tip2` database. The host is a contended local Windows fleet box. Therefore absolute milliseconds are not portable; relative ordering, row counts, plan shape, and buffer counts are the useful evidence.

The scratch clone `lpos_latency_settlement_scratch` was created solely for index experiments. Source data was not mutated.

### 2.2 Exact serial query measurement

Five warm repetitions of the exact eight page queries inside the same transaction shape as the application:

| page query | rows returned | median client-observed ms | warm EXPLAIN ms | reading |
|---|---:|---:|---:|---|
| contractors | 38 | 21.2 | 8.3 | small-table scan/sort plus RLS overhead |
| contracts | 1 | 4.6 | 2.0 | immaterial at current scale |
| freight | 100 | 531.5 | 254.6 | joins/scans all 3,867 rows before top-N sort |
| settlements | 100 | 213.8 | 81.0 | joins/scans all 338 rows before top-N sort |
| settlement lines | 150 | 1,710.6 | 884.3 | dominant query; joins/scans all 10,617 rows before top-N sort |
| reconciliations | 0 | 1.6 | 0.1 | immaterial at current scale |
| correction candidates | 0 | 14.5 | 0.3 | not exercised by this fixture |
| classification candidates | 0 | 3.4 | 0.2 | not exercised by this fixture |

Serial median sum: **2,501ms**. Median full transaction wall sample: **2,450ms**. Angel's warm `/settlements` median `responseEnd` was **3,364ms** and p95 **3,407ms** (`lane-evidence/angel/queue3-performance-sanity.md:66-72`). These measurements do not isolate SSR/render time and were not taken on the same database, but they make the recency-feed database work a first-order suspect rather than a minor contributor.

### 2.3 Scratch index experiment

Experiment indexes, all narrow and non-covering:

```sql
create index latency_experiment_settlement_lines_org_created
  on settlement_lines(organization_id, created_at desc);
create index latency_experiment_freight_org_created
  on freight_transactions(organization_id, created_at desc);
create index latency_experiment_settlement_statements_org_created
  on settlement_statements(organization_id, created_at desc);
create index latency_experiment_contractors_org_created
  on contractors(organization_id, created_at desc);
```

Final warm plan comparison in the scratch clone:

| query shape | before | after experiment indexes | structural reading |
|---|---:|---:|---|
| exact settlement-lines join query | 552.1ms / 23,648 buffers | **16.4ms / 410 buffers** | planner scans the new org-created index in order and stops after 150 rows |
| settlement-lines rewrite without the redundant parent join | 624.2ms / 22,004 buffers | **10.8ms / 320 buffers** | same benefit, with less join work |
| exact freight query | 400.9ms / 8,474 buffers | **7.7ms / 215 buffers** | planner scans latest freight rows in order and decorates only 100 rows |
| exact settlements query | 78.8ms / 1,169 buffers | 99.8ms / 1,036 buffers | planner did **not** choose the new org-created index at current small scale; no evidence yet for this index |
| contractors query | ~8.9ms / 77 buffers | ~10.0ms / 77 buffers | no material current-scale effect |

The exact numbers are noisy, but the two orders-of-magnitude buffer reductions for lines and freight are the meaningful signal. The settlement-statement and contractor indexes should not be landed merely by analogy; they need scale-matrix evidence.

### 2.4 RLS/control measurement

After the scratch indexes existed, the same shapes with `row_security=off` as a control were approximately:

| query shape | runtime-management + RLS | superuser control, no RLS |
|---|---:|---:|
| settlement-lines rewrite | 10.8ms / 320 buffers | **0.11–0.20ms / 20 buffers** |
| exact freight | 7.7ms / 215 buffers | **0.14–0.21ms / 11 buffers** |
| contractors exact | ~10ms / 77 buffers | **0.03–0.07ms / 1 buffer** |

This does **not** mean RLS is optional or should be bypassed. It means that even after indexing, policy evaluation is now the dominant per-row overhead. The mechanism is visible in current schema code:

- `runtime_actor_role_policy` is a tiny primary-keyed mapping table (`db/migrations/0223_role_derived_actor_identity.sql:12-20`).
- `app_actor_type()` performs a SQL subquery against that mapping for the current role (`db/migrations/0223_role_derived_actor_identity.sql:130-146`).
- Settlement-lines policy evaluates `app_actor_type()` in both the tenant OR and the contractor-visibility AND for every candidate row (`db/migrations/0011_contractor_rls_hardening.sql:35-43`).
- Settlement-statements policy combines `app_actor_type()` with `contractor_visible()` (`db/migrations/0021_contractor_internal_access_deny.sql:44-54`).
- Freight policy evaluates the actor in nested OR logic (`db/migrations/0042_freight_contractor_rls.sql:3-17`).

The isolated microbenchmark over 10,617 org-scoped settlement lines shows the planner consequence:

| predicate shape | execution | shared hits |
|---|---:|---:|
| actor-first OR using bare `app_actor_type()` | ~112–119ms | 10,629 |
| actor as scalar initplan, org still bare function | ~32–34ms | 13 |
| actor and org both scalar initplans | ~1.6ms | 27 |
| org-first scalar-initplan form | ~1.2ms | 12 |

Uncorrelated `(select app_actor_type())` and `(select app_current_organization_id())` forms were planned as `InitPlan`s. This preserves the role-derived security authority because the same functions are still evaluated once per statement; it avoids thousands of repeated identical lookups. **This is not yet a policy-level proof.** The next scratch experiment must rewrite the actual policies and measure runtime-management plans again.

## 3. Current route implementation inventory

`SettlementsPage` requires management context, opens one `withDbContext` transaction, and executes eight independent queries serially (`app/(authenticated)/settlements/page.tsx:13-53`). The pool has `max: 8` clients (`lib/db.ts:12-16`). The transaction itself begins, sets three transaction-local context values, verifies actor class, executes the callback, and commits (`lib/db.ts:47-66`).

| query | citation | current access/index shape | design verdict |
|---|---|---|---|
| contractors | `app/(authenticated)/settlements/page.tsx:17` | no explicit org predicate in SQL; RLS supplies tenant filtering. Existing `(organization_id,id)` index (`db/migrations/0070_contractor_org_id_performance_index.sql:1-3`) does not support created-order. | low current priority; add explicit org predicate only if measurement shows planner benefit |
| contracts | `app/(authenticated)/settlements/page.tsx:18-23` | org equality + `order by ci.created_at desc limit 100`; table created with `unique(id,organization_id)` but no org-created btree (`db/migrations/0001_foundation.sql:292-310`) | scale candidate, not current hotspot |
| freight | `app/(authenticated)/settlements/page.tsx:24` | org equality + latest 100; existing index is `(organization_id,contractor_id,freight_date,status)` (`db/migrations/0041_settlement_freight_contract_reconciliation.sql:39-40`) | **P0 index candidate** `(organization_id,created_at desc)` |
| settlements | `app/(authenticated)/settlements/page.tsx:25-29` | org equality + latest 100; existing indexes are period-shaped (`db/migrations/0069_performance_indexes.sql:5-9`) | scale candidate only; scratch planner did not use new index at 338 rows |
| settlement lines | `app/(authenticated)/settlements/page.tsx:30` | org equality + latest 150; existing useful indexes are statement/scoped (`db/migrations/0069_performance_indexes.sql:11-12`) and source-reference unique (`db/migrations/0040_settlement_escrow_operational_accounting.sql:55-57`) | **P0 structural + index candidate** |
| reconciliations | `app/(authenticated)/settlements/page.tsx:31` | org equality + latest 50; only explicit index is settlement-link shaped (`db/migrations/0043_reconciliation_settlement_linkage.sql:3-11`) | scale candidate, not current hotspot |
| correction candidates | `app/(authenticated)/settlements/page.tsx:32-42` | outer link filter `organization_id + link_type` is not leading-covered by existing link indexes (`db/migrations/0215_ancillary_charge_ledger_links.sql:43-50`); correlated approval lookup lacks `source_reference` in the equality prefix of the existing btree (`db/migrations/0144_evidence_approval_primitives.sql:172-173`) | real future hazard, but **unexercised by measured fixture** |
| classification candidates | `app/(authenticated)/settlements/page.tsx:44-50` | filters provenance/classification/status on charge events; no obvious selective btree in the base table definition (`db/migrations/0053_ancillary_revenue_optional_services.sql:97-149`) | real future hazard, but **unexercised by measured fixture** |

The settlement-lines query has an additional structural defect: it joins `settlement_statements ss` only to select `ss.id statement_id`, even though the join condition is equality on `ss.id = sl.settlement_statement_id` and `ss.organization_id = sl.organization_id` (`app/(authenticated)/settlements/page.tsx:30`). `settlement_lines.settlement_statement_id` is non-null (`db/migrations/0001_foundation.sql:864-877`) and has a composite foreign key to the parent (`db/migrations/0001_foundation.sql:877-878`). For the management-only route (`app/(authenticated)/settlements/page.tsx:15`), selecting `sl.settlement_statement_id` is value-equivalent whenever the parent is visible. Removing or deferring that join must still receive security review because the parent join currently participates in RLS defense-in-depth.

The route also renders large interactive tables. `DataTable` transforms every row into searchable/sortable row objects and passes rows into `InteractiveTable` once there are more than three rows (`components/ui/primitives.tsx:48-68`). The client component filters/sorts the complete row set but initially slices to a page of at most 25 rows (`components/ui/interactive-table.tsx:76-100`). Therefore all capped rows and their form/action React nodes are serialized even though only a page is visible. This may become the next bottleneck after SQL is fixed; it is unmeasured, not yet a proven root cause.

## 4. Remediation ladder

### Phase M — measurement harness before product change

Mandatory before any optimization PR claims closure:

1. **Exact fixture manifest.** Publish row counts for every table above, not just contractors/snapshots. The current canonical-like fixture proves that ancillary candidate tables are empty, so a second ancillary-populated fixture is required before touching the approval-correlation shape.
2. **Warm repeated route measurement.** At least one warm-up plus five repeated navigations, median and p95, matching Pluto's requirement shape (`lane-evidence/pluto/q3-performance-triage-2026-12-16.md:31-40`).
3. **Correct timing semantics.** Capture `responseStart`, `responseEnd`, DCL, load, wall-clock, encoded body bytes, and transfer bytes. Do not describe `responseEnd` as first-byte time.
4. **Exact-query decomposition.** Run the exact eight SQL statements as the runtime management role with transaction-local RLS context; report client-observed timings and `EXPLAIN (ANALYZE,BUFFERS)` medians, row counts, root buffers, and dominant nodes.
5. **SSR/serialization isolation.** Subtract measured database time from navigation timing and publish the residual as render/serialization/transfer upper bound. Then use a measurement-only row-cap or table-toggle experiment to estimate interactive-table cost. Do not silently attribute all residual time to React.
6. **Host discipline.** Record commit, build id, migration tip, database identity, host/load caveat, seed manifest, and warm/cold state. Reject single-sample conclusions on this fleet box.

### Phase R1 — small recency-feed patch, measurement-first candidate

First implementation batch after freeze, deliberately narrow:

1. Add `(organization_id, created_at desc)` indexes for `settlement_lines` and `freight_transactions` using the project's reviewed online-indexing rollout posture. The 0069 migration already warns that large-table production rollout needs an online-indexing runbook rather than blind rollout (`db/migrations/0069_performance_indexes.sql:1-3`).
2. Rewrite the settlement-lines feed to avoid scanning/joining all rows merely to discard them after top-N sort. Preferred exact-shape candidate: select `sl.settlement_statement_id` directly if security review accepts management-route equivalence; otherwise use a `recent_lines` pre-limit CTE and join parents after the limit with a documented semantics analysis.
3. Do **not** include settlement-statement, contractor, contract, or reconciliation org-created indexes in this first patch unless fresh scale-matrix EXPLAIN evidence shows planner use and benefit. The scratch experiment did not support the settlement-statement index at current scale.
4. Measure exact SQL and warm route response before/after on the same fixture. Success is both lower latency and lower total database work, not merely hidden latency.

Expected effect from scratch evidence: lines and freight drop from hundreds of milliseconds and tens of thousands of buffer touches to low-double/single-digit milliseconds and hundreds of buffers under runtime RLS, with further headroom if policy evaluation is optimized.

### Phase R2 — RLS policy scalar-initplan pilot

Treat this as a separate security-sensitive performance migration, not as an incidental query patch. The scratch-only actual-policy experiment is now published in `lane-evidence/latency-optimizer/settlements-rls-policy-experiment-2026-12-17.md`; it preserves measured SELECT visibility and shows large alternating-experiment latency/buffer reductions for naive scalar-initplan predicates. Remaining product-pilot requirements:

1. Use the naive scalar forms first, not the more opaque bitmask probe, unless security review prefers a different deduplication architecture.
2. Re-verify the exact truth table for system, management, contractor, anonymous, and migration roles; include positive and negative SELECT visibility plus insert/update `WITH CHECK` tests.
3. Run the full RLS/permission suite, especially contractor isolation, management access, anonymous denial, privilege-boundary, and security-definer tests. Preserve the 0223 invariant that mutable `app.actor_type` is not authority (`db/migrations/0223_role_derived_actor_identity.sql:1-10`); this design does not reintroduce that GUC.
4. Reproduce the alternating `EXPLAIN (ANALYZE,BUFFERS)` comparison in cloud validation rather than relying on the contended local host.
5. If the pilot proves out, decide whether to apply the same mechanical policy-shape repair fleet-wide or move toward cleaner role-specific policy shapes. Either broader migration is high blast radius and needs security review, but it may be the largest cross-route latency win in the system.

Do not “optimize” RLS by disabling policies, broadening system access, hardcoding deployment role names, or caching actor identity in mutable session state. Those would weaken the security model rather than reduce evaluation cost.

### Phase R3 — ancillary candidate hardening with a populated fixture

The CTO-adjudicated approval index remains plausible (`lane-evidence/cto/perf-deadlane-adjudication-2026-12-16.md:9`), but it is not the first measured-hotspot fix. Build an ancillary-populated measurement fixture first, then evaluate:

1. Approval correlation index candidate: `(organization_id, subject_type, subject_id, approval_scope, source_reference, created_at desc)` potentially `include(event_type)`. Existing shape lacks `source_reference` in the equality prefix (`db/migrations/0144_evidence_approval_primitives.sql:172-173`).
2. Limit-then-decorate rewrites so approval lookups execute at most 50 times rather than for every pre-limit candidate if PostgreSQL currently evaluates targetlist subqueries before sort/limit.
3. Outer candidate indexes. For correction candidates, compare a link-type-driven shape against driving from recent posted settlement statements. Existing link indexes are charge-cycle and settlement-line shaped (`db/migrations/0215_ancillary_charge_ledger_links.sql:43-50`), so the current static scan concern remains real.
4. Classification candidate index candidates around `(organization_id,classification_provenance,revenue_classification,created_at desc)` versus org-created-first. Choose only from measured selectivity.

### Phase R4 — batching/render after total work is reduced

Query batching is still a valid residual-latency experiment, but it is not the first fix:

- The current callback receives one `PoolClient`; `Promise.all` on that client does not create parallel server execution.
- Parallel execution would require multiple correctly initialized RLS transactions/clients or consolidated SQL. Multiple clients multiply setup work and consume the pool (`max: 8`); consolidated SQL reduces round trips but not necessarily server execution time.
- Measure wall latency separately from total database CPU/buffer work. A parallel change that improves wall time while multiplying total work should not be called a database optimization without disclosure.

Render/serialization candidates after measurement include server-side pagination, lower default row caps, or splitting action-heavy tables. These are product-semantics decisions, not pure indexing decisions.

## 5. Validation protocol for the eventual PR

Minimum correctness gates for the recency patch:

- `tests/e2e/settlement-escrow.spec.ts` — exercises `/settlements` interactive search/sort and lifecycle actions.
- `tests/unit/ancillary-settlement-cycle.test.ts` and `tests/unit/correction-action-permission-boundary.test.ts` — ancillary correction/classification behavior.
- `tests/unit/settlement-permission-boundary.test.ts` — settlement/RLS permission boundaries.
- Relevant protected-floor/reconciliation suites if settlement statement rows or actions are touched.

Performance evidence required in the PR artifact:

1. exact before/after commit, migration tip, database identity, fixture row manifest, host description;
2. warm route median/p95 over at least five repetitions after warm-up;
3. exact per-query medians and `EXPLAIN (ANALYZE,BUFFERS)` before/after;
4. navigation `responseStart`, `responseEnd`, DCL/load, encoded body bytes;
5. explicit residual SSR/render estimate;
6. statement of whether the approved budget exists. Until one does, use relative improvement as engineering evidence, not a compliance claim.

Provisional engineering targets, explicitly not release budgets:

- lines and freight exact queries under 25ms warm at canonical scale under runtime RLS;
- serial database contribution under 100ms at canonical scale;
- `/settlements` warm median `responseEnd` improvement of at least 50% on the same fixture before claiming the first patch effective;
- no regression in contractor/RLS visibility tests or settlement lifecycle behavior.

## 6. Recommended immediate sequence after freeze

1. **Measurement PR/harness first** if tooling changes are needed; no optimization claim without exact fixture and decomposition.
2. **Small recency patch:** settlement-lines and freight org-created indexes + settlement-lines structural rewrite.
3. **Re-measure.** If database time collapses but route response does not, pivot to SSR/serialization rather than adding more indexes.
4. **Settlement-scoped RLS scalar-initplan pilot** as a separate security-reviewed patch.
5. **Ancillary-populated fixture and correction/classification hardening** only after that path is actually exercised.
6. **Residual batching/parallelism** only after total database work is known and reduced.

This sequence preserves the CTO's post-freeze risk posture while correcting the implementation order implied by earlier canon: measured evidence now says recency-feed access shape and RLS evaluation cost first; approval-correlation indexing second; batching later if still necessary.
