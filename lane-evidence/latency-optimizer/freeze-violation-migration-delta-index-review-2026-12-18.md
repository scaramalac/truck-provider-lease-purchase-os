# Freeze-violation migration delta query/index review — historical re-landing input

**Date:** 2026-12-18

**Lane:** Latency Optimizer

**Posture:** lane-evidence-only performance intelligence. This is not a product-quality review, not a ratification of the freeze-violating landings, and not authorization to re-land or mutate any product surface. Additive lane-evidence remains permitted under `lane-evidence/cto/lane-evidence-additivity-clarification-2026-12-18.md:24-31`.

**Surface reviewed:** the product bytes introduced by freeze-violating commits `87cb4ec5` through `4325b7ea`, as visible at the pre-restoration integration state `276b5709` with 251 migration files.

**Current-chain status:** enforcement commit `2b46dc2f` restored product surfaces byte-exact to pre-violation state (`lane-evidence/cto/freeze-violation-enforcement-ruling-2026-12-18.md:13-18`). CTO states that rebuild bases must postdate `2b46dc2f` and that the violation-introduced `0248`-`0251` numbers are **not reserved** (`lane-evidence/cto/freeze-violation-enforcement-ruling-2026-12-18.md:27-33`). The canonical migration count is again 244. Consequently, this review is historical/re-landing preparation only; these files and query shapes are not part of the current canonical integration chain, and any future migration numbering must go through stewardship rather than assuming any of these filenames/numbers are available or reserved.

**Citation convention:** citations to migration files `0248_reference...` through `0254...` and to query lines in the violation-modified `app/`/`lib/` files refer to the preserved violation-content tip `4325b7ea`. Citations to pre-existing migrations such as `0033`, `0035`, and `0072` also resolve in the restored canonical chain.

## 1. Chain-integrity caveat before performance analysis

The violation state contained two migration files with numeric prefix `0248`:

- `db/migrations/0248_posting_batches_source_unique_constraint_rename.sql`
- `db/migrations/0248_reference_only_legal_manifest_eligibility.sql`

That collision is no longer live after the byte-exact restoration. CTO has ruled that the violation-introduced 0248-0251 numbers are not reserved; stewardship escalation separately indicated newcomer renumbering forward. Any future re-landing must therefore renumber through the proper batch/stewardship channel. This review keeps the historical filenames only so the preserved commits can be analyzed without ambiguity.

## 2. Delta inventory

| file | structural performance contents |
|---|---|
| `db/migrations/0248_reference_only_legal_manifest_eligibility.sql` | constraint/metadata changes only; no index or policy impact found |
| `db/migrations/0249_walkaway_transaction_input_nullable_economics.sql` | constraint/default shape changes only; no index or policy impact found |
| `db/migrations/0250_generated_document_presentation_approvals.sql` | new append-only table, one RLS policy, one uniqueness-backed constraint, one explicit workflow btree |
| `db/migrations/0251_contract_transaction_input_36_month_term.sql` | constraint shape changes only; no index or policy impact found |
| `db/migrations/0252_lifecycle_supplemental_package_assemblies.sql` | adds `package_kind`, replaces one partial unique index, adds one generated-document unique btree |
| `db/migrations/0253_equipment_history_damage_claim_events.sql` | expands `equipment_history_events.event_type` check domain; no index |
| `db/migrations/0254_controlled_settlement_dispute_lifecycle_event.sql` | governed function only; no new table/index/policy |

## 3. `generated_document_presentation_approvals`

### Schema and access paths

Migration `0250` creates the append-only approval table at `db/migrations/0250_generated_document_presentation_approvals.sql:3-28`. It has:

- unique `(organization_id, required_document_instance_id, generated_document_id)` at `db/migrations/0250_generated_document_presentation_approvals.sql:23-24`;
- explicit btree `(organization_id, workflow_instance_id, required_document_instance_id)` at `db/migrations/0250_generated_document_presentation_approvals.sql:42`;
- a management/system RLS policy using direct actor/context calls at `db/migrations/0250_generated_document_presentation_approvals.sql:36-40`.

The only read join in the violation content is in signature readiness: `lib/actions/legal-workflow.ts:231-236` joins on organization, required document instance, generated document, template snapshot, and HTML hash. The first three of those predicates exactly match the uniqueness-backed btree. Template snapshot/hash then filter a very small number of rows. The reviewed read path is therefore **covered** without the explicit workflow-leading btree.

The explicit `(organization_id,workflow_instance_id,required_document_instance_id)` index is not used by that join shape because the query does not constrain `gpa.workflow_instance_id`. It may be useful for future workflow-centric audit reads, but no such hot query exists in the violation-content `app/`/`lib/` surface. Because the table is append-only and expected low-volume, this is not an urgent defect; it is a write-amplification/review question if the content is later re-landed through proper channels.

**Verdict:** read coverage adequate through the unique constraint; explicit workflow index is currently unproven/redundant rather than clearly harmful.

### RLS corpus effect

The reviewed policy repeats direct `app_actor_type()` calls in both `USING` and `WITH CHECK`. It therefore would extend the corpus-wide direct actor-evaluation pattern documented in `rls-policy-performance-audit-2026-12-17.md` rather than using the scalar-initplan shape proposed in `rls-scalar-policy-pilot-design-2026-12-18.md`. This is not a new security defect, but it would increase the corpus that a future scalar migration generator must cover if re-landed. Because the content is currently restored away, do not update canonical corpus counts unless and until a properly authorized re-landing occurs.

## 4. `contract_package_assemblies`

### Covered initial-generation retry lookup

Initial generation looks up the assembly by organization, contract instance, transaction input, and `package_kind='initial_transaction'`, ordered by creation and limited to one row at `lib/contracts/generation.ts:306-312`.

Migration `0252` replaces the prior partial uniqueness index with:

```sql
(organization_id, contract_instance_id, transaction_input_id)
where transaction_input_id is not null and package_kind = 'initial_transaction'
```

at `db/migrations/0252_lifecycle_supplemental_package_assemblies.sql:22-26`. That partial unique index exactly covers the retry lookup. Because uniqueness makes at most one initial assembly possible for the key, the `order by created_at desc limit 1` is not a meaningful recency scan in the intended invariant.

**Verdict:** covered and correctness-aligned.

### Uncovered lifecycle-supplement history lookup

Lifecycle-triggered generation reads all prior supplemental assemblies for one contract at `lib/contracts/generation.ts:560-565`:

```sql
where organization_id=$1
  and contract_instance_id=$2
  and package_kind='lifecycle_supplement'
order by created_at
```

There is no index shaped `(organization_id,contract_instance_id,package_kind,created_at)` or a partial lifecycle-supplement equivalent. The new initial-only partial index cannot help because its predicate excludes `lifecycle_supplement` rows.

This is a real static gap, but likely low-volume and workflow-scoped. Do not add an index automatically. If exact plans show this scan hot, the bounded candidate is:

```sql
create index ... on contract_package_assemblies(organization_id,contract_instance_id,created_at)
where package_kind='lifecycle_supplement';
```

A full non-partial index is less attractive because package assemblies are evidence rows and the lifecycle-supplement query is the only currently identified kind-filtered recency read.

**Verdict:** uncovered but measurement-gated; low default priority.

## 5. `contract_generated_documents`

Migration `0252` adds a unique btree on `(organization_id,contract_instance_id,slug)` at `db/migrations/0252_lifecycle_supplemental_package_assemblies.sql:28-29`.

This index directly supports three hot lifecycle-generation reads:

- reference-document fetch by organization/contract/slug array at `lib/contracts/generation.ts:245-248`;
- existing-slug dedupe scan by organization/contract at `lib/contracts/generation.ts:592-595`;
- lifecycle required-document update lookup by organization/contract/slug/package assembly at `lib/contracts/generation.ts:731-737`.

The pre-existing uniqueness constraint at `db/migrations/0072_transaction_specific_contract_generation.sql:111` is `(organization_id,contract_instance_id,package_assembly_id,slug)`. It cannot enforce cross-package slug idempotency and is less suitable for the new organization/contract/slug reads because `package_assembly_id` precedes `slug`.

**Verdict:** the new unique btree is both semantically meaningful and read-useful. It adds insert amplification on an append-only artifact table, but generated legal artifacts are comparatively low-frequency evidence writes. No immediate consolidation recommendation; measure write cost only if artifact generation becomes batch-scale.

## 6. `equipment_history_events` — pre-existing gap relevant if re-landed

`0253` only expands the event-type check domain at `db/migrations/0253_equipment_history_damage_claim_events.sql:3-8`; it does not create an index. In the violation content, the performance significance is indirect: cargo/property damage claims and periodic PM inspections flow into equipment history and lifecycle document generation.

The equipment page reads the latest 100 history rows at `app/(authenticated)/equipment/page.tsx:18`:

```sql
from equipment_history_events h
join equipment_units eu ...
order by h.occurred_at desc
limit 100
```

No btree shaped for organization/time recency exists on `equipment_history_events`; the table definition and its primary/unique identity btrees are at `db/migrations/0033_contractor_equipment_ownership_lifecycle.sql:119-142`, and no migration currently creates a secondary equipment-history index. The SQL does not state `organization_id` explicitly because tenant isolation is enforced through RLS. For management actors, the policy reduces to organization visibility; for contractors, the policy at `db/migrations/0035_portal_child_record_rls.sql:20-33` can involve an assignment-correlated existence test.

This is not caused by `0253`, but the expanded operational use makes the omission more important. The selective candidate is:

```sql
equipment_history_events(organization_id, occurred_at desc)
```

possibly followed by a narrower subject/history drilldown index only if detail query patterns require it. Validate against runtime RLS plans, not owner-role plans. The companion assignments feed at `app/(authenticated)/equipment/page.tsx:17` is also unbounded and ordered by `assigned_at desc`; it may become the larger page cost before the history index matters.

**Verdict:** real pre-existing org-time recency gap, newly relevant; measure before indexing.

## 7. `contractor_record_settlement_dispute_lifecycle_event`

Migration `0254` validates the dispute with organization, dispute id, contractor, category, and submitting user at `db/migrations/0254_controlled_settlement_dispute_lifecycle_event.sql:45-53`.

Although `contractor_disputes` has no composite category/submitted-by index, the predicate includes `dispute.id = p_dispute_id`. The primary key on `id` from `db/migrations/0033_contractor_equipment_ownership_lifecycle.sql:97-117` is sufficient for the first lookup, after which the remaining fields filter one row. No index action is indicated.

**Verdict:** covered by primary-key lookup.

## 8. Ranked performance review items if this work is later re-landed

1. **Renumber and re-land only through proper channels.** The restoration is terminal for the certification freeze; this review supplies performance input only for any future authorized re-landing.
2. **No urgent index regression in the reviewed 0250-0254 content.** The most important new access paths are covered by the new or existing uniqueness btrees.
3. **Review the explicit workflow btree on presentation approvals before preserving it.** The reviewed read prefers the uniqueness-backed required-document/generated-document btree; the explicit workflow index is write cost without a reviewed query-shape consumer.
4. **Measure lifecycle-supplement assembly history before indexing.** Use exact `EXPLAIN (ANALYZE,BUFFERS)` with realistic assembly counts; partial lifecycle-supplement index only if needed.
5. **Measure equipment page recency feeds under runtime RLS independently of this violation episode.** The history recency query is pre-existing canonical-chain surface; `(organization_id,occurred_at desc)` on equipment history is a plausible candidate, but the unbounded assignment feed and RLS policy shape may dominate.
6. **Include the approval policy in a corpus RLS catalog refresh only if re-landed.** It follows the direct actor-call pattern that the scalar-initplan pilot is designed to reduce.

## 9. Bottom line

The freeze-violating 0248-0254 migration delta did not show an immediate missing-index regression in its new legal-artifact approval/generation paths, but that delta is no longer part of the canonical integration chain after `2b46dc2f`. If the preserved work is later re-landed, the main performance concerns are secondary: one potentially redundant low-volume workflow btree, one measurement-gated lifecycle-supplement history gap, and another direct actor-call RLS policy for the corpus-wide scalar pilot inventory. Separately, the audit surfaced a still-relevant canonical-chain question: the equipment page's pre-existing organization/time recency feeds lack purpose-shaped secondary indexes and should be measured under runtime RLS.
