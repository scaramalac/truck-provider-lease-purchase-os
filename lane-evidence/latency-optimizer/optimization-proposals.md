# Latency Optimizer — concrete design-only optimization proposals

**Date:** 2026-12-17  
**Lane:** Latency Optimizer / `precious-durian`  
**Integration tip analyzed:** `d98fa3737d89192c86a51b376c4c2ee758c79998` (`d98fa373`)  
**Freeze posture:** all items below are post-freeze designs. None should land while the product-code freeze remains open.

## 1. Operating principles

1. Optimize the CTO-acknowledged `/settlements` hotspot first; it is the only sustained user-facing hotspot already adjudicated in canon (`lane-evidence/cto/perf-deadlane-adjudication-2026-12-16.md:5-9`).
2. Separate structural query fixes from index additions so before/after attribution is meaningful.
3. Add no index solely because it is logically missing. Every index must either support a measured hot path or have a very small, clearly bounded write cost.
4. Use lifecycle-scale synthetic measurements first, then a larger disposable scale-up drill before any production-like recommendation (`docs/PERFORMANCE.md:22-31`).
5. Preserve correctness repetition in CI; optimize parallelism and isolation rather than deleting validation.

## 2. Track A — `/settlements` server-side hotspot

### A0. Measured reorder — read this before the older A2/A3 ordering

`lane-evidence/latency-optimizer/settlements-performance-remediation-design.md` and its machine-readable companion now supersede the earlier Track-A ordering wherever they conflict. Exact runtime-management measurement on a populated current-migration substrate found the dominant page costs in the ordinary settlement-lines/freight recency feeds, while ancillary charge/link/approval tables were empty and the two correlated candidate queries were not materially exercised. Scratch `(organization_id,created_at desc)` experiments reduced the exact lines query from 552.1ms/23,648 root buffers to 16.4ms/410 buffers and freight from 400.9ms/8,474 buffers to 7.7ms/215 buffers in the captured warm final plans. The follow-up actual-policy scratch experiment in `lane-evidence/latency-optimizer/settlements-rls-policy-experiment-2026-12-17.md` then showed that scalar-initplan RLS predicates preserve measured visibility while reducing alternating-median exact-query costs by roughly 5.6x–63.6x across the settlement surface. The corpus audit in `lane-evidence/latency-optimizer/rls-policy-performance-audit-2026-12-17.md` now shows this is schema-wide: 295 active public policies across 186 tables, zero scalar-wrapped actor/context expressions, and at least 919 logical actor call sites.

Therefore the first implementation experiment remains the lower-risk settlement-lines/freight recency-feed indexing plus lines structural rewrite. The RLS scalar-initplan pilot should be prepared as a separate security-reviewed migration rather than buried in that patch. Approval-correlation indexing remains a populated-fixture hardening item, and query batching is a residual-latency experiment after total database work is reduced.

### A1. Baseline before touching code

Capture, on the same synthetic dataset and host class:

- navigation `responseStart`, `responseEnd`, DOMContentLoaded/load, and wall time for cold and warm runs;
- per-query execution time for the eight independent page queries at `app/(authenticated)/settlements/page.tsx:17-50`;
- `EXPLAIN (ANALYZE, BUFFERS)` for every page query, not only the pass-through correction query at `app/(authenticated)/settlements/page.tsx:32-42` and classification query at `:44-50`;
- row counts for freight, statements, lines, reconciliation rows, ledger links, charge events, correction artifacts, and approval events.

Current canon sometimes abbreviates the route as ~3.3s server-side “pre-first-byte.” Treat that as shorthand until `responseStart` is captured: Angel's published metric is warm `responseEnd`, not literal first-byte timing. Do not compare this directly to the older frontend resource-timing table in `docs/PERFORMANCE.md:64-77`; those are different measurements.

### A2. Residual structural patch: reduce independent round trips only after scan/sort work is reduced

The page currently executes independent queries sequentially inside one `withDbContext` callback. `withDbContext` uses a single transaction-bound `PoolClient` (`lib/db.ts:47-66`), so `Promise.all` over that same client is not true database parallelism.

Preferred design order:

1. **Consolidate independent read queries** into a smaller number of SQL round trips where result shapes permit; or
2. **introduce an explicit read fan-out helper** that opens separate correctly-contextualized read connections, sets the same actor/organization context on each, and joins their results only after all complete; or
3. **defer non-above-the-fold candidate lists** into separately loaded route segments if product behavior permits.

Do not interleave writes in this fan-out helper. It should be read-only and fail closed if actor-class verification fails on any connection.

### A3. Approval-correlation index

The correlated approval lookups at `app/(authenticated)/settlements/page.tsx:34` and `:46` filter equality keys including `source_reference` and then take latest `created_at`. Existing `approval_events_subject_idx` is `(organization_id,subject_type,subject_id,approval_scope,created_at)` (`db/migrations/0144_evidence_approval_primitives.sql:172-173`), so `source_reference` remains residual.

Post-freeze candidate shape:

```sql
(organization_id, subject_type, subject_id, approval_scope, source_reference, created_at desc)
```

Measurement requirement: confirm the planner uses it for both subqueries and that write amplification on approval-event insertion is acceptable. If the correlated rows per subject are always tiny, this may be lower value than query restructuring; the measurement decides.

### A4. Rewrite pass-through candidate discovery before adding broad indexes

The correction query starts with `ancillary_charge_ledger_links` filtered by org + `link_type` (`app/(authenticated)/settlements/page.tsx:35-42`). Existing indexes are charge/cycle and settlement-line-id shaped (`db/migrations/0215_ancillary_charge_ledger_links.sql:43-50`).

Evaluate two competing designs:

1. drive from recent posted settlement statements and join forward through lines/links;
2. add a link-type access index such as `(organization_id,link_type,settlement_line_id)` or `(organization_id,link_type,charge_event_id,cycle_number)`.

Choose by measured cardinality. Do not add both rewrite and index in the first experiment.

### A5. Acceptance evidence

A valid remediation packet should include:

- exact commit SHA, synthetic scale, and database host;
- before/after route timing distribution, not one sample;
- before/after query plans for the two candidate queries;
- proof of identical rendered row counts/content for representative fixtures;
- lifecycle and settlement/escrow regression suites green.

No universal latency budget exists in canon yet. The first patch should propose a budget only after measuring the improved distribution.

## 3. Track B — small post-freeze btree gap batch

Only after Track A measurement, evaluate the following as one small migration batch. These are clearer indexing gaps with bounded write cost:

1. `freight_transactions(organization_id,settlement_statement_id,freight_date)` for statement-detail reads at `app/(authenticated)/settlements/[id]/page.tsx:15` and `app/portal/settlements/[id]/page.tsx:15`. The same access shape is also on the posting/reversal write path at `lib/actions/settlements.ts:995-1009` and `:1447`, which raises its priority relative to a read-only detail index.
2. `journal_entries(organization_id,reversal_of_id,status,created_at desc)` partial where `reversal_of_id is not null` for the recognition-reversal lookup at `lib/actions/settlements.ts:910-912`. This is low-frequency but a clean foreign-key lookup shape.
3. `escrow_transactions(organization_id,reversal_of_id)` partial where non-null for the duplicate-reversal check at `lib/actions/escrow.ts:552`.
4. `escrow_interest_postings(organization_id,escrow_transaction_id,posting_type,created_at)` for reversal/payment lookups at `lib/actions/escrow.ts:258-263` and `:565-568`.

Then, only if the corresponding paths are measured hot at scale:

5. `freight_transactions(organization_id,contractor_id,contract_instance_id,status,freight_date)` or a partial unassigned-only variant for draft creation at `lib/actions/settlements.ts:106-114`. Because this is a write hot path, measure lock-time/write amplification as well as read latency; do not add it solely from static shape.
6. `freight_transactions(organization_id,created_at desc,id desc)`;
7. `settlement_statements(organization_id,created_at desc,id desc)`;
8. `settlement_lines(organization_id,created_at desc,id desc)`;
9. `reconciliation_records(organization_id,created_at desc)`.

The recency indexes should not be justified from the current small synthetic smoke alone. They are scale-sensitive list endpoints and need the larger fixture evidence.

## 4. Track C — reporting and aggregation designs

### C1. Escrow/reserve page

The `/escrow-reserves` account aggregate at `app/(authenticated)/escrow-reserves/page.tsx:20-28` is structurally a full-tenant rollup. Candidate designs:

1. covering index on account-scoped transaction effects;
2. maintained account-balance rollup updated in the same transaction as escrow writes;
3. cached/derived read model with exact invalidation lineage.

A rollup is semantically risky because escrow history is financial state; it must be reconciled exactly and covered by invariant tests. Try the covering-index measurement first unless write volume or read latency already proves it insufficient.

Ordering refinements to evaluate after that:

- `(organization_id,transaction_date desc,sequence_number desc)` for the org-wide transaction feed at `app/(authenticated)/escrow-reserves/page.tsx:29-33`;
- `(organization_id,period_end desc)` for the interest-period feed at `app/(authenticated)/escrow-reserves/page.tsx:35`.

### C2. Audit search/export

Default recency is already well covered by `(organization_id,created_at desc)` (`db/migrations/0069_performance_indexes.sql:42-43`). Focus on query semantics instead of index proliferation:

1. rewrite date filters to half-open timestamp ranges instead of `created_at::date` predicates in `app/(authenticated)/reports/page.tsx:26-28` and `app/api/audit/export/route.ts:27-29`;
2. if action search is meant to be exact operational filtering, replace free-text contains matching with exact action selection;
3. if free-text search is a real requirement, evaluate `pg_trgm` explicitly, including write cost and security/review implications;
4. only add `(organization_id,entity_type,created_at desc)` if entity-filtered recency is proven hot.

### C3. Journal/general-ledger reporting

Journal balance aggregation is the slowest measured smoke group (`docs/PERFORMANCE.md:35-45`), but it is not a simple missing-index case. The experiment ladder:

1. benchmark the current query in `scripts/performance-smoke.ts:158-165` at lifecycle and scale-up fixture sizes;
2. benchmark a production-shaped general-ledger export based on `app/api/finance/general-ledger.csv/route.ts:11-21`;
3. test whether a covering `journal_lines` index reduces heap I/O;
4. compare against a period/account rollup or materialized reporting table with exact posting lineage.

Do not optimize only the smoke query if the production export has a different shape. The smoke query joins `journal_entries` without a selective predicate; that may be representative of a reporting invariant check but is not automatically the user-facing bottleneck.

## 5. Track D — CI runtime optimization

Detailed evidence is in `ci-runtime-analysis.md`. The concrete order is:

1. instrument per-test Playwright durations and classify shared-state risk, using `e2e-parallel-safety-census.md` as the initial static risk register;
2. use `e2e-parallel-execution-design.md` for the isolation decision: run a measured two-shard database-per-shard pilot first because it does not require rewriting singleton-tenant fixtures;
3. use the pilot's hot-file and cost data to implement authentication/tenant isolation incrementally, then build tenant-isolated parallel-safe E2E lanes; keep mutation-heavy specs serial until isolated;
4. only then increase workers or shard count gradually, measuring wall clock **and** runner-minutes;
5. prototype split validation jobs on a non-binding branch, measuring wall clock **and** runner-minutes;
6. consolidate duplicate evidence-scan execution without weakening docs-only scan coverage or heavy per-SHA doctrine;
7. profile seed batching separately.

Do not remove the intentional lifecycle replay or migration repeatability checks; both are cheap relative to their correctness value.

## 6. Track P — performance-intelligence measurement and indexing follow-up

Detailed evidence is in `performance-index-gap-analysis.md` and the measured-priority correction in `performance-index-measurement-reconciliation.md`. This is not part of the first `/settlements` remediation; it is a separate post-freeze measurement track. **CAPSTONE 2026-12-18: the measurement matrix is complete and consolidated in `post-freeze-patch-program-synthesis-2026-12-18.md` — the ordered patch ladder (P1 scalar-RLS pilot, P2-P5 byte-exact rewrites, P6 two evidence-supported indexes, P7-P8 write-path structural, P9 fan-out, P10 semantic-gated), the measurement-backed prohibitions list, and cloud-validation requirements. Read the capstone first; the tracks below are its supporting detail.**

1. **Exact current plans plus calculation phase timing.** The first bounded point-in-time decomposition is now published in `performance-calculation-phase-instrumentation-2026-12-18.md`: rolling_90 target-period insert work split across observation fetch 1,733.257ms (47.2%), metric-result inserts 1,568.507ms (42.7%), and snapshot inserts 306.427ms (8.3%), while the no-op rerun was 85.7% observation fetch. Operations feeds are now measured and closed in `performance-operations-feeds-measurement-2026-12-18.md` (limit-first join-deferral rewrite positive at 5-6x/3x/1.4-2x; org-time indexes measured-rejected; compliance feed tie-ordering defect found; serial fan-out parallelization is an unexploited ~1.7-2x lever). Profitability analytics measured-closed as an honest negative in `performance-financial-correlation-measurement-2026-12-18.md`; full rolling_365 instrumentation closed in `performance-rolling365-recompute-instrumentation-2026-12-18.md`. Command-center list and full operational summary are now measured and closed in `performance-command-center-fanout-measurement-2026-12-18.md` (17-query serial fan-out 783-920ms wall; operational summary 62% dominated by contractor_months observation scan; within-statement consolidation exact but rejected at 1.1x; decisive scalar-RLS probe 21.8x/835x on the exact hot subquery — strongest pilot evidence yet). **Every surface in reconciliation step 1 is now measured at scratch scale; only cloud-scale validation remains open.**
2. **Cross-snapshot write batching.** Metric lane measured rolling_365 full recompute at 121.5s tip versus 525.6s pre-P1 with bit-identical output, but current code still performs one snapshot insert per group and one metric-result multi-row insert per inserted snapshot (`lib/performance/calculation-service.ts:368-440`). The point-in-time probe confirms metric-result inserts are a major cost, but not the only first-order cost; design chunked cross-snapshot batching with stable-output, idempotency, conflict-semantics, and transaction-semantics guardrails after full-recompute instrumentation.
3. **Observation join and scan-breadth rewrites.** The measured plan removes 417,384 rows by join filter at full-history breadth. The new scratch factorial shows direct-policy upper-only exact scan at 1,473.848ms/17,916 root hits, rolling_90 lower-bound at 369.411ms/4,575, and lower-bound plus no-SQL-driver-join shape at 221.942ms/4,539. Prefer driver-dimension prefetch/application-memory or a proven hash-join SQL form, and derive lower bounds from capped rolling windows before considering any observation index replacement.
4. **Command-center correlated-subquery consolidation.** Measured exact-period snapshot lookup uses the plain snapshot uniqueness btree efficiently; the Q9 cost is per-row driver/equipment subplans. Consolidate the subqueries at `app/(authenticated)/performance/page.tsx:86-90` into grouped joins/aggregates before reshaping snapshot indexes.
5. **Query-semantics fixes before indexes.** Clarify/add the intended observation `period_type` grain at `app/(authenticated)/performance/page.tsx:124-130` and rewrite the snapshot-history driver null comparison at `app/(authenticated)/performance/snapshots/[snapshotId]/page.tsx:36-38`. These are correctness/semantics prerequisites, not merely planner tuning.
6. **Index replacement/consolidation, not additive defaults.** Only after the structural measurements, benchmark snapshot/observation replacement shapes and review overlapping uniqueness/read-index write amplification. The plain snapshot uniqueness btree at `db/migrations/0098_performance_intelligence_foundation.sql:568`, the nullsafe expression key at `db/migrations/0099_performance_schema_refinements.sql:58-68`, and explicit read indexes must be considered together.
7. **Org-time recency batch.** Measure selective `(organization_id,time)` indexes for canonical events, inspections, telematics, load offers, equipment incidents, obligations, complaints, and compliance records. Do not land all eight as a bundle; canonical events and telematics may be append-heavy, while complaints/compliance may be small enough that indexes are unnecessary.
8. **Structural reporting alternatives.** Treat profitability correlation and operations-page fan-out as reporting/query-structure problems as well as index gaps. Compare query batching, pagination/windowing, composite indexes, and a pre-aggregated performance-financial mart before choosing a final design.

All heavy measurements belong in cloud validation sessions under the CTO placement ruling, not on the saturated lane host.

### Freeze-violation migration-delta historical note

`freeze-violation-migration-delta-index-review-2026-12-18.md` is the historical performance review of the restored-away freeze-violating migration delta. It does not ratify the landings or reopen product surfaces. Its performance-only follow-up ladder is:

1. do not treat violation-introduced migration numbers as reserved; any future re-landing must use proper renumbering and authorization channels;
2. if re-landed, review whether `generated_document_presentation_approvals_workflow_idx` has a real workflow-centric consumer before preserving it permanently;
3. if re-landed, measure lifecycle-supplement package-assembly history before considering a partial `(organization_id,contract_instance_id,created_at) where package_kind='lifecycle_supplement'` index;
4. independently of the violation episode, use `equipment-recency-index-measurement-2026-12-18.md` for equipment-page follow-up: indexes alone were not selected without explicit organization predicates, while explicit-org history plus the candidate index dropped the scratch root-buffer shape from 40,839 to 426 hits; the unbounded assignment feed requires pagination/aggregation semantics before index design;
5. add the reviewed approval policy to a corpus RLS catalog refresh only if it is later re-landed through proper channels.

## 7. Track R — corpus-wide RLS actor/context evaluation

`rls-policy-performance-audit-2026-12-17.md` is the corpus evidence note for this track; `rls-scalar-policy-pilot-design-2026-12-18.md` is the concrete migration/validation design for the first pilot. It generalizes the settlement pilot without changing the security model: actor class remains role-derived under migration 0223, organization/contractor GUCs remain scoping inputs, and scalar subqueries only force per-query initialization of the same stable functions.

Recommended order:

1. keep the settlement scalar-initplan pilot separate from the recency-feed index patch;
2. prepare canonical scalar policy templates for review using the exact R2-A settlement manifest in `rls-scalar-policy-pilot-design-2026-12-18.md`, not regex-rewritten SQL text;
3. extend the pilot to performance read policies and high-multiplicity actor-isolation tables only after settlement/cloud evidence; `equipment-recency-index-measurement-2026-12-18.md` makes `equipment_assignments`/`equipment_history_events` concrete expansion candidates, and `performance-calculation-phase-instrumentation-2026-12-18.md` now gives a performance-domain SELECT probe where scalar observation policy form reduced the exact upper-only scan from 1,473.848ms/17,916 hits to 394.195ms/1,030 hits, but neither surface is part of the first pilot;
4. use `rls-overlap-adjudication-pack-2026-12-18.md` as the decision-ready input when sending the `escrow_accounts` exact duplicate and `equipment_units` narrower/broader overlap to Security/CTO for truth-table adjudication before any policy consolidation;
5. consider corpus-wide generated migration only after SELECT and write-check matrices pass in cloud validation.

Do not weaken RLS, disable forced RLS, broaden system access, hardcode deployment role names, or cache actor identity in mutable session state.

## 8. Proposed experiment matrix

| Experiment | Primary metric | Guardrail metric | Decision rule |
|---|---|---|---|
| `/settlements` recency-feed index + lines structural rewrite | exact lines/freight query time/buffers; route responseEnd p50/p95 | identical rows/content; no permission regression; insert/update write amplification | first implementation experiment; adopt only with same-fixture before/after evidence |
| `/settlements` RLS scalar-initplan pilot | runtime-management query time/buffers after indexes | identical contractor/management/anonymous SELECT and write-check visibility; no weakening of 0223 role-derived authority | scratch evidence is strong; separate security-reviewed migration with cloud A/B validation, not bundled with the recency patch |
| corpus-wide RLS scalar-template rollout | large-scan query time/buffers on settlement, performance, evidence, purchase, and floor-deferral surfaces | exact SELECT/write truth tables; no planner regression; no mutable actor authority | only after settlement pilot proof; use generated/reviewed templates, never blind regex rewriting |
| RLS overlap adjudication/consolidation | duplicate policy evaluation on escrow/equipment reads | Security/CTO-approved truth tables; no accidental expansion or restriction of contractor visibility | decision matrix now published in `rls-overlap-adjudication-pack-2026-12-18.md`; escrow exact duplicate may be semantics-preserving after canonical-spelling selection, while equipment requires an explicit terminal/historical-assignment decision |
| `/settlements` query consolidation | residual route responseEnd p50/p95 and total DB work | identical rows/content; no permission regression; pool utilization | adopt only if material residual improvement without hiding or multiplying database work |
| equipment history explicit-org + recency index | exact history-feed execution time/buffers and planner index selection | identical row hash; history insert amplification; no RLS weakening | scratch explicit-org/index probe reduced root shared hits 40,839→426 with matching row hash; adopt only after cloud validation and write-cost measurement, never as an index-only patch |
| equipment assignment feed structural redesign | assignment-feed rows scanned/returned, execution time/buffers, page semantic correctness | active-assignment counts and table contents remain correct; no blind limit | unbounded feed remained table-sized even with explicit org/index; requires pagination/aggregation semantics before index design |
| approval correlation index | correlated-subquery execution time/buffers | approval insert write cost; planner stability | adopt if selected by planner and write cost bounded |
| freight detail btree batch | detail-statement query time/buffers | freight insert/update cost | adopt if planner uses index at scale |
| escrow reversal/posting btree batch | reversal lookup time/buffers | append-only write amplification | adopt as low-risk if planner use confirmed |
| audit half-open date rewrite | filtered search time/buffers | same result boundaries across timezone/date edge cases | adopt if semantics proven identical/intended |
| journal covering index | aggregation/export runtime and buffer reads | journal insert amplification, index size | adopt only if meaningful read win beats write/storage cost |
| performance calculation phase instrumentation | per-phase runtime and statement counts | identical stable output hash and idempotency counts | first bounded rolling_90 decomposition published: observation fetch 47.2% and metric-result inserts 42.7% of insert-run query time; full rolling_365 decomposition still open |
| performance cross-snapshot write batching | rolling_365 full-recompute wall time; write statement count | identical stable output hash, conflict/idempotency counts, transaction semantics | adopt only if material improvement without correctness or failure-semantics drift; sequence after full-recompute instrumentation because point-in-time scan/RLS cost is also first-order |
| performance observation join rewrite | calculation observation-scan time/buffers; rows removed by join filter | identical grouped observations and driver_type population | scratch factorial favors driver-dimension prefetch/application-memory; memory-annotation population proven field-exact (0 mismatches across all 16,896 rows incl. 7,920 null-driver controls) in `performance-scan-rewrite-equivalence-2026-12-18.md` before observation index replacement; no-join lower-bound shape was 221.942ms/4,539 hits vs current upper-only 1,473.848ms/17,916 |
| performance rolling lower-bound rewrite | rows scanned/buffers for point-in-time calculation/backtest | identical rolling-window output hash | calculation-path equivalence proven across all 20 cases in `performance-scan-rewrite-equivalence-2026-12-18.md`; backtest path proven byte-exact ONLY when the rewrite rides with appending `o.period_end` to the non-total ORDER BY (pre-existing plan-dependent output defect surfaced) — see `performance-backtest-scan-rewrite-validation-2026-12-18.md` |
| performance command-center subquery consolidation | exact Q9/current-list execution time and buffers | identical driver/equipment display values and permission filtering | scratch probe now shows row-equivalent preaggregated rewrite at 8.889ms/62 hits vs current 41.861ms/325 hits; adopt after cloud scale validation before snapshot-index reshaping |
| performance snapshot index reshape/consolidation | command-center/portal snapshot query time and buffers | snapshot insert/update write cost; overlapping uniqueness/read-index amplification | only after exact current plans show need; compare replacement/consolidation, never additive by default |
| RLS scalar write-policy form | insert execution time on calculation write path | correctness truth tables only | measured and closed as a performance lever 2026-12-18: no first-order write-side benefit (190.637ms direct vs 191.117ms scalar medians on 1,408-row insert); do not pursue as optimization — see `performance-scalar-write-policy-probe-2026-12-18.md` |
| performance cross-group insert batching | recompute wall time; insert round-trip count | identical snapshot/metric output hash; conflict-noop idempotence | geometry measured in `performance-cross-group-batching-geometry-2026-12-18.md`: snapshot batching pays 5-6x but metric batching only ~1.46x because per-row work (FK validation ~18%, index maintenance) dominates — projected recompute win is 1.2-1.5x not ~5x; still worth doing but incremental-window scheduling is the larger lever |
| metric-results redundant-index drop | insert batch time | read regression on category analytics | measured and REJECTED 2026-12-18: marginal write cost only ~7%/noise-edge while serving the two heaviest read shapes; no redundant-index write-amplification win exists — see `performance-metric-results-index-write-amplification-2026-12-18.md` |
| financial-correlation pivot rewrite | profitability query exec time/buffers | identical rows | measured and REJECTED 2026-12-18: lateral already filter-selective, rewrite produces exactly identical root hits (31,791) and indistinguishable exec — no geometry win; inherent aggregation cost — see `performance-financial-correlation-measurement-2026-12-18.md` |
| performance observation index reshape | calculation/backtest scan time and buffers | observation batch-insert write cost; grouping-vs-range shape tradeoff | only after join/lower-bound rewrites and exact current cloud `EXPLAIN (ANALYZE, BUFFERS)` evidence |
| performance operations org-time indexes | operations feed query time/buffers | append-write amplification and index size | measured and REJECTED at fixture scale 2026-12-18: planner rejects org-time candidates even after ANALYZE (1.0x, identical plans) because join-multiplication before limit is the dominant cost; correct fix is the limit-first join-deferral rewrite (5-6x/3x/1.4-2x measured) — see `performance-operations-feeds-measurement-2026-12-18.md`; index question may reopen for the rewritten shape at production scale |
| E2E tenant isolation | E2E wall clock | flake rate, cross-test contamination, runner-minutes | adopt gradually; rollback on flake increase |
| split CI jobs | validate wall clock | total runner-minutes, artifact completeness | use for RC-heavy path first, not automatic default |

## 9. Non-goals for the first post-freeze pass

- No broad index-every-column migration.
- No blind Playwright worker increase against shared mutable fixture state.
- No deletion of lifecycle replay, migration repeatability, audit-chain verification, or release-candidate audit.
- No production performance certification claim from local synthetic smoke evidence.
- No product/database/workflow commits during the freeze window.
- No corpus-wide RLS rewrite by textual regex or without write-check truth tables.

## 10. Immediate next action when the freeze lifts

Start with **Track A only**: repeat the `/settlements` baseline on the approved fixture, implement the smallest settlement-lines/freight recency-feed experiment (index plus lines structural rewrite), and publish exact before/after evidence. Then evaluate the settlement-scoped RLS scalar-initplan pilot as a separate security-reviewed patch. Approval-correlation indexing and query batching follow only after a populated ancillary fixture or residual latency measurement shows they are the binding cost.
