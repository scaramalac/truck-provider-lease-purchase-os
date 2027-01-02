# Shadow-measurement adjudication — transition-guard program (2027-01-02)

Lane: `devin/shadow-measurement-adjudication` (worktree `/home/ubuntu/adjudicate-wt`, canon tip post-closure).
Deliverable: adjudication document only. No migration is written here; implementation follows Stan's review rhythm.

## 1. Authority extraction — what 0313–0319 actually registered

The migrations are the authority. Extraction method: fresh-chain verification database
`lpos_verify_adjudicate` created from template `lpos_invprobe`, missing migrations applied in
tree order with `psql -1 -v ON_ERROR_STOP=1 -f` and each registered in `schema_migrations` with
filename+sha256 (0307, 0308, 0309, 0310, 0311, 0315, 0316, 0317, 0318, 0319 — all applied clean;
0307–0311 were absent from the template chain and are prerequisite ordering texture, not guard
machinery). Registry state queried directly from the migrated chain:

- `status_transition_guard_tables`: **84 attachments — 36 enforce-mode tables, 48 shadow-mode tables.**
- `status_transition_registry`: **1153 edges — 427 enforce-mode, 726 shadow-mode.**
- `legal_document_templates` and `legal_document_versions` are **never attached** — no trigger, no
  registry row, deliberately unguarded (adjudicated in §4).

The 48 shadow-mode tables, by batch: 0314: accounting_periods. 0315: ifta_compliance_events,
ifta_service_enrollments, tax_compliance_filings. 0316: contract_instances,
contract_package_assemblies, legal_deadlines, legal_document_exceptions, legal_workflow_definitions,
legal_workflow_instances, legal_workflow_stage_instances, legal_workflow_versions,
signature_provider_configurations, signature_reconciliation_runs. 0317: contractor_compliance_records,
contractor_disputes, contractor_onboarding_tasks, equipment_acquisition_records,
equipment_financing_delinquency_events, equipment_repossession_recovery_events,
maintenance_projected_obligations, maintenance_service_orders, purchase_schedules. 0318:
business_config_versions, chart_of_accounts, company_location_records,
conflict_of_interest_register, corrective_actions, entity_jurisdiction_records, launch_gates,
ledger_accounts, legal_entities, management_decisions, organizations, regulatory_change_register,
risk_register, workflow_instances. 0319: performance_alert_events, performance_availability_records,
performance_coaching_plans, performance_compliance_records, performance_data_quality_assessments,
performance_drivers, performance_financial_obligations, performance_ingestion_runs,
performance_safety_gates, performance_score_disputes, performance_scorecard_policies.

## 2. Guard semantics that control the adjudication (byte-verified, 0313 lines 130–230)

Reading `public.enforce_status_transition()` exactly:

1. Status-preserving updates return before any registry consultation — self-transitions and sticky
   writes never fire the guard.
2. Table mode `enforce` + **edge absent** for the invoking actor class → exception (closed-world
   refusal). This is the only breakage channel.
3. Table mode `enforce` + edge `enforce` → allowed silently.
4. Edge present but `shadow` (any table mode) → **allowed and measured** (shadow event inserted,
   `return NEW`).

Consequence that shapes every verdict below: promoting a table to enforce does **not** break the
synthetic arrangement estate, because arrangement edges are already shadow-registered and remain
permitted-but-measured. The enforcement teeth bite only on *completely unregistered* edges — i.e.
edges neither production-byte-verified nor arrangement-observed. Arrangement edges are registered
overwhelmingly for `actor_class='system'`, while production ceremonies write in the
management/contractor lanes, so actor-class discrimination is real enforcement, not ceremony.

A second consequence: ten shadow tables already carry pre-positioned **enforce-mode edges** inside
the registry (extracted byte-for-byte in §5) — the batch migrations ratified compact production
texture at edge level but deferred the table-mode flip. For those tables the adjudication question
is narrow: is the pre-positioned enforce set *complete* against production bytes?

## 3. Measurement method

Per shadow table, three evidence planes:

1. **Static write-plane analysis.** Every `insert into <table>` / `update <table>` in `lib/**`,
   `app/**`, `scripts/**` (tests and `lib/generated` excluded), classified production
   (`lib/`, `app/`) vs arrangement (`scripts/seed.ts`, `scripts/performance-seed.ts`,
   `scripts/simulate-lifecycle.ts`). Parameterized status writes were traced to their parameter
   arrays and form-parse schemas byte-by-byte. Migration-tree writes (`db/migrations/*.sql`) were
   scanned separately for definer-machinery and bootstrap writes. Scanner false positives from
   `<prefix>_status=` column matches (e.g. `title_transfer_status`, `counsel_review_status`) were
   individually re-verified by reading the write sites.
2. **Seed-distribution evidence.** Distinct status values per table in the fresh-chain verify DB
   (arrangement texture as seeded).
3. **Shadow-event sink.** 247 events exist in the template chain but cover only pilot/B1 tables
   (settlement_statements 96, purchase_schedule_installments 44, freight_transactions 32,
   posting_batches 25, accounting_periods 18, reconciliation_records 16, journal_entries 8,
   settlement_negative_balance_write_offs 8) — the sink carries no B3–B6 measurement yet, so static
   byte-analysis is the primary evidence and the sink is cited where present. This absence is
   itself a finding: **the shadow-measurement program has not yet measured anything for 45 of 48
   shadow tables because the arrangement estate has not been re-run against a post-closure chain.**

## 4. legal_document_templates / legal_document_versions — deliberate non-guarding is BYTE-CORRECT

Verdict: **unguarded is correct** (2 tables).

- `legal_document_templates.status` is `text not null` with **no CHECK constraint on status**. The
  only table CHECK constraints are `legal_document_templates_document_classification_check`
  (document_classification enum) and `legal_document_templates_source_hash_check` (sha256 format).
  Verified against the migrated chain: `pg_constraint` for `legal_document_templates` carries
  exactly those two CHECK rows.
- `legal_document_versions.status` and `counsel_review_status` are both `text not null` with **zero
  status CHECK constraints** — the only CHECKs are hash-format constraints
  (`docx_sha256_check`, `html_sha256_check`, `source_hash_check`, `legal_pdf_hash_format`).
- 0316's narration (lines 13–17) is byte-confirmed: status values are copied verbatim from package
  content in `lib/legal-package.ts`; guarding unconstrained text would require enumerating a value
  domain the schema does not even constrain, let alone transitions — enforcement theater exactly as
  the census warned. Prerequisite before any future guard: schema-level domain canonicalization
  (a CHECK-constrained enum), then a fresh census of write texture. Until the domain is
  constrained, even shadow measurement is low-value because the value space is unbounded.

## 5. Verdict class A — PROMOTE TO ENFORCE (11 tables)

Standard applied: production write texture fully cataloged, edges enumerable, arrangement texture
already shadow-registered so the flip cannot break the synthetic estate. For each: the exact
migration-ready registrations. Note that several edges already exist in shadow mode — the migration
flips their mode; edges marked NEW are additions.

### 5.1 contractor_onboarding_tasks — PROMOTE (edges already enforce-mode; flip table only)

Production texture, complete:
- Birth `open`, management lane — `lib/actions/lifecycle.ts:256`
  (`insert into contractor_onboarding_tasks(...,status) values($1,$2,$3,$4,$5,'open')`),
  inside `reviewContractorApplicationAction` under `requirePermission('contractor.onboarding.manage')`.
- `open → completed`, management lane — `lib/actions/lifecycle.ts:269`
  (`update contractor_onboarding_tasks set status='completed',completed_by=$3,...`),
  the only status mutation in production bytes.
- No other production write exists; `not_applicable` appears only in a read-side filter
  (`lifecycle.ts:190`) and is never written by production.

Migration-ready registration (both rows **already present in enforce mode, 0317 lines 58–59** —
the only required change is `status_transition_guard_tables.enforcement_mode='enforce'`):
```
(contractor_onboarding_tasks, status, NULL→'open',      management, enforce)  -- birth, lifecycle.ts:256
(contractor_onboarding_tasks, status, 'open'→'completed', management, enforce) -- completion, lifecycle.ts:269
```
Domain is CHECK-constrained; arrangement births (10 shadow edges) stay measured.

### 5.2 contractor_compliance_records — PROMOTE (edges already enforce-mode; flip table only)

Production texture, complete:
- Birth `submitted`, management — `lib/actions/lifecycle.ts:167-169`
  (`values($1,$2,$3,'submitted',$4,...)`) in `upsertComplianceRecordAction`.
- `submitted → verified`, management — `lib/actions/lifecycle.ts:180/195`
  (`update ... set status='verified'`). The update carries no from-discipline, but production
  births only `submitted`, so the reachable production edge set is exactly this one edge; any
  arrangement-born row in another state being verified is arrangement texture, measured not
  ratified. Seed distribution in verify DB: `[verified]` only — consistent.
- Schema domain `('pending','submitted','verified','expired','rejected','not_applicable')`
  (0033 line 64): `expired`/`rejected`/`not_applicable` have **no production write path at all** —
  closed-world enforcement correctly refuses them in serving lanes until a ceremony ships.

Migration-ready registration (already enforce, 0317):
```
(contractor_compliance_records, status, NULL→'submitted',      management, enforce)
(contractor_compliance_records, status, 'submitted'→'verified', management, enforce)
```

### 5.3 purchase_schedules — PROMOTE (birth edge already enforce-mode)

Production texture, complete:
- Birth `draft`, management — `lib/actions/lifecycle.ts:943` (`values(...,'draft',$12,...)`).
- **Zero production status transitions.** The only `update purchase_schedules` statements in
  production bytes write `title_transfer_status` (`lifecycle.ts:491`), not `status`. Every
  transition into `active`/`completed`/`terminated` is arrangement texture in
  `scripts/simulate-lifecycle.ts:979,1292` — and those transitions are already shadow-registered
  for `actor_class='system'` (`active→completed`, `active→terminated`, plus arrangement births, all
  shadow), so the simulate estate cannot break.
- Seed distribution `[active,completed,draft,terminated]` is therefore pure arrangement evidence.

Migration-ready registration (birth already enforce, 0317):
```
(purchase_schedules, status, NULL→'draft', management, enforce)  -- already registered; flip table mode
```
Honest limit: the product obviously intends activation/payoff transitions; they are unimplemented
in serving lanes. Enforcement is correct *because* closed-world refusal is the fail-closed posture
for an unimplemented money lifecycle — when the payoff ceremony ships, its author registers the
edges in the same migration.

### 5.4 contract_instances — PROMOTE (one NEW enforce edge)

Production texture, complete:
- Birth `draft`, management — `lib/actions/contracts.ts:394` area
  (`values($1,$2,$3,$4,'1.1.0-substantive-review-pending-counsel-2026-12-11','counsel_unresolved','draft',$5,false,true)`).
- `lib/contracts/generation.ts:56` updates only `transaction_type`/`input_hash`; `generation.ts:330`
  updates only `rendered_hash`. **No production write anywhere (lib/app/migrations/definer
  machinery) transitions `status`.** Seed distribution `[draft,executed]` — `executed` is pure
  arrangement texture; the execution ceremony is unimplemented (0316 narration byte-confirmed).

Migration-ready registration:
```
(contract_instances, status, NULL→'draft', management, enforce)  -- NEW enforce edge; shadow twin exists at 0316
```
Existing shadow births (`NULL→draft` for system+management) remain for arrangement measurement.
Implementation note: the shadow `NULL→draft/management` row and the new enforce row cannot both
exist for the same actor class — the migration **flips** the existing management shadow edge to
enforce rather than inserting a duplicate (the unique index on
`(table_name,column_name,coalesce(from_status,''),to_status,actor_class)` forbids both).

### 5.5 contract_package_assemblies — PROMOTE (flip existing shadow births to enforce)

Production texture, complete:
- Birth `assembled`, management, two write sites: `lib/contracts/generation.ts:316`
  (`values($1,$2,$3,$4,$5,'assembled',...)`) and `app/api/legal-documents/package-zip/route.ts:51`
  (`values($1,$5,'assembled',$2,$3,$4)`, management lane per `withDbContext` at line 50).
- Zero transitions anywhere. Zero rows in seed — arrangement does not even exercise the plane.

Migration-ready registration:
```
(contract_package_assemblies, status, NULL→'assembled', management, enforce)  -- flip existing shadow edge
```

### 5.6 equipment_acquisition_records — PROMOTE (edge already enforce-mode)

Production texture: birth `inventory`, management — `lib/actions/equipment-group.ts:57`
(`values(...,'inventory',true)`). Zero updates anywhere in production or arrangement writes
scanned; seed distribution `[placed,ready_for_placement]` shows arrangement transitions exist in
the fixture estate (already shadow-registered for system). Registration already present:
```
(equipment_acquisition_records, status, NULL→'inventory', management, enforce)  -- already enforce; flip table
```

### 5.7 equipment_financing_delinquency_events — PROMOTE (edges already enforce-mode)

Production texture: birth-only with event-type-derived status —
`lib/actions/equipment-group.ts:94` params byte-traced:
`parsed.eventType === 'cured' || 'reinstated' → 'cured'`; `'default' → 'defaulted'`; else `'open'`.
Zero updates anywhere. Three births already enforce-registered:
```
(NULL→'open', management, enforce); (NULL→'cured', management, enforce); (NULL→'defaulted', management, enforce)
```

### 5.8 equipment_repossession_recovery_events — PROMOTE (edge already enforce-mode)

Production texture: birth `open` only — `lib/actions/equipment-group.ts:120`
(`values($1,...,'open','counsel_review_required',$11,true)`). Zero updates anywhere.
```
(equipment_repossession_recovery_events, status, NULL→'open', management, enforce)  -- already enforce; flip table
```

### 5.9 ifta_compliance_events — PROMOTE (edges already enforce-mode)

Production texture: birth `not_started`, management — `lib/actions/supplemental.ts:43`
(`values($1,...,'not_started',$9,...)`). Zero production updates. The 0315 batch already
enforce-registered `NULL→not_started` for management AND system plus `NULL→in_preparation` for
system (the seed arrangement births in_preparation directly — registered as system enforce, a
batch-consistent ratification of arrangement-lane texture that does not widen serving lanes).
Flip table mode only.

### 5.10 launch_gates — PROMOTE (flip the 15 byte-reachable transition edges; births stay shadow)

Production texture, complete and purely functional:
- **Zero production births** — gates are arrangement-bootstrapped (`scripts/seed.ts:762`), a
  synthetic-estate control plane. Births remain system/shadow exactly as registered.
- Transitions: `lib/actions/launch-gates.ts:67` writes `status=$1` where the value is computed by
  the pure function `statusAfterApproval` (lines 16–20):
  ```
  if current in ('approved','not_applicable_documented') → sticky (status-preserving: never fires guard)
  if candidate='evidence_submitted' and current='approved_with_conditions' → sticky
  else → candidate, candidate ∈ {'approved','approved_with_conditions','evidence_submitted'}
  ```
  Domain CHECK (0001 line ~467): `('blocked_not_started','in_progress','evidence_submitted',
  'approved','approved_with_conditions','rejected','expired_requires_reapproval','not_applicable_documented')`.
  The byte-reachable edge set is therefore exactly 15 management edges (self-transitions never fire
  per the guard's status-preserving early return):
```
blocked_not_started        → approved / approved_with_conditions / evidence_submitted  (3)
in_progress                → approved / approved_with_conditions / evidence_submitted  (3)
rejected                   → approved / approved_with_conditions / evidence_submitted  (3)
expired_requires_reapproval→ approved / approved_with_conditions / evidence_submitted  (3)
evidence_submitted         → approved / approved_with_conditions                       (2)
approved_with_conditions   → approved                                                  (1)
```
  All 15 are already registered in shadow mode for actor management (verified against the chain —
  the shadow estate carries 22 management rows including 7 sticky/dead edges that can never fire;
  the dead rows are harmless measurement texture). Migration-ready action: flip exactly these 15
  to enforce and flip the table. Note `rejected` and `expired_requires_reapproval` are never
  *reached* by any production write — the edges from them are registered for completeness of the
  closed world, which is correct conservative posture.

### 5.11 signature_reconciliation_runs — PROMOTE with narrowed production edge set

Production texture, byte-traced:
- Birth `completed`, system/definer-mediated — the webhook confirmation path. The webhook route
  `app/api/webhooks/signature/[provider]/[organizationId]/route.ts` executes
  `public.signature_webhook_ingest(...)` (SECURITY DEFINER) from the anonymous lane; per the
  binding 0304/0313 texture cited in 0316's narration, definer ceremony writes are system-actor
  edges. The definer estate itself inserts reconciliation runs
  (`db/migrations/0227_signature_webhook_control_plane.sql`,
  `0254_contractor_signing_reconciliation_gate_alignment.sql`,
  `0258_synthetic_reconciliation_confirmation_ceremony.sql`).
- Birth `running` + transitions `running → matched/mismatch/completed/provider_error`:
  `lib/legal-workflow/signature-service.ts:743-779` (`reconcileSignatureEnvelope`) — **but the only
  callers in the entire tree are test files** (`tests/unit/legal-lifecycle-operations.test.ts:359,370`,
  `tests/unit/signature-lifecycle.test.ts`). The manual-review reconciliation plane is implemented
  but never wired to a production route. `runStatus` assignments byte-verified: initial `'matched'`
  (line 760), `'completed'` when provider state applied (767), `'mismatch'` (769),
  `'provider_error'` in the catch path (772/779).

Migration-ready registration:
```
(signature_reconciliation_runs, status, NULL→'completed', system, enforce)  -- flip existing shadow birth
```
The `running`-line edges (births + four outcomes, management and system) remain shadow: they are
test-only texture today and become enforce candidates in the same migration that wires
`reconcileSignatureEnvelope` to a production route. This is the honest closed world: enforcement
refuses nothing real, and the day the manual plane ships its edges must be ratified explicitly.

## 6. Verdict class B — REMAIN SHADOW, species R1: complete-graph write planes (10 tables)

Species definition: production bytes let management write an **arbitrary target status** with no
from-state discipline — typically `status` taken straight from form data. Enforcing a lifecycle
narrower than the complete graph would be **breakage theater** (product-permitted behavior
refused); registering the complete graph in enforce mode would be **vacuous theater** (nothing
beyond the enum CHECK is constrained, and actor-class discipline is already enforced by the RLS/
permission plane). Measurement is NOT theater here: the shadow sink quantifies actual inversion
frequency (e.g. how often `resolved → open` happens), which is the required input to any future
write-plane narrowing. Promotion trigger: write-plane narrowing (from-state discipline in the
action or a state-machine helper), then re-adjudication.

Byte evidence per table:

| table | write site | texture |
|---|---|---|
| contractor_disputes | `lib/actions/lifecycle.ts:236` | `status=$3` z.enum over all 6 domain values, no WHERE status discipline; births `open` contractor lane (line 225) |
| corrective_actions | `lib/actions/governance.ts:135-142` | `status=$3` raw form string, no enum parse at all; birth `open` (line 110-115) |
| management_decisions | `lib/actions/decisions.ts:33` | `status=$1` arbitrary; birth `open` via legal-package inventory upsert (`lib/legal-package.ts:170`) |
| workflow_instances | `lib/actions/governance.ts:201` area | `status` raw form string (`requiredString(formData,'status')`, line 178) — no z.enum; births `open` (governance.ts:168) and `completed` (launch-gates.ts:73) |
| tax_compliance_filings | `lib/actions/ancillary.ts:775,805` | birth status = `requiredString(formData,'status')` unconstrained; update `status=$3` same — complete graph over an unconstrained-in-practice domain |
| maintenance_service_orders | `lib/actions/ancillary.ts:834-835` | `status` = `requiredString(formData,'status')` both insert and update — unconstrained complete graph |
| performance_alert_events | `lib/actions/performance-analytics.ts:50` | `status=$1` z.enum target list, no from-discipline |
| performance_coaching_plans | `lib/actions/performance.ts:84` | `status=$3` z.enum 5 targets from any state; birth `open` (line 60) |
| performance_score_disputes | `lib/actions/performance.ts:146` | `status=$3` z.enum 8 targets from any state; birth by contractor insert (line 119, default `submitted`) |
| performance_compliance_records | `lib/actions/performance-operations.ts:150` | `status=$3` z.enum targets from any state; **no production INSERT exists at all** — births are arrangement-only, making the texture mixed: enforcement can't even catalog births honestly |

These ten remain shadow with the stated reason and a named promotion trigger. Implementation-note:
0317–0319 pre-registered large shadow complete-graphs for these tables (e.g. tax_compliance_filings
128 shadow edges, maintenance_service_orders 72) — measurement resolution is already maximal.

## 7. Verdict class B — REMAIN SHADOW, species R2: no production write plane / enforcement inapplicable by vacuity (23 tables)

Species definition: **zero production write sites** in `lib/`/`app/` (and no runtime definer
machinery) — rows exist only from arrangement seeding, migration bootstrap, or not at all. There is
no production lifecycle to invert. Enforcement would guard nothing real; premature enforcement
claims are themselves theater. The shadow attachment stays because it measures the arrangement
estate these planes are built for, and the promotion trigger is crisp: **the migration that ships
the first production write path must catalog edges and flip the table in the same changeset.**
Per-table notes (verify-DB seed distributions in brackets as arrangement evidence):

| table | evidence |
|---|---|
| accounting_periods | zero writes anywhere outside arrangement (0314 narration byte-confirmed); read-only consumption at `settlements.ts:917` etc. (`status='open'` filter). Close/open ceremony unimplemented. [closed,open] |
| business_config_versions | zero production writes; arrangement births approved_for_modeling/superseded. [active,approved_for_modeling] |
| chart_of_accounts | rows born by migration bootstrap only (0045/0047 inserts); status constant `active`; **no transition write exists even in arrangement** — invariant by vacuity. [active] |
| company_location_records | arrangement-only writes. [active_synthetic,rejected] |
| conflict_of_interest_register | the scanner hit at `governance.ts:264` writes `counsel_review_status`, NOT `status` (false positive verified byte-by-byte); zero production status writes; arrangement birth `unreviewed`. [under_review] |
| entity_jurisdiction_records | arrangement-only. [active_synthetic,rejected] |
| ifta_service_enrollments | zero production writes; arrangement births only. Note 0315 pre-registered one enforce edge (`NULL→approved_for_modeling`, system) — arrangement-lane ratification; harmless but vacuous today. [approved_for_modeling] |
| legal_deadlines | zero writes anywhere, zero rows — unimplemented plane. [] |
| legal_document_exceptions | zero writes anywhere, zero rows — unimplemented plane. [] |
| legal_entities | one migration-bootstrap write (0096), arrangement otherwise; no runtime write plane. [active] |
| ledger_accounts | same species as chart_of_accounts — migration-born reference plane, constant `active`. [active] |
| maintenance_projected_obligations | arrangement-only (projection birth `projected`). [projected] |
| organizations | zero production writes in scope lanes; migration/trigger texture only. [active] |
| performance_availability_records | zero write sites anywhere (arrangement seeds only). [carrier_delay,planned_home_time] |
| performance_data_quality_assessments | zero writes, zero rows. [] |
| performance_drivers | read-only in lib (4 referencing files, all reads); arrangement births only. [active] |
| performance_financial_obligations | zero production writes despite 1440 arrangement rows in 5 statuses — the largest unimplemented write plane in the estate. [carrier_error,deferred_approved,not_contractually_due,overdue,paid_on_time] |
| performance_ingestion_runs | arrangement-only. [completed] |
| performance_safety_gates | arrangement-only. [active] |
| performance_scorecard_policies | arrangement-only births approved_for_synthetic_modeling. [approved_for_synthetic_modeling] |
| regulatory_change_register | arrangement-only. [counsel_review] |
| risk_register | arrangement-only. [mitigating,open] |
| signature_provider_configurations | births by organization-insert trigger (0119 lines 7–17, status `pending_management_review`) and migration bootstrap (0118 line 14); the approval ceremony exists only in test/control planes — 0316 narration byte-confirmed. [pending_management_review] |

## 8. Verdict class B — REMAIN SHADOW, species R3: upsert-reset semantics make edge completeness uncertain (4 tables)

legal_workflow_definitions, legal_workflow_versions, legal_workflow_instances,
legal_workflow_stage_instances — `lib/legal-workflow/persistence.ts` is the sole production writer:
births `approved_for_synthetic_modeling` (definitions lines 23/44, versions line 44) and `blocked`
(instances line 145, stage instances line 156). No transition writes exist because execution
activation is `blocked_not_approved` by doctrine. **However** the writes are upserts whose
conflict branch *resets* status (`do update set ... status='blocked'` at line 145-580,
`status='approved_for_synthetic_modeling'` at line 23-521). Today the reset is always
status-preserving because nothing ever advances rows beyond birth — but if any arrangement or
future ceremony advances a row, the next production re-sync performs a reset edge `X → blocked` /
`X → approved_for_synthetic_modeling` that is invisible to static enumeration (X is open-world).
Promotion requires either narrowing the upsert to not reset status, or registering open-world reset
edges — a design decision for Stan, not a mechanical flip. These four remain shadow with that
named reason. Seed distributions confirm the static picture: definitions/versions
`[approved_for_synthetic_modeling]`, instances `[blocked]`, stage instances `[blocked]`.

## 9. Verdict summary

| verdict class | count | tables |
|---|---|---|
| promote to enforce | **11** | contractor_onboarding_tasks, contractor_compliance_records, purchase_schedules, contract_instances, contract_package_assemblies, equipment_acquisition_records, equipment_financing_delinquency_events, equipment_repossession_recovery_events, ifta_compliance_events, launch_gates, signature_reconciliation_runs |
| remain shadow — R1 complete-graph write plane | **10** | contractor_disputes, corrective_actions, management_decisions, workflow_instances, tax_compliance_filings, maintenance_service_orders, performance_alert_events, performance_coaching_plans, performance_score_disputes, performance_compliance_records |
| remain shadow — R2 no production write plane | **23** | accounting_periods, business_config_versions, chart_of_accounts, company_location_records, conflict_of_interest_register, entity_jurisdiction_records, ifta_service_enrollments, legal_deadlines, legal_document_exceptions, legal_entities, ledger_accounts, maintenance_projected_obligations, organizations, performance_availability_records, performance_data_quality_assessments, performance_drivers, performance_financial_obligations, performance_ingestion_runs, performance_safety_gates, performance_scorecard_policies, regulatory_change_register, risk_register, signature_provider_configurations |
| remain shadow — R3 upsert-reset uncertainty | **4** | legal_workflow_definitions, legal_workflow_versions, legal_workflow_instances, legal_workflow_stage_instances |
| deliberately unguarded correct | **2** | legal_document_templates, legal_document_versions |

Total accounted: 11 + 10 + 23 + 4 = 48 shadow tables; plus 2 never-attached tables.

## 10. Honest limits

1. **Arrangement-edge coverage was not exhaustively diffed for the promote candidates.** The
   promote verdict relies on the batch migrations' own shadow registrations covering the simulate/
   seed estate. Before implementing any flip, the implementation migration should diff
   `scripts/simulate-lifecycle.ts` + seed write edges against the registry for the flipped table
   and register any missing arrangement edge in shadow — otherwise the simulate estate breaks
   under enforce (edge absent + table enforce = refusal even for system arrangement lanes).
   This is a mechanical verification step, not an adjudication gap.
2. **The shadow sink carries no B3–B6 measurement yet** — the arrangement estate has not been
   re-run against a post-closure chain, so seed distributions here are static seed-bytes evidence,
   not transition-measurement evidence. Running the simulation suite against the verify chain and
   harvesting `status_transition_shadow_events` would upgrade species R1/R2 evidence from static
   to dynamic; recommended before the R1 write-plane-narrowing decisions, not required for the
   promote eleven (their evidence is byte-complete production texture).
3. **ifta_compliance_events / ifta_service_enrollments system-birth enforce registrations** are
   arrangement-lane ratifications that diverge from the program's usual "arrangement is shadow"
   posture. Not a defect — noted for Stan's awareness; the verdicts above stand either way.
4. `reconcileSignatureEnvelope` being test-only was verified by repo-wide caller grep
   (only `tests/unit/legal-lifecycle-operations.test.ts` and `tests/unit/signature-lifecycle.test.ts`
   import it). If a wiring PR is in flight elsewhere, 5.11's narrowed edge set must be revisited.
5. launch_gates: `rejected` and `expired_requires_reapproval` are in the CHECK domain but no
   production write ever reaches them; the 15-edge registration is byte-complete for what the code
   can write, not for what the domain permits — that is the correct closed-world posture.
