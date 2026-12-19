# Latency Optimizer — index-coverage vs query-pattern gap analysis

> **Consolidation note (2026-12-19):** this is the mission-deliverable audit document. The measurement program it launched is now COMPLETE — every hypothesis below carries a measured verdict. The authoritative post-freeze program synthesis is `post-freeze-patch-program-synthesis-2026-12-18.md`; cloud-validation execution protocol is `index-cloud-validation-protocol-2026-12-19.md`. Sections 4-6 below have been consolidated to final verdicts; the section-by-section measurement history remains as the audit trail.

**Date:** 2026-12-17  
**Lane:** Latency Optimizer / `precious-durian`  
**Integration tip analyzed:** `d98fa3737d89192c86a51b376c4c2ee758c79998` (`d98fa373`)  
**Main tip compared:** `f1ee1337501dbfedb87116c0111a8ea04c7d33d0` (`f1ee1337`)  
**Freeze posture:** design-only. No `app/`, `lib/`, `db/`, `tests/`, or product `scripts/` changes are proposed for landing during the open product-code freeze window (`lane-evidence/cto/re-pin-and-freeze-ruling-2026-12-17.md:5`).

## 1. Migration-chain regression audit

### 1.1 Corrected chain shape

The mission prompt described “159 migrations in main, 0247 in integration.” The measured chain is slightly different:

- `origin/main` at `f1ee1337`: **159 migration files**, highest numeric prefix **0158**.
- integration at `d98fa373`: **244 migration files**, highest numeric prefix **0248**.
- The difference between 244 files and numeric 0248 is explained by seven absent numeric prefixes (`0210`, `0216`–`0220`, `0232`) plus three extra suffixed files sharing numeric prefixes with their base migrations (`0158z`, `0181z`, `0204z`); there are 241 distinct numeric prefixes.

### 1.2 Explicit-index regression result

I replayed explicit `CREATE [UNIQUE] INDEX` and `DROP INDEX` statements in migration filename order for both refs, treating the final same-name definition as effective. Result:

| Measure | main | integration |
|---|---:|---:|
| effective explicit index names after ordered create/drop replay | 105 | 134 |
| effective names missing from integration | — | **0** |
| effective names changed in integration | — | **0** |
| net effective names added in integration | — | **29** |

**Canonical `0248` content audit (2026-12-18):** `db/migrations/0248_posting_batches_source_unique_constraint_rename.sql` is a pure constraint RENAME — the backing unique btree on `(organization_id, legal_entity_id, source_type, source_reference)` is untouched; no index is created, dropped, or reshaped; no policy or query impact. Zero performance relevance; registered here only to close the migration-inventory audit trail. The freeze-violation-era `0248`-`0254` files are NOT in the canonical chain (numbers not reserved per CTO enforcement ruling); their query/index content is pre-reviewed in `freeze-violation-migration-delta-index-review-2026-12-18.md` as re-landing preparation. **Watch posture:** the CTO-authorized staging-v2 `--no-ff` merge (`lane-evidence/cto/staging-v2-landing-authorization-2026-12-18.md`) has not landed as of this writing; when it lands, this lane will verify the re-landed migration and query bytes against the pre-reviewed violation-tip content and extend the audit for any delta.

**FIRST VERIFICATION EXECUTED (2026-12-19):** batch 1 (`4d5fb191`, pin lineage — see artifact for the branch-scope correction) verified zero performance-relevant content: zero migrations, single violation-scope overlap file carrying a one-line synthetic-email default swap. Migration re-landing NOT yet occurred; watch remains armed for subsequent batches. Full record: `v2-batch1-landing-verification-2026-12-19.md`.

**Verification manifest pre-staged (2026-12-18):** `v2-landing-verification-manifest.json` records blob SHAs at violation tip `4325b7ea` for all 53 product-scope paths changed in `87cb4ec5..4325b7ea` (7 migrations, 26 app/lib query-bearing files, remainder legal-package/contract artifacts). Landing verification becomes mechanical: identical SHA = pre-reviewed byte-exact content, no re-review; any differing/missing/extra path = delta audit. This converts the watch posture from content re-review to hash comparison executable in minutes.

Raw `git grep` statement counts are higher (`107` main / `138` integration) because several indexes are deliberately dropped and recreated by later migrations. The two additional created-but-not-net-effective integration indexes are superseded auth/consent indexes. The integration-only drop events are:

- `db/migrations/0149_approval_exact_stage_lineage.sql:3` drops and recreates `approval_events_idempotency_key_idx`;
- `db/migrations/0158z_approval_keying_lineage_bounds.sql:5` drops and recreates it again;
- `db/migrations/0162_ancillary_consent_retry_lineage.sql:4` drops `contractor_service_elections_consent_evidence_unique`;
- `db/migrations/0238_org_scoped_pending_invitations.sql:17` drops `auth_invitations_one_unresolved_per_email_idx`.

**Conclusion:** I found **no explicit index regression** from main into the integrated chain. This does not mean hot paths are well indexed; it means integration did not remove or weaken pre-existing explicit indexes. The remaining risk is predominantly a **query-pattern coverage gap**, especially on newer Phase-11/12 surfaces.

**Method caveat:** the replay covers explicit index DDL only. PostgreSQL also creates implicit btree indexes for `unique` constraints. The hot-table foundation constraints were manually inspected where relevant, especially `settlement_statements` (`db/migrations/0001_foundation.sql:836-862`), `settlement_lines` (`db/migrations/0001_foundation.sql:864-881`), `escrow_transactions` (`db/migrations/0001_foundation.sql:921-947`), `escrow_interest_postings` (`db/migrations/0001_foundation.sql:1025-1037`), and `audit_events` (`db/migrations/0001_foundation.sql:1083-1113`).


### 1.9 audit_events org_time drop validated (2026-12-18, artifact audit-events-write-amplification-2026-12-18)

Vacuum-controlled factorial measurement on the hottest write table: dropping the fully-redundant `audit_events_org_time` index saves ~7-8% write time (median 179ms -> 153ms per 4k-row batch); every production read shape verified unaffected (backward scan of org_created_idx serves ascending order; entity/chain paths use distinct indexes). `org_chain` registered as marginal second candidate. Contrast registered against the metric-results negative: same ~7% magnitude, opposite verdict, because write-path heat and redundancy evidence differ. Validated drop candidate joins the post-freeze ladder.

## 2. Existing relevant index baseline

Key existing indexes/constraints:

- `settlement_statements`:
  - foundation uniqueness `(organization_id, contractor_id, period_start, period_end, source_reference)` and `(id, organization_id)` at `db/migrations/0001_foundation.sql:859-860`;
  - `(organization_id, period_start desc, period_end desc)` at `db/migrations/0069_performance_indexes.sql:5-6`;
  - `(organization_id, contractor_id, period_start desc)` at `db/migrations/0069_performance_indexes.sql:8-9`.
- `settlement_lines`:
  - partial unique `(organization_id,line_type,source_reference)` at `db/migrations/0040_settlement_escrow_operational_accounting.sql:55-57`;
  - `(organization_id, settlement_statement_id)` at `db/migrations/0069_performance_indexes.sql:11-12`;
  - partial `(organization_id, purchase_schedule_id)` at `db/migrations/0234_purchase_settlement_payment_linkage.sql:16-18`.
- `freight_transactions`:
  - uniqueness `(organization_id, provider, contractor_id, external_record_id, revision_identifier)` and `(id, organization_id)` at `db/migrations/0041_settlement_freight_contract_reconciliation.sql:34-35`;
  - `(organization_id,contractor_id,freight_date,status)` at `db/migrations/0041_settlement_freight_contract_reconciliation.sql:39-40`.
- `reconciliation_records`:
  - `(organization_id, settlement_statement_id, reconciliation_type)` at `db/migrations/0043_reconciliation_settlement_linkage.sql:11`.
- `escrow_transactions`:
  - implicit unique `(escrow_account_id, sequence_number)` at `db/migrations/0001_foundation.sql:943`;
  - partial unique `(organization_id, settlement_line_id, transaction_type)` and `(organization_id, source_reference)` at `db/migrations/0044_escrow_settlement_line_linkage.sql:17-22`;
  - `(organization_id, escrow_account_id, transaction_date, sequence_number)` at `db/migrations/0069_performance_indexes.sql:30-31`;
  - `(organization_id, transaction_date)` at `db/migrations/0069_performance_indexes.sql:33-34`.
- `escrow_interest_periods`:
  - `(escrow_account_id, period_start, period_end)` at `db/migrations/0001_foundation.sql:1001`.
- `escrow_interest_postings`:
  - implicit unique `(organization_id, escrow_interest_period_id, escrow_transaction_id, posting_type)` at `db/migrations/0001_foundation.sql:1035`.
- `audit_events`:
  - `(organization_id, created_at)`, `(entity_type, entity_id)`, `(actor_user_id, created_at)` at `db/migrations/0001_foundation.sql:1111-1113`;
  - `(organization_id, created_at, id)` at `db/migrations/0060_integration_infrastructure_security_hardening.sql:78`;
  - `(organization_id, chain_sequence)` at `db/migrations/0064_audit_chain_sequence.sql:22`;
  - `(organization_id, created_at desc)` and `(organization_id, entity_type, entity_id)` at `db/migrations/0069_performance_indexes.sql:42-46`.
- `approval_events`:
  - `(organization_id,subject_type,subject_id,approval_scope,created_at)` at `db/migrations/0144_evidence_approval_primitives.sql:172-173`.
- ancillary pass-through linkage:
  - `(organization_id, charge_event_id, cycle_number, link_type)` at `db/migrations/0215_ancillary_charge_ledger_links.sql:43-44`;
  - partial `(organization_id, settlement_line_id)` at `db/migrations/0215_ancillary_charge_ledger_links.sql:45-47`;
  - partial `(organization_id, journal_entry_id)` at `db/migrations/0215_ancillary_charge_ledger_links.sql:48-50`.
- protected-floor detail surfaces:
  - `(organization_id, origin_settlement_statement_id)` at `db/migrations/0242_protected_floor_waterfall.sql:61-62`;
  - `(organization_id, settlement_floor_deferral_id, created_at, id)` at `db/migrations/0242_protected_floor_waterfall.sql:94-95`;
  - partial `(organization_id, settlement_statement_id)` at `db/migrations/0242_protected_floor_waterfall.sql:96-98`;
  - partial `(organization_id, reverses_event_id)` at `db/migrations/0246_pfres_erratum_pairing_ordering_activation.sql:52-54`.

## 3. Query-pattern gap matrix

Legend:

- **covered** — existing index shape is appropriate for the access pattern at expected scale;
- **partial** — index helps the filter/join but not the ordering or all equality keys;
- **uncovered** — no useful index shape found for the central access pattern;
- **structural** — indexes may help, but the dominant cost is query shape/aggregation/serialization.

### 3.1 Management `/settlements` hot surface

The CTO has already accepted this route as a post-freeze remediation item: a sustained ~3.3s server-side pre-first-byte hotspot caused by serial page queries and correlated `approval_events` subqueries (`lane-evidence/cto/perf-deadlane-adjudication-2026-12-16.md:5-9`). The current query inventory corroborates that diagnosis.

| Query | Pattern | Existing coverage | Verdict |
|---|---|---|---|
| freight feed, `app/(authenticated)/settlements/page.tsx:24` | `f.organization_id=$1 order by f.created_at desc limit 100` | freight window index is `(organization_id,contractor_id,freight_date,status)` (`db/migrations/0041_settlement_freight_contract_reconciliation.sql:39-40`); no org/`created_at` index | **uncovered for ordering** |
| settlement feed, `app/(authenticated)/settlements/page.tsx:25-29` | `ss.organization_id=$1 order by ss.created_at desc limit 100` | period indexes at `db/migrations/0069_performance_indexes.sql:5-9` do not order by `created_at` | **partial: org scan possible, sort remains** |
| settlement-line feed, `app/(authenticated)/settlements/page.tsx:30` | `sl.organization_id=$1 order by sl.created_at desc limit 150` | `(organization_id,settlement_statement_id)` at `db/migrations/0069_performance_indexes.sql:11-12` has no `created_at` ordering and no statement equality in this query | **uncovered for ordering** |
| reconciliation feed, `app/(authenticated)/settlements/page.tsx:31` | `organization_id=$1 order by created_at desc limit 50` | only `(organization_id,settlement_statement_id,reconciliation_type)` at `db/migrations/0043_reconciliation_settlement_linkage.sql:11` | **partial/uncovered for org-wide recency** |
| pass-through correction candidates, `app/(authenticated)/settlements/page.tsx:32-42` | outer links filtered by `organization_id` + `link_type='settlement_line'`; anti-exists by org/charge/cycle/link type; correlated latest approval lookup | anti-exists is well matched by `(org,charge_event,cycle,link_type)` at `db/migrations/0215_ancillary_charge_ledger_links.sql:43-44`; outer scan has no `(org,link_type,...)`, and approval lookup lacks `source_reference` in the leading equality prefix | **partial; high-priority structural hotspot** |
| classification candidates, `app/(authenticated)/settlements/page.tsx:44-50` | charge events filtered by org + provenance + classification + status, ordered by `created_at desc`; anti-exists artifact | artifact anti-exists is covered at `db/migrations/0222_pass_through_correction_governance.sql:217-221`; existing charge indexes at `db/migrations/0069_performance_indexes.sql:54-58` are contractor/catalog/date shaped, not provenance/status/recency shaped | **partial — CLOSED measured-covered 2026-12-18**: feed is index-driven via `escrow_transactions_org_date_idx`, limit-200 bounds scan breadth; no index work needed. See `escrow-scale-measurement-2026-12-18.md` |
| approval-stage subqueries, `app/(authenticated)/settlements/page.tsx:34` and `:46` | equality on org, subject type/id, scope, `source_reference`; latest by `created_at desc` | `(org,subject_type,subject_id,approval_scope,created_at)` at `db/migrations/0144_evidence_approval_primitives.sql:172-173` covers most equality keys but not `source_reference` | **partial; exact correlation-key index warranted** |

Important structural note: even perfect indexes do not remove the page-level serialization. Lines `17-51` issue multiple independent queries sequentially inside one `withDbContext` callback, and `withDbContext` uses one `PoolClient` transaction (`lib/db.ts:47-66`). `Promise.all` on that same client would still be pipelined/serialized by the client, so meaningful remediation requires query consolidation, carefully separated read connections, or a different data-access shape — not just adding indexes.

### 3.2 Settlement statement detail and contractor portal

| Query | Pattern | Existing coverage | Verdict |
|---|---|---|---|
| statement by id, management detail `app/(authenticated)/settlements/[id]/page.tsx:12`; portal detail `app/portal/settlements/[id]/page.tsx:12` | org + id (+ contractor in portal) | `(id,organization_id)` implicit unique from `db/migrations/0001_foundation.sql:860` | **covered** |
| lines for one statement, `app/(authenticated)/settlements/[id]/page.tsx:14`; portal `:14` | org + statement, ordered by `created_at` | `(org,statement)` at `db/migrations/0069_performance_indexes.sql:11-12`; ordering residual | **covered for filter; minor sort residual** |
| freight for one statement, `app/(authenticated)/settlements/[id]/page.tsx:15`; portal `:15` | org + `settlement_statement_id`, ordered by `freight_date` | no explicit/implicit index on `freight_transactions.settlement_statement_id`; PostgreSQL does not automatically index referencing FK columns | **uncovered** |
| reconciliation for one statement, `app/(authenticated)/settlements/[id]/page.tsx:16` | org + statement | exact index at `db/migrations/0043_reconciliation_settlement_linkage.sql:11` | **covered** |
| originated floor deferrals, `app/(authenticated)/settlements/[id]/page.tsx:17-22`; portal `:16-21` | org + origin statement | exact leading index at `db/migrations/0242_protected_floor_waterfall.sql:61-62` | **covered** |
| floor recoupments, `app/(authenticated)/settlements/[id]/page.tsx:24-30`; portal `:23-29` | org + settlement statement + event type, ordered by created/id | partial statement index at `db/migrations/0242_protected_floor_waterfall.sql:96-98`; sort residual | **mostly covered; small bounded result** |
| contractor statement CSV settlements, `app/portal/statement.csv/route.ts:10` | org + contractor, ordered by `period_end desc` | contractor index is ordered by `period_start desc` (`db/migrations/0069_performance_indexes.sql:8-9`), not `period_end` | **partial** |
| contractor statement CSV escrow, `app/portal/statement.csv/route.ts:11` | contractor’s accounts joined to transactions, ordered by transaction date | account uniqueness `(org,contractor,account_type)` at `db/migrations/0001_foundation.sql:917` plus per-account transaction index at `db/migrations/0069_performance_indexes.sql:30-31` make nested account scans plausible; cross-account merge/sort remains | **mostly covered at contractor scale** |

### 3.3 Escrow/reserve hot surface

| Query/action | Pattern | Existing coverage | Verdict |
|---|---|---|---|
| account balances on `/escrow-reserves`, `app/(authenticated)/escrow-reserves/page.tsx:20-28` | all org accounts left-joined to all transactions, grouped by account | `(org,account,date,sequence)` at `db/migrations/0069_performance_indexes.sql:30-31` can support ordered scan/grouping, but the aggregation itself remains full-tenant and heap/coverage dependent | **structural aggregation — CLOSED by measurement 2026-12-18**: irreducible scan confirmed, ~94% of runtime cost is direct-form RLS evaluation (8.7s/56,551 hits management vs 529ms/568 owner at 27k txns); scalar-RLS is the primary lever, incremental balance rollup is the only owner-cost-justified semantic candidate in the inventory. See `escrow-scale-measurement-2026-12-18.md` |
| org-wide transaction feed, `app/(authenticated)/escrow-reserves/page.tsx:29-33` | org filter, `order by transaction_date desc, sequence_number desc limit 200` | `(org,transaction_date)` at `db/migrations/0069_performance_indexes.sql:33-34` supports the first ordering key only | **partial** |
| org-wide interest-period feed, `app/(authenticated)/escrow-reserves/page.tsx:35` | org filter, `order by period_end desc limit 100` | only `(escrow_account_id,period_start,period_end)` at `db/migrations/0001_foundation.sql:1001`; org is not leading | **uncovered** |
| interest-calculation transaction history, `lib/actions/escrow.ts:187-190` | one account before period end, ordered by date/sequence | exact `(org,account,transaction_date,sequence_number)` at `db/migrations/0069_performance_indexes.sql:30-31` | **covered** |
| reconciliation/history reads, `lib/actions/escrow.ts:375-376`, `:440` | one account, ordered by date/sequence | exact `db/migrations/0069_performance_indexes.sql:30-31` | **covered** |
| sequence allocation, `lib/actions/escrow.ts:206`, `:284`, `:428`, `:522`, `:557` | `max(sequence_number)` for one account | implicit unique `(escrow_account_id,sequence_number)` at `db/migrations/0001_foundation.sql:943` can scan backward for max; writers are serialized by account-row locks such as `lib/actions/escrow.ts:179-184` and `:247-253` | **covered; no new sequence index recommended** |
| escrow account balance sums, e.g. `lib/actions/escrow.ts:274`, `:493-495`, `:555` | aggregate all transaction effects for one account | account-leading transaction index exists, but amount columns are not covering | **covered logically; possible covering-index refinement only** |
| idempotency lookup by source reference, `lib/actions/escrow.ts:258-265` and `:497-503` | org + exact `source_reference`, plus transaction type residual | exact leading `(org,source_reference)` at `db/migrations/0044_escrow_settlement_line_linkage.sql:21-22` | **covered** |
| duplicate reversal check, `lib/actions/escrow.ts:552` | org + `reversal_of_id` | no explicit index on `reversal_of_id`; FK does not create one | **uncovered** |
| interest-payment posting lookup, `lib/actions/escrow.ts:565-568`; join at `:258-263` | org + transaction + posting type, ordered by created | unique constraint starts `(org,escrow_interest_period_id,escrow_transaction_id,posting_type)` at `db/migrations/0001_foundation.sql:1035`, so transaction is not leading | **uncovered/partial** |

### 3.4 Audit/reporting surface

| Query | Pattern | Existing coverage | Verdict |
|---|---|---|---|
| reports audit feed, `app/(authenticated)/reports/page.tsx:23-29` | org, optional action/entity/date filters, `created_at desc limit 100` | `(org,created_at desc)` at `db/migrations/0069_performance_indexes.sql:42-43` is ideal for unfiltered recency | **covered for default hot path** |
| audit CSV export, `app/api/audit/export/route.ts:25-31` | same shape, limit 1000 | same | **covered for default hot path** |
| entity-type-filtered audit search | org + exact entity type + recency | `(org,entity_type,entity_id)` at `db/migrations/0069_performance_indexes.sql:45-46` can use org+entity type but cannot order by `created_at` | **partial** |
| action contains-search | `action ilike '%'||$1||'%'` | btree indexes cannot accelerate a leading-wildcard `ILIKE` | **structural; use exact filters or trigram design** |
| date-filtered audit search | `created_at::date >= ...` / `<= ...` | cast-to-date predicates are not the cleanest sargable form for a `created_at` btree; ordering may still use the recency index depending on selectivity | **partial/query-rewrite candidate** |
| audit-chain verification, `scripts/verify-audit-chain.ts:53-60` | full chain scan ordered by org key + chain sequence | `(org,chain_sequence)` exists at `db/migrations/0064_audit_chain_sequence.sql:22`, but this is a batch verification scan across all orgs including null-org ordering | **acceptable batch scan; not a user-facing index defect** |

### 3.5 Journal aggregation observation

The current synthetic smoke evidence identifies journal balance aggregation as the slowest measured query group: serial p95 **52.54ms**, concurrent p95 **97.45ms**, versus settlement index list serial p95 **15.46ms** and audit recent events serial p95 **3.12ms** (`docs/PERFORMANCE.md:35-45`). The measured query is defined at `scripts/performance-smoke.ts:158-165` and joins `journal_lines` → `journal_entries` → `ledger_accounts` → `chart_of_accounts`, then groups by account code.

Existing journal indexes at `db/migrations/0069_performance_indexes.sql:14-28` include org/date/status for entries and org/entry/account/contractor for lines. They are useful for selective entry reads, but the smoke aggregation scans all journal lines for one org. A btree cannot eliminate that aggregation. The `journal_entries` join in the smoke query also carries no date/status/selective predicate, so it does not reduce rows.

The general-ledger export at `app/api/finance/general-ledger.csv/route.ts:11-21` has a related but different shape: it scans org journal lines, joins the same dimensions, and sorts by entry/line recency with `limit 5000`. This deserves a separate production-shaped benchmark before index design.

**Verdict:** **superseded by measurement 2026-12-18** — see `journal-reporting-rls-measurement-2026-12-18.md`. On a scaled synthetic fixture (30,347 entries / 91,032 lines) with exact production query texts: runtime-RLS aggregation 4,476ms/245,324 hits vs owner-no-RLS **138ms/2,857 hits — a 32.4× policy-evaluation multiplier**. The aggregation geometry is NOT the problem; ~97% of measured cost is direct-form RLS evaluation (journal_lines ~65%, journal_entries ~24%, every join input pays). General-ledger export shows the same class at 9.5×. Covering-index and pre-aggregated rollup designs are deprioritized to unnecessary-if-scalar-pilot-lands. The earlier smoke evidence measured runtime-policy-inclusive cost and must not be read as query-geometry evidence.

### 3.6 Settlement mutation/write-path hot surface

The first pass above emphasized page reads. A second static pass over settlement mutations shows stronger coverage in several correctness-critical paths, but it also reinforces the freight-statement gap and adds two write-path candidates.

| Query/action | Pattern | Existing coverage | Verdict |
|---|---|---|---|
| duplicate/reissue statement check, `lib/actions/settlements.ts:79-85` | org + contractor + exact period + source-reference prefix | foundation unique `(organization_id,contractor_id,period_start,period_end,source_reference)` at `db/migrations/0001_foundation.sql:859` | **covered** |
| overlapping-period precheck, `lib/actions/settlements.ts:87-94` | active org/contractor overlapping date range | exclusion constraint on org, contractor, daterange re-created at `db/migrations/0244_protected_floor_lifecycle_repair.sql:235-244` | **covered** |
| draft freight selection, `lib/actions/settlements.ts:106-114` | org + contractor + contract + approved status + date range + unassigned-only, ordered by freight date | existing window index is `(organization_id,contractor_id,freight_date,status)` at `db/migrations/0041_settlement_freight_contract_reconciliation.sql:39-40`; it helps contractor/date but not contract equality, status ordering, or unassigned-only selectivity | **partial; write-path scale candidate** |
| ancillary authorized-charge selection, `lib/actions/settlements.ts:171-186` | org + contractor + authorized status + service-date range/order | contractor/service-date index at `db/migrations/0069_performance_indexes.sql:54-58`; status is residual but date ordering is supported | **mostly covered** |
| open protected-floor deferral sweep, `lib/actions/settlements.ts:195-205` | org + contractor open balances ordered by deferral creation | contractor/created index at `db/migrations/0242_protected_floor_waterfall.sql:59-62` plus deferral-event index at `:94-98` | **covered** |
| approval-time staging-line validation, `lib/actions/settlements.ts:401-418` | org + statement + line type | statement-leading settlement-line index at `db/migrations/0069_performance_indexes.sql:11-12` | **covered** |
| approval-time premature recoupment check, `lib/actions/settlements.ts:420-433` | org + statement + event type plus anti-exists reversal | statement index at `db/migrations/0242_protected_floor_waterfall.sql:96-98` and reversal index at `db/migrations/0246_pfres_erratum_pairing_ordering_activation.sql:52-54` | **covered** |
| unresolved reconciliation check, `lib/actions/settlements.ts:437-442` | org + statement + open/exception status | exact leading statement index at `db/migrations/0043_reconciliation_settlement_linkage.sql:11` | **covered** |
| posting-time settlement-line load, `lib/actions/settlements.ts:1265` | org + statement | exact statement-line index | **covered** |
| posting-time freight state transition, `lib/actions/settlements.ts:1447`; reversal-time reopen at `lib/actions/settlements.ts:995-1009` | update rows by org + settlement_statement_id | no index on `freight_transactions.settlement_statement_id` | **uncovered; same gap as detail reads but on write path** |
| ancillary recognition reversal lookup, `lib/actions/settlements.ts:910-912` | org + journal `reversal_of_id` + posted status ordered by created_at | existing journal-entry indexes at `db/migrations/0069_performance_indexes.sql:14-18` are org/date/status shaped; no reversal-of index | **uncovered; low-frequency but clear FK lookup gap** |
| purchase installment state load, `lib/lifecycle/purchase-payment-allocation.ts:62-99` | installments by org+schedule ordered by installment number; applications by payment event | implicit unique `(organization_id,purchase_schedule_id,installment_number)` at `db/migrations/0033_contractor_equipment_ownership_lifecycle.sql:170`; application unique/index shapes at `db/migrations/0234_purchase_settlement_payment_linkage.sql:414-423` | **covered** |
| unreconciled purchase-payment probe, `lib/lifecycle/purchase-payment-allocation.ts:121-137` | payment events by org+schedule plus anti-exists applications | schedule/date payment index at `db/migrations/0069_performance_indexes.sql:36-40` and payment-event-leading application uniqueness at `db/migrations/0234_purchase_settlement_payment_linkage.sql:414` | **covered** |

The highest-value additional write-path design is therefore not a broad settlement-write index program. It is the same missing `freight_transactions(organization_id,settlement_statement_id,...)` shape already identified for detail reads, plus a narrowly scoped draft-selection index if larger tenants accumulate substantial historical freight per contractor/period.

### 3.7 Performance-intelligence domain follow-up

A dedicated follow-up audit covers the Phase-10 performance-intelligence schema and query surfaces in `lane-evidence/latency-optimizer/performance-index-gap-analysis.md`; `lane-evidence/latency-optimizer/performance-index-measurement-reconciliation.md` then reconciles that static matrix with Metric lane EXPLAIN/scale evidence. The central finding remains a shape mismatch rather than an integration regression, but the measured evidence changes the ordering: PostgreSQL already uses existing snapshot/observation btrees on key paths, while the confirmed costs are structural write round trips, join fan-out, scan breadth, and correlated subqueries.

Revised design-only priority candidates from that reconciliation:

- capture exact current plans and instrument calculation phases before any performance-domain index experiment;
- design cross-snapshot write batching for the remaining per-group snapshot/metric-result insert loop, guarded by bit-identical output and idempotency counts;
- rewrite the observation driver join fan-out and add lower bounds for point-in-time rolling calculation/backtest scans before assuming a period-type-leading index is needed;
- consolidate command-center driver/equipment correlated subqueries before reshaping snapshot indexes;
- clarify the missing observation `period_type` predicate in the command-center metric-rate aggregate and rewrite the snapshot-history `coalesce(driver_id::text,'')` expression mismatch before indexing around them;
- treat snapshot/observation index reshaping as replacement/consolidation experiments with write-cost guardrails, not additive defaults;
- validate org-time recency indexes selectively for canonical events, inspections, telematics, load offers, equipment incidents, obligations, complaints, and compliance records only after exact current plans show need.

These are post-freeze measurement/design items only; none is part of the `/settlements` P0 remediation ordering below.

### 3.8 Freeze-violation migration-delta historical review

`lane-evidence/latency-optimizer/freeze-violation-migration-delta-index-review-2026-12-18.md` audits the preserved product bytes from freeze-violating commits `87cb4ec5` through `4325b7ea` separately from the main-versus-integration baseline. Enforcement restoration `2b46dc2f` has since removed those bytes from the canonical chain, so this is historical/re-landing input rather than current-chain evidence. Its findings are:

- no immediate missing-index regression in the reviewed legal-artifact approval/generation paths;
- the presentation-approval read is covered by the uniqueness-backed required-document/generated-document btree, while the explicit workflow-leading btree had no matching query-shape consumer in the reviewed content;
- initial package retry and generated-document slug lookups are covered by the reviewed unique btrees;
- lifecycle-supplement assembly history is a real but low-volume measurement-gated gap if re-landed;
- the settlement-dispute lifecycle validation is covered by primary-key lookup;
- independently of the violation episode, the equipment page's pre-existing organization/time recency feeds are now measured in `lane-evidence/latency-optimizer/equipment-recency-index-measurement-2026-12-18.md`.

The equipment measurement changes the static gap interpretation: org/time indexes alone were not selected because the application SQL lacks explicit organization equality predicates and RLS supplies organization visibility through an actor-dependent OR. The strongest bounded candidate is therefore not an index-only patch; it is a row-equivalent history-query explicit-organization rewrite plus validation of `(organization_id,occurred_at desc)`. The unbounded assignment feed is primarily a product-semantics/pagination problem, not an indexable recency-feed problem.

The review does not ratify the freeze violation, reopen product surfaces, or update corpus RLS counts for restored-away content.

### 3.9 Performance calculation phase and observation-scan measurement

`lane-evidence/latency-optimizer/performance-calculation-phase-instrumentation-2026-12-18.md` provides the first exact bounded calculation decomposition on the canonical-244 scratch substrate. For a rolling_90 target period under `lpos_runtime_system`, the insert run created 64 snapshots / 1,408 metric results; measured query time split into observation fetch 1,733.257ms (47.2%), metric-result inserts 1,568.507ms (42.7%), and snapshot inserts 306.427ms (8.3%). The no-op rerun was dominated by observation fetch (85.7% of measured query time).

The scan factorial changes the performance-domain gap ordering:

- direct-policy exact upper-only scan: 1,473.848ms / 17,916 root shared hits for 16,896 rows;
- rolling_90 lower-bound with current join: 369.411ms / 4,575 hits for 4,224 rows;
- lower-bound plus no-SQL-driver-join shape: 221.942ms / 4,539 hits;
- scalar observation SELECT policy probe, lower-bound/no-join shape: 56.894ms / 316 hits;
- scalar policy alone on the exact upper-only shape: 394.195ms / 1,030 hits.

The existing observation btree was selected for the lower-bound shape, so the first gap is not proof of a missing replacement index. It is a combination of scan semantics (missing lower bound), join fan-out, and direct actor-policy evaluation. A range-first observation-index replacement remains a later consolidation experiment after the query rewrite and scalar-policy pilot are independently measured.

## 4. Highest-confidence gaps, ranked

### P0 — directly tied to the CTO-acknowledged `/settlements` hotspot

`lane-evidence/latency-optimizer/settlements-performance-remediation-design.md` now supersedes the earlier static ordering in this subsection. Exact runtime-management decomposition on a populated current-migration substrate found zero ancillary charge/link/approval rows and identified the ordinary settlement-lines/freight recency feeds as the dominant measured database cost. Treat the approval/link items below as populated-fixture hazards, not as the assumed primary cause of Angel's measured hotspot.

1. **Settlement-lines management recency feed is the first measured index/structure gap.** `app/(authenticated)/settlements/page.tsx:30` orders all org lines by `created_at desc` before `limit 150`; existing statement/scoped indexes do not support that recency ordering (`db/migrations/0069_performance_indexes.sql:11-12`). Scratch evidence in the remediation design showed the exact query improving from 552.1ms/23,648 root buffers to 16.4ms/410 buffers with a narrow `(organization_id,created_at desc)` experiment index, with further benefit from removing/deferring the redundant parent join.
2. **Freight management recency feed is the second measured index gap.** `app/(authenticated)/settlements/page.tsx:24` orders all org freight by `created_at desc` before `limit 100`; the existing index is contractor/freight-date shaped (`db/migrations/0041_settlement_freight_contract_reconciliation.sql:39-40`). Scratch evidence showed 400.9ms/8,474 buffers falling to 7.7ms/215 buffers with `(organization_id,created_at desc)`.
3. **RLS actor-policy evaluation is a systemic multiplier.** The settlement policies repeatedly invoke `app_actor_type()` per candidate row (`db/migrations/0011_contractor_rls_hardening.sql:35-43`, `db/migrations/0021_contractor_internal_access_deny.sql:44-54`, `db/migrations/0042_freight_contractor_rls.sql:3-17`). The actual-policy scratch experiment in `lane-evidence/latency-optimizer/settlements-rls-policy-experiment-2026-12-17.md` preserved measured management/contractor/anonymous visibility while reducing alternating-median exact-query costs from 74.6ms/410 hits to 5.6ms/78 hits (existing lines), 34.9ms/320 to 2.9ms/22 (lines rewrite), 29.7ms/215 to 5.3ms/15 (freight), 328.1ms/1,036 to 5.2ms/87 (statements), and 34.4ms/77 to 1.6ms/3 (contractors). This requires a separate security-reviewed policy pilot; it is not a reason to weaken RLS. The corpus-wide follow-up in `lane-evidence/latency-optimizer/rls-policy-performance-audit-2026-12-17.md` found 295 active public policies across 186 tables, zero scalar-wrapped actor/context expressions, at least 919 logical actor call sites, and two policy-overlap cases (`escrow_accounts` exact duplication; `equipment_units` narrower/broader overlap) requiring security adjudication.
4. **Approval correlation key is incomplete, but currently unexercised by the measured fixture.** The subqueries at `app/(authenticated)/settlements/page.tsx:34` and `:46` include `source_reference`, while `approval_events_subject_idx` stops at `(org,subject_type,subject_id,approval_scope,created_at)`. Keep the post-freeze design for an equality prefix `(organization_id,subject_type,subject_id,approval_scope,source_reference)` followed by `created_at desc`, but measure it on a fixture that actually contains ancillary approval rows.
5. **Outer pass-through ledger-link scan is not shaped for `link_type`.** `app/(authenticated)/settlements/page.tsx:40-42` starts from links with `organization_id` + `link_type='settlement_line'`; existing link indexes are charge/cycle or settlement-line-id shaped (`db/migrations/0215_ancillary_charge_ledger_links.sql:43-50`). Design either `(organization_id,link_type,settlement_line_id)` / `(organization_id,link_type,charge_event_id,cycle_number)` or rewrite the query to drive from recent posted statements after populated-fixture evidence.
6. **Serial independent page queries remain structural but are now residual rather than first priority.** Index additions and RLS evaluation reduction address total database work; query batching may hide latency but does not inherently reduce that work. Measure batching only after the recency/RLS fixes.

### P1 — clear hot-path missing indexes

7. `freight_transactions` statement detail: **evidence-supported 2026-12-18** — exact-query measurement shows a full seq scan of the whole freight table per detail view (13 rows returned); `(organization_id,settlement_statement_id,freight_date)` is the one clearly justified new index in the settlements read domain. See `settlement-detail-writepath-measurement-2026-12-18.md`.
8. `freight_transactions` draft-selection write path: **measured-COVERED 2026-12-18, closed negative** — exact production shape uses `freight_transactions_settlement_window` at 0.2ms/7 hits; no index work needed (`settlement-detail-writepath-measurement-2026-12-18.md`).
8b. `equipment_assignments` contractor portal access: **evidence-supported hypothesis, validated-partial 2026-12-18** — exact-multiset + planner adoption confirmed in scaled clone, but magnitude scale-dependent and partially derivative of RLS-probe service; see `candidate-index-validation-2026-12-18.md`. Original finding: — the portal dashboard's assignments query seq-scans the whole table per page view (230 rows from 8,070 at fixture scale, 177.5ms as contractor actor); only equipment-leading indexes exist. `(organization_id,contractor_id,assigned_at desc)` is the second clearly justified new index in the measurement program. See `portal-dashboard-measurement-2026-12-18.md`.
9. `journal_entries.reversal_of_id`: plan-shape hazard confirmed 2026-12-18 (scan without reversal-leading access; linear in journal volume) but lower exposure — infrequent write-path event, not per-page-view. Partial index remains justified-but-secondary; see `settlement-detail-writepath-measurement-2026-12-18.md`.
10. `freight_transactions` management recency feed: **VALIDATED-strong 2026-12-18 as P6e** — 8,082→215 hits deterministic plan evidence on clean substrate (`substrate-integrity-and-settlement-feed-recency-2026-12-18.md`).
11. `settlement_statements` management recency feed: **registered-candidate by doctrine analogy** — scan-dominated recency shape covered by the boundary doctrine family; the KPI-feed variant `(org, period_end desc)` is P6g. No independent validation artifact; production-scale EXPLAIN gate applies.
12. `settlement_lines` management recency feed: **VALIDATED-strong 2026-12-18 as P6f** — 23,648→411 hits deterministic plan evidence, worst buffer count of the settlements page closed (same artifact).
13. `escrow_transactions.reversal_of_id`: add/design partial `(organization_id,reversal_of_id)` where non-null for `lib/actions/escrow.ts:552`.
14. `escrow_interest_postings` by transaction: add/design `(organization_id,escrow_transaction_id,posting_type,created_at)` for `lib/actions/escrow.ts:565-568` and the interest-payment join at `:258-263`.

### P2 — ordering refinements and selective-report indexes

15. Org-wide escrow transaction feed: **measured-COVERED, closed negative 2026-12-18** — index-driven via existing `escrow_transactions_org_date_idx`; limit-200 truncation bounds scan breadth. No index work needed (`escrow-scale-measurement-2026-12-18.md` §2).
16. Org-wide escrow interest periods: **measured trivial, closed negative** — 56.2ms/32 hits at 27k-transaction scale, index-driven already (same artifact).
17. Contractor statement CSV: `(organization_id,contractor_id,period_end desc)` or a combined `(period_end desc,period_start desc)` shape for `app/portal/statement.csv/route.ts:10`.
18. Reconciliation recency feed: `(organization_id,created_at desc)` for `app/(authenticated)/settlements/page.tsx:31` and escrow-flavored reconciliation feeds.
19. Entity-filtered audit search: evaluate `(organization_id,entity_type,created_at desc)`; do not add blindly because `entity_id` lookups already use the existing shape.
20. Audit date filters: rewrite date predicates to half-open timestamp ranges rather than `created_at::date` comparisons; evaluate before adding indexes.
21. Action contains-search: prefer exact action selection or a controlled trigram index design if free-text contains-search is a real operator requirement.

### P3 — structural reporting designs, not first index patch

22. Escrow full-tenant balance rollup: **SUPERSEDED — re-prioritized to P11 2026-12-18.** The deprioritization premise (no scale evidence) was cured by measurement, and the result inverted the verdict: the accounts balance aggregation is the **worst absolute query in the program** — 8,682ms/56,551 hits under runtime management RLS at merely 27k transactions, vs 528.9ms/568 owner. Unlike journal aggregation the scan is semantically irreducible (every transaction genuinely contributes to a balance), making incremental balance rollup the inventory's ONLY owner-cost-justified rollup candidate — now P11 in the capstone, composing with the scalar pilot (`escrow-scale-measurement-2026-12-18.md`).
23. Journal balance aggregation: **measured and deprioritized 2026-12-18** — `journal-reporting-rls-measurement-2026-12-18.md`: owner-cost aggregation of 91k lines is 138ms (acceptable reporting cost); the 52.54ms smoke number was predominantly policy evaluation. Covering index / pre-aggregated model unnecessary if scalar pilot lands.
24. Classification candidate scan: if legacy-classification review remains common, design a selective provenance/recency index or a dedicated queue table rather than repeatedly scanning charge events.

## 5. Required post-freeze measurement protocol

Before any index lands:

1. Capture `EXPLAIN (ANALYZE, BUFFERS)` for each P0/P1 query on lifecycle-scale synthetic data.
2. Repeat at a larger disposable fixture (the documented drill supports 100–250 contractors and 24–48 months in `docs/PERFORMANCE.md:22-31`).
3. Record row counts, shared hit/read blocks, planning/execution time, and whether the proposed index is actually selected.
4. Measure write amplification on migration-heavy lifecycle simulation, especially for append-only `audit_events`, `escrow_transactions`, and settlement line insert paths.
5. Land the smallest index batch first; do not combine structural query rewrites and index changes in one measurement unless the experiment is intentionally factorial.
6. Keep the `/settlements` remediation evidence-separated: first validate/land the measured lines/freight recency-feed design, then evaluate the RLS scalar-initplan pilot, then populated-fixture approval/ledger-link hazards, and only then residual query batching or broader feed indexes.

## 6. Bottom line — final, consolidated 2026-12-19

Integration did **not** regress existing explicit indexes relative to main; the chain adds coverage for new protected-floor and purchase-linkage paths. The measurement program this audit launched is complete across every surface class — pages, API routes, write paths, calculation service, boundedness registry — and the authoritative program document is the capstone synthesis. Final shape of the findings:

1. **The dominant systemic lever is scalar-initplan RLS conversion** (P1) — five independent evidence lines, worst case 8,682ms/query on escrow accounts aggregation; measured ~48× scan-cost collapse even with zero index involvement. Zero scalar-wrapped policies exist in the corpus of 295.
2. **Seven evidence-supported indexes** (P6a–g): four validated-strong, one strong-contingent on pagination, one validated-partial, one registered-candidate — governed by the boundary doctrine: org-time recency indexes serve iff the driving scan+sort dominates and the limit truncates before expensive joins. Every adoption requires P3b predicate-explicitness repair on no-org-predicate surfaces (measured necessary, non-contingent — `scalar-index-access-closure-2026-12-18.md`).
3. **Byte-exact validated rewrites** (P2–P5) for join-deferral and scan-reduction shapes where measurement proved benefit; join-deferral on equipment honestly measured exact-equal-negative.
4. **Write-path ceilings honest** (P7/P8): batching 5–6× snapshots, ~1.46× metrics; incremental windows the largest write lever. P8b validated `audit_events_org_time` drop (~7–8% write savings on hottest write path, all read shapes verified unaffected).
5. **Semantic rollups exactly two**: P10 journal-period (geometry-cheap, optional), P11 escrow incremental balance (owner-cost-justified, composes with P1).
6. **Prohibitions measurement-backed** — the lane's negative results are first-class deliverables saving post-freeze engineering time; see capstone §3.
7. **Correctness-adjacent defects** surfaced regardless of performance: backtest ordering non-total, unbounded assignments feed, tie-non-total compliance ordering — plus the complete four-hazard boundedness registry closed by one product pagination batch.

Execution readiness: v2-landing byte-verification manifest pre-staged (mechanical hash comparison); cloud-validation protocol authored for the index family; scalar pilot design complete with cloud A/B. The lane's residual duties are monitoring-only.
