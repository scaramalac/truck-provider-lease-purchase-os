# ROB V5-05 — Canonical Data-Quality & Identity Contract (design phase)

Lane: rob (V5 seat 05 — data quality: identity, completeness, lineage, source mapping)
Date: 2026-12-16 | Status: DESIGN (no implementation — G1 deliverable is this contract +
adapter coordination surface). Audit base: tip e23cfc5.

---

## PART A — Audit of existing datatruck-import identity handling

Surface audited end-to-end: `lib/integrations/datatruck-import.ts` (574 lines),
`lib/integrations/csv.ts` (117), `lib/integrations/{contracts,idempotency,retry,retry-executor,eld-gps-reference-mapping,mock-providers}.ts`, `lib/actions/integrations.ts`,
schema `0001` (integration_connections/import_batches/import_rows),
`0060` (integration_entity_mappings + RLS), `0061` (exactly-one-internal-target CHECK +
assignment/settlement FKs), `tests/unit/datatruck-{csv,import-state}.test.ts`.

### A.1 What already exists and is sound

1. **Source identity triple**: `(organization_id, provider, environment) +
   (entity_type, external_record_id)` with `revision_identifier` on rows/mappings —
   unique constraints at both layers (import_rows unique includes revision; mappings
   unique excludes it → exactly one mapping per external record, multi-revision
   fail-closed by design today).
2. **Deterministic in-file + cross-batch dedup**: `integrationIdentityKey` JSON triple;
   second-and-later in-file dupes annotated; prior-batch dupes rejected at upload.
3. **Batch content dedup**: `batch_reference = csv-<sha256[:24]>`; same file →
   `duplicate` result; same reference different hash → collision error.
4. **Immutable mapping law**: `saveMapping` requires identical internal target +
   source_payload_hash on re-encounter, else throws "Immutable integration mapping
   conflict"; raced-conflict recheck after `on conflict do nothing`. Exactly-one-
   internal-target CHECK + composite FKs to each entity.
5. **Natural-key reconciliation, never overwrite**: contractors reconcile by
   `legal_name` only when `doing_business_as`/`email`/`phone` are compatible
   (`requireCompatible` — existing-null or equal); equipment by `unit_number` with
   `unit_type`/`model_year` exact + VIN/make/model compatible; freight by
   (contractor, external_record_id, revision) with date/amounts equal or hard conflict.
6. **Processing gates**: control totals (row count + gross cents) reconciled at
   process; invalid rows make batch unprocessable; SoD uploader≠reviewer≠approver;
   approval events idempotent (`dt-submit|review|approve-<freightId>`); document
   upload idempotency (`dt-doc-<payloadHash48>`); evidence idempotency (`dt-evidence-…`).
7. **Fail-closed edges**: `settlement_line` entity type explicit "not implemented";
   void freight can never be reused; unmapped references hard-error.
8. **Tenant isolation**: every query org-scoped; mappings under forced RLS
   (management/system actor only).

### A.2 Gaps found (audit findings — ranked)

- **G-DQ-1 (identity bypass)**: `resolveContractorId` treats a UUID-shaped
  `contractor_external_record_id` as a direct internal `contractors.id` lookup,
  bypassing the mapping ledger entirely (datatruck-import.ts:234-240). A provider id
  colliding with an internal uuid resolves with no lineage, no proposal, no review —
  and (worse) lets a crafted CSV bind freight to an arbitrary contractor row whose
  only "match" is a uuid string. This is the canonical **ambiguous-identity** hazard:
  same token, two namespaces.
- **G-DQ-2 (stale/unsupported revision semantics)**: mappings unique excludes
  revision → a second revision of the same external record can never gain a new
  mapping; code throws "requires approved immutable revision-lineage schema support".
  `mapping_status='superseded'` exists in CHECK but has **no writer** — supersession
  is a dead state. Freight-side, revision supersession runs only at *approval*
  (`void` on older `imported_needs_review` + `settlement_statement_id is null`) —
  revisions approved_for_settlement are silently left untouched with no signal.
- **G-DQ-3 (cross-batch referential dead end)**: `delivery_document` resolves its
  freight via `importRows.find` on the CURRENT batch only; a document arriving in a
  later batch for already-mapped freight can never process ("references an unmapped
  freight row" hard error). Same for `equipment_assignment` (lookupMapping only —
  current-batch unmapped refs fail). Identity resolution is batch-scoped where the
  domain is org-scoped.
- **G-DQ-4 (validation-time vs process-time asymmetry)**: required fields +
  same-CSV references validate at upload; mapping/member-state resolution fails only
  at process — a structurally valid batch can be unprocessable on arrival with no
  per-row disposition (whole-batch throw loses row granularity).
- **G-DQ-5 (invalid-batch evidence loss)**: `invalidCount>0` ⇒ zero
  `integration_import_rows` inserted; rejected payloads exist only inside
  `validation_errors` jsonb on the batch — rows lose per-row persistence, replay
  forensics and correction_of_row lineage hooks the schema provides
  (`correction_of_row_id`, `voided`, `correction_candidate`, `unmapped_entity`
  statuses all unused).
- **G-DQ-6 (envelope incompleteness vs V5 directive)**: V5 requires
  tenant/entity/source ID + **occurred/received time** + lineage + dedup key per
  event. Rows carry `created_at` (received) but no source-occurred time;
  `IntegrationRecordEnvelope` in contracts.ts HAS `occurredAt` — the CSV path never
  populates it. Dedup key is derivable (identity triple) but not stored as a field.
- **G-DQ-7 (proposed-mapping provenance — closed for the action path,
  contract-relevant)**: `lookupMapping` accepts `proposed|active`. Verified:
  `processDatatruckImportAction` wraps the entire
  `processDatatruckImportBatch` call inside ONE `withDbContext` transaction
  (integrations.ts:31-39), so mid-batch failure rolls back all proposed
  mappings — no orphan persistence via the action path. Residual: the library
  function itself carries no such guarantee for non-action callers; the
  contract's single-transaction rule (B.3.4) makes it normative.
- **G-DQ-8 (prior-history full scan per upload)**: upload loads ALL prior
  import_rows for the org+provider+env to build priorKeys — unbounded growth;
  should key-check only the file's own keys (predicate pushdown).
- **G-DQ-9 (untyped rejections)**: all failures are thrown strings — no machine
  disposition taxonomy (ambiguous_identity / missing_reference / stale_revision /
  incompatible_master / contract_violation). V5 needs explicit reason codes for
  "no external action + explicit reason" outcomes.
- **G-DQ-10 (capability pinning)**: every query pins `environment='development'`;
  `IntegrationProviderCapabilities` declares mockOnly/productionActivated:false —
  consistent today, but no machine state distinguishes unavailable/csv/mock/sandbox/
  live_read/live_write per connection (V5 "capability states explicit"; connection
  row has `status` + `capabilities` jsonb — contract should standardize the
  capability field so adapters can't silently imply support).

### A.3 Test coverage observed

`datatruck-csv.test.ts` (78 lines) + `datatruck-import-state.test.ts` (100): state-
machine ordering (review/approve-before-process rejected), SoD, master-data-only
approval, import→review→approve happy path. Not covered (contract will require):
cross-batch refs, second-revision attempt, uuid-collision contractor id, ambiguous
natural-key pair, replay-with-mutated-payload, crash-mid-process re-entry,
needs_review row persistence, duplicate-batch idempotent response.

---

## PART B — Canonical data-quality contract (the V5 design deliverable)

Normative contract every inbound adapter MUST satisfy. Written against existing
schema where possible; deltas marked [SCHEMA] / [CODE] / [NEW].

### B.1 Identity model

1. **Source identity** = `(tenant, provider, environment, entity_type,
   external_record_id, revision_identifier)` — the only primary key of inbound
   evidence. `revision_identifier` defaults `'original'` and is REQUIRED to be
   non-empty everywhere it appears (already enforced by NOT NULL + default).
2. **Identity namespaces are disjoint by construction.** An external id that parses
   as internal uuid MUST NOT resolve directly — it resolves through the mapping
   ledger like any token; if the provider genuinely echoes our uuid, the mapping
   row still records the equivalence with provenance. [CODE] removes the
   `resolveContractorId` uuid shortcut (G-DQ-1). Natural-key reconciliation stays
   an explicit, per-entity typed rule, not a uuid sniff.
3. **Matching precedence** (deterministic, documented):
   a. declared mapping for exact revision (active/proposed) → internal id;
   b. entity-specific natural-key reconciliation (contractor: legal_name +
      compat fields; equipment: unit_number + unit_type/model_year + compat
      fields; freight: (contractor,external_id,revision) + payload equality);
   c. zero candidates → unmapped (typed disposition); >1 incompatible candidate
      or any compat-field mismatch → **ambiguous_identity** typed disposition —
      never probabilistic selection.
4. **Ambiguity arbitration is deterministic**: exact-equality match only;
   similarity/fuzzy scoring is prohibited at write time (analysis lanes may
   score; persistence requires exactness). Ambiguous rows land in a reviewable
   state, never auto-resolve.

### B.2 Envelope (required on every inbound record — aligns V5 directive + extends
the existing `IntegrationRecordEnvelope`)

```
tenant_id, provider, environment(capability-qualified), entity_type,
external_record_id, revision_identifier,
occurred_at (source-observed time — REQUIRED; may equal received for CSV),
received_at (ingest time, server-set),
lineage { batch_id, import_row_id, correction_of_row_id?, source_payload_hash },
dedup_key = sha256(tenant|provider|entity|external_id|revision|payload_hash),
payload (raw), payload_hash (canonical sorted-key sha256)
```
[CODE] populate `occurred_at` from source fields (transaction_date/assigned_at
for CSV rows — declared per entity in the field contract), persist `dedup_key`
materialized [SCHEMA optional column; derivable if deferred].

### B.3 Replay safety

1. **Every effect write is replay-safe at three levels**: (a) content dedup —
   batch file hash; (b) identity dedup — identity-triple uniques + immutable
   mapping law; (c) action idempotency — every downstream effect call carries a
   stable idempotency key `dt-<effect>-<stable-subject-hash>` (already true for
   documents/evidence/approvals; extend rule to ALL adapter effects).
2. **Idempotency key registry**: keys are `<adapter>-<effect>-<natural-subject>`
   where subject is a STABLE internal id or content hash — never timestamps,
   attempt counts, or random values. Reuse with different request hash ⇒
   idempotency-conflict (existing `integration/idempotency.ts` semantics).
3. **Replay verdicts**: exact-same replay → prior result, `status:'duplicate'`;
   same key different payload → conflict error (never silent merge); different
   revision → revision handling (B.5).
4. **Processing re-entry**: batch processing MUST be idempotent — re-entering a
   half-processed batch rediscovers state via mappings + status checks and
   completes or fails identically (current code is transaction-scoped; contract
   REQUIRES single-transaction-per-batch OR compensating-checkpoint design —
   see G-DQ-7 verification need).
5. **Outbound/push adapters** (pablo surface): separate business-effect id +
   stable idempotency key; retries only on safe operations; unknown external
   result ⇒ query authoritative source or manual reconcile — never blind retry
   (V5 directive, binding).

### B.4 Missing / incomplete data

1. **Two completeness tiers, both typed**: structural (required fields,
   format/shape — upload-time, per-row) and referential (external refs resolvable
   to an internal or same/cross-batch identity — evaluated at PROCESS time per
   row, with typed dispositions, not whole-batch throws). [CODE] moves referential
   failures to per-row dispositions so partial batches aren't all-or-nothing.
2. **Row persistence is unconditional**: every parsed row is persisted to
   integration_import_rows with its `validation_status` + typed
   `validation_errors`, including rejected ones — fixes evidence loss (G-DQ-5).
   Batch `validation_errors` stays the rollup; per-row is the durable artifact.
   `correction_of_row_id`/`voided`/`correction_candidate`/`unmapped_entity`
   statuses get writers.
3. **Cross-batch references are lawful**: identity resolution scope is
   org+provider+env (committed mappings) UNION current-batch rows — a
   delivery_document in batch N+1 may bind freight mapped by batch N. Ordering
   requirement stays: a ref only resolves to a mapping that exists at process
   time. [CODE]
4. **Missing-data escalation ladder** (typed): `missing_field` → row rejected;
   `unmapped_reference` → row disposition + batch needs_review (operator supplies
   mapping or corrects file); `unresolvable` → dead-stop with explicit reason.

### B.5 Stale data & revision semantics

1. **Revision ordering**: a revision is stale iff a newer committed revision of
   the same (provider,entity,external_id) exists. Ordering is provider-declared
   revision ordering; monotonicity check: `revision_identifier` values are
   provider tokens — adapter contract requires declaring the ordering basis
   (sequence/date/etag); unordered ⇒ earliest-seen wins is PROHIBITED — must be
   declared order or treated ambiguous.
2. **Supersession is an explicit event**: processing revision R2 where R1 is
   mapped → mapping R1 transitions `proposed/active → superseded` [SCHEMA: allow
   multi-revision rows per external id by extending unique to include revision
   and constraining ≤1 non-superseded; current unique-without-revision +
   fail-closed is the interim law and stays until that migration], with an
   immutable lineage link. Silent in-place overwrite never happens.
3. **Entity-level supersession**: new revision supersedes prior freight/deferral
   facts through the existing void-on-approval path, extended to signal (not
   silently skip) already-approved/pinned revisions [CODE].
4. **Stale-source reads** (outbound/health): response freshness vs
   `occurred_at` threshold is adapter-declared; stale ⇒ no external action +
   explicit reason (V5 directive negative clause).

### B.6 Ambiguous identity resolution

1. Typed disposition `ambiguous_identity` whenever >1 candidate survives exact
   matching OR a compat-field conflicts. Stored as row validation_status
   (schema already has `unmapped_entity`; add/repurpose for ambiguity [SCHEMA]).
2. Resolution is operator-explicit: record a mapping decision (reviewed lineage)
   — system never merges, never picks highest-score.
3. Ambiguity review is part of the batch workflow instance already created at
   upload (workflow `integration_import_review` — extend to carry disposition
   queue [CODE]).

### B.7 Capability states (binding, from V5)

Per connection+provider+environment, machine-readable:
`unavailable | csv | mock | sandbox | live_read | live_write_approved`.
Adapter MAY NOT execute or claim a capability not equal to its declared state;
`live_write_approved` additionally requires approved-scoped authorization.
Import path is `csv` today; API paths land as `mock`/`sandbox` only until
explicitly approved. [NEW field on integration_connections; capability check at
adapter entry — G-DQ-10.]

### B.8 Typed disposition registry (data-quality outcomes)

`rejected_schema | missing_field | duplicate_in_file | duplicate_prior_batch |
unmapped_reference | ambiguous_identity | incompatible_master |
stale_revision | revision_conflict | capability_unsupported | contract_violation |
control_total_mismatch`
Each maps to: row/batch scope, review-required flag, suggested remediation —
V5's "no external action + explicit reason" needs these as data, not strings.

### B.9 Evidence & lineage

- Immutable mapping rows + payload hash pinned at creation (existing law).
- Approval-event chain submitted→reviewed→approved with SoD (existing; extend
  `reviewed`/`approved` to record which DISPOSITION set they cleared).
- Every outcome row links: import_row → mapping → internal entity → approval
  events → (docs/evidence). End-to-end traceable, no orphan hops.

### B.10 Contract test matrix (acceptance for implementation phase)

Per V5 test list, mapped to contract clauses:
- replay: same file → duplicate verdict; same batch re-process → identical result;
- timeouts/crash-after-send (push adapters): resume via idempotency store;
- stale data: older revision after newer → superseded + typed event;
- changed approvals: re-approve with different approver after review → lineage
  preserved, SoD enforced;
- revocation: capability flip mid-flight ⇒ queued work stops;
- wrong tenant: cross-org mapping/id reuse ⇒ zero match, no disclosure;
- unsupported provider: undeclared capability ⇒ entry rejection;
- invoice/document duplicate: same evidence hash different freight ⇒ conflict;
- blocked financial writes: import path must never create settlement/ledger facts
  (today stops at `approved_for_settlement` staging — keep that as contract);
- missing-data classes: each tier exercised per entity;
- ambiguous: dual-candidate rows land dispositions not picks.

### B.11 Coordination surface for pablo's adapter designs (read as they land)

Adapters must consume this contract for: envelope shape (B.2), idempotency-key
naming (B.3.2), capability declaration (B.7), typed dispositions (B.8), and the
unknown-result rule (B.3.5). Pablo's connector contracts should cite dedup_key
derivation and capability checks verbatim so CSV/API/mock/sandbox lanes share
ONE identity law — matching the one-authoritative-instance doctrine.
(lane-evidence/pablo not yet present at audit time; will review on landing.)

## Evidence refs
- lib/integrations/datatruck-import.ts (574 LOC audited), lib/integrations/csv.ts,
  lib/integrations/contracts.ts (IntegrationRecordEnvelope), idempotency.ts,
  db/migrations/0001 (integration tables), 0060 (mappings+RLS), 0061 (FKs/CHECK),
  tests/unit/datatruck-*.test.ts
- V5 binding: v5-docs/v5/00_V5_Controlling_Directive.md (execution architecture,
  autonomy contract, capability states), 06_30_Agent_Gameplan.md seat 05.
EOF
