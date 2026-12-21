# RLS policy performance audit — actor/context evaluation surface (2026-12-17)

Status: **design-only latency evidence** during the hard freeze. Integration tip at analysis: `1bec45c9cf2552f6b89ccc19d5cf6e8ea051ab1e`. Catalog/microbenchmark database: scratch-only `lpos_latency_settlement_scratch`, migrated through `0248_posting_batches_source_unique_constraint_rename.sql`. Machine-readable evidence: `rls-policy-performance-audit-2026-12-17.json`.

This audit generalizes the settlement scalar-initplan experiment in `settlements-rls-policy-experiment-2026-12-17.md` across the active RLS corpus. It does **not** propose weakening tenant isolation, disabling `FORCE ROW LEVEL SECURITY`, broadening system access, hardcoding deployment role names, or reintroducing mutable `app.actor_type` as authority. Migration 0223 makes actor class role-derived; the optimization question is only how often the same stable functions are evaluated.

## 1. Active policy-surface census

The scratch catalog reflects the integrated chain through migration 0248. It was exported after the earlier settlement-policy experiment restoration check verified that the four settlement-surface `pg_policies` tuples matched their captured originals. The catalog contains:

| Metric | Count |
|---|---:|
| public-schema policies | 295 |
| tables with public-schema policies | 186 |
| policies containing direct `app_actor_type()` references | 284 |
| policies containing direct `app_current_organization_id()` references | 279 |
| policies containing direct `app_current_contractor_id()` references | 79 |
| policies using scalar `(select app_...())` wrappers | **0** |
| direct stored `app_actor_type()` call sites across `USING`/`WITH CHECK` | 905 |
| direct stored organization-context call sites | 489 |
| direct stored contractor-context call sites | 101 |
| `contractor_visible(...)` call sites | 14 across 7 policies |
| logical actor call sites including `contractor_visible` expansion | 919 |
| logical contractor-context call sites including `contractor_visible` expansion | 115 |

The distribution is systemic, not settlement-specific: 154 policies contain four direct actor call sites because the same expression is duplicated across `USING` and `WITH CHECK`; 77 contain two; 26 contain three; and the two largest actor-isolation policies contain six each. There are 31 `exists` call sites in policy expressions, so inherited-ownership checks can multiply the cost when their inner predicates also call context functions.

Most tables have one select-applicable policy (165), but 21 tables have two permissive select-applicable policies. Twenty-nine performance tables have four total command-split policies because read/insert/update/delete are separate; the read path itself normally uses one select policy, while writes pay separate `WITH CHECK` evaluation.

## 2. Why the current shape is expensive

`app_current_organization_id()` and `app_current_contractor_id()` are zero-argument stable SQL functions over `current_setting` in `db/migrations/0001_foundation.sql:12-25`. Migration 0223 replaces `app_actor_type()` with a stable security-invoker SQL function that looks up `runtime_actor_role_policy` by `current_user`/`session_user` at `db/migrations/0223_role_derived_actor_identity.sql:130-146`.

Those functions are semantically stable for a query, but direct calls in a row-filter expression are not automatically converted into scalar initplans. The scratch expression microbenchmark isolated this behavior with `row_security=off`, no policy mutation, and explicit `WHERE` expressions over the 10,617-line organization slice. The probe ran as the local `postgres` superuser; `postgres` is unmapped in the scratch role policy, so `app_actor_type()` resolved `anonymous`. That is not a permission simulation, but it does exercise the same role-mapping lookup and makes the `system` branch false just as it is for management/contractor request roles:

| Expression shape | Median execution | Median shared hits | Interpretation |
|---|---:|---:|---|
| organization literal baseline | 26.849ms | 12 | scan/index cost without actor/context functions |
| direct `app_actor_type()` + direct `app_current_organization_id()` | **1,283.692ms** | **10,629** | role-mapping lookup and context function repeated per row |
| scalar actor + direct organization | 451.084ms | 13 | buffer amplification removed, but per-row `current_setting` CPU remains |
| scalar actor + scalar organization | **52.401ms** | **13** | both stable values initialized once per query |
| direct actor + organization literal | 1,199.761ms | 10,629 | actor lookup alone explains most buffer/time amplification |

The timing medians are noisy because the lane host is saturated, but the buffer contrast is exact and large: **10,629 → 13 shared hits** when actor/context functions are scalar-wrapped. This matches the end-to-end settlement-policy experiment, where naive scalar-initplan policy forms reduced exact-query cost by roughly 81–96% root-buffer work while preserving controlled visibility hashes.

Important boundary: this microbenchmark is an expression-isolation probe, not a production latency projection. It used the scratch table and the scratch recency index left from prior experiments. It should be used to choose the next controlled policy pilot, not to certify a fleet-wide percentage improvement.

## 3. Migration-source pattern census with exact citations

The same direct-call shape appears in every major policy generation era:

1. **Foundation tenant isolation.** `organizations_tenant_isolation` directly calls actor/context functions at `db/migrations/0001_foundation.sql:1118-1120`; the dynamic loop over foundation tables emits the same shape at `db/migrations/0001_foundation.sql:1125-1138`.
2. **Contractor hardening.** `contractor_visible` is introduced at `db/migrations/0011_contractor_rls_hardening.sql:3-9` and hardened with explicit schema/search path at `db/migrations/0027_backup_search_path_hardening.sql:5-12`. The dynamic direct-contractor table loop is emitted at `db/migrations/0011_contractor_rls_hardening.sql:15-18`; settlement-lines inherited ownership uses direct actor/context calls plus an `exists` at `db/migrations/0011_contractor_rls_hardening.sql:34-43`.
3. **Internal contractor deny.** The internal table loop uses direct actor calls twice in each of `USING` and `WITH CHECK` at `db/migrations/0021_contractor_internal_access_deny.sql:4-16`.
4. **Freight.** The freight policy uses direct actor/context functions at `db/migrations/0042_freight_contractor_rls.sql:1-17`.
5. **Ancillary sensitive tables.** The management-only dynamic policy template is direct-call at `db/migrations/0056_ancillary_sensitive_table_contractor_deny.sql:1-8`.
6. **Performance intelligence.** The foundation templates are direct-call at `db/migrations/0098_performance_intelligence_foundation.sql:772-800`. The write-hardening migration then emits command-split direct-call policies at `db/migrations/0105_performance_rls_write_hardening.sql:6-35` and repeats the shape for disputes/access logs at `db/migrations/0105_performance_rls_write_hardening.sql:38-64`.
7. **Legal/signature.** Legal management and contractor-read policies use direct calls at `db/migrations/0106_legal_workflow_foundation.sql:465-490`; signature operations repeat the pattern at `db/migrations/0111_signature_operations_foundation.sql:205-218`.
8. **Actor-isolation policies.** Evidence uses three direct actor branches in each of `USING` and `WITH CHECK` at `db/migrations/0152_evidence_rls_approval_chain_serialization.sql:3-16`. Purchase/payment and credit tables continue that shape at `db/migrations/0234_purchase_settlement_payment_linkage.sql:379-391` and `db/migrations/0235_purchase_credit_deferred_application.sql:424-447`; protected-floor tables continue it at `db/migrations/0242_protected_floor_waterfall.sql:430-470` and `db/migrations/0244_protected_floor_lifecycle_repair.sql:111-130`.
9. **Ancillary corrections.** The correction-artifact policy remains direct-call at `db/migrations/0222_pass_through_correction_governance.sql:475-480`.

This is a schema-wide authoring convention, not a one-off settlement defect. A one-table patch will therefore leave most of the systemic overhead untouched.

## 4. Overlap and redundancy findings

### 4.1 `escrow_accounts`: logically duplicate permissive policies

The active catalog contains both `escrow_accounts_tenant_contractor_isolation` and `tenant_contractor_isolation` as permissive `ALL` policies. The first was created at `db/migrations/0001_foundation.sql:1171-1178`; the dynamic contractor-hardening loop later emits the generic `tenant_contractor_isolation` for `escrow_accounts` at `db/migrations/0011_contractor_rls_hardening.sql:15-18` without dropping the table-specific policy. Because `contractor_visible(contractor_id)` expands to the same non-contractor-or-own-contractor predicate, the two active policies are logically duplicate for the normal tenant/contractor path.

Performance effect: permissive policies are ORed, so rows can pay two overlapping policy expressions. The follow-up formal adjudication pack in `rls-overlap-adjudication-pack-2026-12-18.md` proves exact duplicate equivalence under the current helper definition, including missing/null-context outcomes. Remediation is probably semantics-preserving deduplication, but Security/CTO still must select the canonical spelling before migration design.

### 4.2 `equipment_units`: narrower and broader overlapping visibility policies

Migration 0021 created `equipment_units_tenant_contractor_assignment_isolation`, allowing contractor visibility only through `pending`/`active` assignments, at `db/migrations/0021_contractor_internal_access_deny.sql:24-42`. Migration 0035 later created `equipment_units_tenant_contractor_isolation`, allowing contractor visibility through any matching assignment without the status filter, at `db/migrations/0035_portal_child_record_rls.sql:3-17`; it dropped only `tenant_isolation`, not the 0021 policy.

Because permissive policies are ORed, the broader any-status policy dominates select visibility and the narrower pending/active policy adds no restrictive effect under the current active pair. The follow-up formal adjudication pack in `rls-overlap-adjudication-pack-2026-12-18.md` reduces this to the decisive terminal/historical-assignment truth-table row. If the broader behavior is intended, the narrower policy is redundant evaluation cost. If the narrower behavior is intended, the broader policy is a security-semantics problem, not merely a performance problem. Latency Optimizer does not adjudicate that choice; Security/CTO must select the intended truth table before consolidation.

### 4.3 Intentional role-split overlaps

Most legal/signature tables have a management `ALL` policy plus a contractor `SELECT` policy. Those overlaps are not redundant because they admit different actor classes, but they still multiply direct actor/context evaluations. They are strong candidates for scalar-initplan rewriting rather than policy deletion.

## 5. Remediation design ladder

### R0 — measurement canon, complete for settlement slice

The settlement scratch pilot already established that naive scalar forms can preserve controlled visibility while reducing exact-query latency/buffers materially. This audit adds corpus-wide scope and isolated expression evidence.

### R1 — canonical scalar policy templates

Concrete pilot sequencing, exact R2-A settlement SQL, migration-generator contract, and validation matrix are now in `rls-scalar-policy-pilot-design-2026-12-18.md`.

Define a security-reviewed migration generation pattern that wraps each zero-argument stable context/authority call in a scalar subquery while preserving boolean structure exactly:

```sql
(select public.app_actor_type()) = 'system'
organization_id = (select public.app_current_organization_id())
contractor_id = (select public.app_current_contractor_id())
```

Do not use the opaque bitmask probe as the initial production syntax. Do not regex-rewrite arbitrary SQL text blindly. Policy expressions must be reconstructed from reviewed templates or parsed/printed with an AST-preserving migration generator so operator precedence, `OR` short-circuit structure, `WITH CHECK`, command specificity, and permissive/restrictive semantics are unchanged.

### R2 — pilot order

1. **Settlement hot slice**: contractors, freight transactions, settlement statements, settlement lines. Already measured end-to-end.
2. **Performance read surface**: the 0105 command-split policies, because the performance intelligence lane has large scans and many command-specific write checks.
3. **High-multiplicity actor-isolation tables**: evidence references, purchase payment/credit, protected-floor deferrals.
4. **Overlap adjudication**: escrow exact duplicate and equipment narrower/broader pair only after Security/CTO chooses intended truth tables; the decision-ready matrix is now in `rls-overlap-adjudication-pack-2026-12-18.md`.

### R3 — fleet-wide mechanical rollout only after pilot proof

A corpus-wide migration can be considered only after cloud validation shows no planner regression and after the full RLS security suite passes. The migration should be generated table-by-table with explicit before/after policy expressions in machine-readable evidence.

## 6. Required validation truth tables

Any post-freeze implementation must include all of the following before merge:

- SELECT visibility hashes/counts for system, management, contractor positive control, contractor negative cross-tenant control, anonymous, and migration-owner roles.
- INSERT, UPDATE, and DELETE `WITH CHECK` matrices for the same roles, including cross-tenant organization IDs and contractor-ID spoof attempts.
- forced-RLS confirmation for table owner/migration owner paths.
- exact before/after `pg_policies` tuples and expression snapshots.
- `EXPLAIN (ANALYZE, BUFFERS)` on representative small and large tenant slices.
- cloud validation, per the CTO heavy-validation placement ruling; the saturated lane host is not certification evidence.

## 7. Bottom line

The integrated chain has **zero scalar-wrapped actor/context policy expressions** across 295 active public policies. Direct stable-function evaluation is systemic: at least 919 logical actor call sites and 489 organization-context call sites are stored across active `USING`/`WITH CHECK` expressions. The scratch evidence shows that scalar-initplan forms remove both the role-mapping buffer amplification and the per-row `current_setting` CPU cost without changing the authority model.

This is now a first-order post-freeze performance track alongside indexes and query rewrites. The safest sequencing is: settlement pilot evidence → security-reviewed canonical templates → performance/high-multiplicity slices → overlap adjudication → corpus-wide generated migration.
