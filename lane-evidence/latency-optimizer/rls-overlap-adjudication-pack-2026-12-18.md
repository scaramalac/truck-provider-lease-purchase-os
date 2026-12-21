# RLS overlap adjudication pack — escrow/equipment

**Status:** lane-evidence-only additive analysis. Publication is permitted by CTO clarification `lane-evidence/cto/lane-evidence-additivity-clarification-2026-12-18.md:24-31`; product surfaces remain frozen. This pack does not mutate staging bytes and is not batch content.

**Lane:** Latency Optimizer  
**Source integration tip reviewed:** `b1d2ac85074baa614c8c91f577fe427cb3ac7747`  
**Purpose:** decision-ready boolean truth tables for the two RLS overlap cases flagged in `lane-evidence/latency-optimizer/rls-policy-performance-audit-2026-12-17.md:64-80`. This pack does not choose security semantics and does not authorize a migration.

## 1. Active catalog facts

### `escrow_accounts`

Two permissive `ALL` policies are active:

1. `escrow_accounts_tenant_contractor_isolation`, created at `db/migrations/0001_foundation.sql:1171-1178`:
   - `USING` and `WITH CHECK`: `(app_actor_type() = 'system' or organization_id = app_current_organization_id()) and (app_actor_type() <> 'contractor' or contractor_id = app_current_contractor_id())`
2. `tenant_contractor_isolation`, emitted for `escrow_accounts` by the dynamic loop at `db/migrations/0011_contractor_rls_hardening.sql:15-18`:
   - `USING` and `WITH CHECK`: `(app_actor_type() = 'system' or organization_id = app_current_organization_id()) and contractor_visible(contractor_id)`

The current helper definition is search-path hardened at `db/migrations/0027_backup_search_path_hardening.sql:5-12` and is:

```sql
public.app_actor_type() <> 'contractor'
or p_contractor_id = public.app_current_contractor_id()
```

### `equipment_units`

Two permissive `ALL` policies are active:

1. `equipment_units_tenant_contractor_assignment_isolation`, created at `db/migrations/0021_contractor_internal_access_deny.sql:24-42`, allows contractor visibility only when a matching assignment has status `pending` or `active`.
2. `equipment_units_tenant_contractor_isolation`, created at `db/migrations/0035_portal_child_record_rls.sql:3-17`, allows contractor visibility when any matching assignment exists, with no status filter.

Their `WITH CHECK` expressions are the same contractor-deny form:

```sql
(app_actor_type() = 'system' or organization_id = app_current_organization_id())
and app_actor_type() <> 'contractor'
```

## 2. Notation and SQL pass semantics

Let:

- `T` = tenant/system gate: `app_actor_type() = 'system' or organization_id = app_current_organization_id()`
- `N` = non-contractor test: `app_actor_type() <> 'contractor'`
- `C` = row contractor ownership test: `contractor_id = app_current_contractor_id()`
- `P` = exists a matching `pending`/`active` equipment assignment
- `H` = exists a matching equipment assignment of any status

RLS visibility uses only SQL `TRUE` as a pass. For row authorization outcomes, `FALSE` and `NULL` both deny. The truth tables below therefore use pass/deny outcomes rather than exposing every intermediate three-valued-SQL state. This distinction matters for anonymous or missing context: an unknown actor does not become a non-contractor merely because `<> 'contractor'` appears in the text.

## 3. `escrow_accounts`: exact duplicate proof

After expanding the current helper:

```text
tenant_contractor_isolation
= T and contractor_visible(contractor_id)
= T and (N or C)
```

The table-specific policy is already:

```text
escrow_accounts_tenant_contractor_isolation
= T and (N or C)
```

Therefore the two active policies are logically identical under the current helper definition, including missing/null context behavior:

| actor/context | org gate `T` | ownership `C` | direct policy | helper policy |
|---|---:|---:|---:|---:|
| system | pass by system branch | irrelevant | pass | pass |
| management/internal actor, same org | pass | irrelevant | pass | pass |
| management/internal actor, wrong/missing org | deny | irrelevant | deny | deny |
| contractor, same org, own row | pass | pass | pass | pass |
| contractor, same org, other contractor row | pass | deny | deny | deny |
| contractor, wrong/missing org, own row | deny | pass | deny | deny |
| anonymous/unknown actor/context | deny or null-gated | unknown/deny | deny | deny |

A small exhaustive three-valued-SQL enumeration over actor classes (`system`, `management`, `contractor`, other, missing), org-match states (`true`, `false`, `null`), and contractor-match states (`true`, `false`, `null`) found **0 pass/fail mismatches** between the direct and helper-expanded forms.

### Escrow adjudication options

1. **E-HELPER-CANONICAL:** drop only `escrow_accounts_tenant_contractor_isolation`; retain the dynamic-loop helper policy. Exact current behavior preserved if no other policy attribute changes.
2. **E-DIRECT-CANONICAL:** drop only the generic `tenant_contractor_isolation` on `escrow_accounts`; retain the explicit table-specific policy. Exact current behavior preserved if no other policy attribute changes.
3. **E-DEFER:** retain both until the scalar-policy pilot chooses a canonical representation.

Latency Optimizer has no security reason to prefer one canonical spelling. From a maintenance perspective, the choice should be made deliberately because the helper spelling is shared across several direct contractor-owned tables while the direct spelling is local to `escrow_accounts`.

## 4. `equipment_units`: broader policy dominates current visibility

The pending/active policy is:

```text
narrow = T and (N or P)
```

The any-status policy is:

```text
broad = T and (N or H)
```

Because `pending`/`active` assignments are a subset of all assignments:

```text
P implies H
```

Therefore:

```text
narrow or broad = broad
```

Since both policies are permissive, their `USING` visibility combines with OR. The narrower policy contributes no additional visible row under the current active pair. The contractor-visible cases in the same organization reduce to:

| pending/active assignment `P` | any assignment `H` | narrow policy | broad policy | current effective OR |
|---:|---:|---:|---:|---:|
| yes | yes | pass | pass | pass |
| no | yes, but only non-pending/non-active | deny | pass | pass |
| no | no | deny | deny | deny |

A three-valued-SQL enumeration over actor classes and tenant states, constrained by `P implies H`, found **0 mismatches** between `narrow OR broad` and `broad` alone.

### Equipment adjudication options

1. **Q-BROAD-INTENDED:** the 0035 any-status/history visibility is intended. Drop the 0021 narrow policy. This is semantics-preserving under the current effective truth table and removes one redundant correlated-exists policy expression.
2. **Q-NARROW-INTENDED:** the 0021 pending/active restriction was intended as the security invariant. Then the 0035 broad policy is currently expanding contractor visibility to historically/terminally assigned equipment and must be removed or narrowed. This is a security semantics correction, not a latency optimization.
3. **Q-DEFER:** retain both pending a product/security decision. This preserves current broad visibility but also preserves redundant evaluation cost.

Latency Optimizer must not choose between Q-BROAD-INTENDED and Q-NARROW-INTENDED. The correct choice depends on whether contractors are supposed to see equipment after assignment completion/termination.

## 5. Required validation matrix before any consolidation migration

Any post-freeze migration implementing either adjudication must capture `pg_policies` before/after, including policy name, command, permissive/restrictive class, roles, `qual`, and `with_check`, and must run these authorization cases under transaction-scoped runtime context:

### Shared cases

- system actor: unrestricted intended rows visible.
- management/internal actor in same organization: intended rows visible.
- management/internal actor in wrong organization: rows denied.
- contractor in same organization: positive ownership/assignment case visible.
- contractor in same organization: negative ownership/assignment case denied.
- contractor in wrong organization even with positive ownership/assignment evidence: denied.
- anonymous/missing actor context: denied.

### `escrow_accounts` write cases

Because both active policies are `ALL` and currently have equivalent `WITH CHECK` text, test insert, update, and delete attempts for:

- management same-org row;
- contractor own account row;
- contractor other-account row;
- contractor wrong-org row;
- anonymous/missing context.

The before/after allowed/denied matrix must be byte-identical in outcome. The point is not that contractors necessarily have table privileges; the matrix must isolate RLS outcomes from privilege failures wherever possible and otherwise compare exact error classes.

### `equipment_units` divergence cases

Create or identify assignment fixtures for:

- contractor with a `pending` assignment: visible before and after under both adjudication options;
- contractor with an `active` assignment: visible before and after under both adjudication options;
- contractor with only a non-pending/non-active terminal/historical assignment: currently visible because the broad policy dominates; remains visible only if Q-BROAD-INTENDED is selected, becomes denied if Q-NARROW-INTENDED is selected;
- contractor with no assignment: denied before and after.

This terminal/historical row is the decisive adjudication case and must be explicitly signed off by Security/CTO.

## 6. Performance interpretation

The overlap findings are secondary to the corpus-wide scalar-initplan issue. No new latency claim is made here beyond the already published corpus audit:

- Duplicate/overlapping permissive policies multiply policy-expression evaluation and can multiply correlated assignment lookups.
- Escrow deduplication is expected to be semantics-preserving once Security chooses either canonical spelling.
- Equipment broad-only consolidation is expected to remove redundant narrow-policy evaluation without changing the current effective visibility truth table.
- Equipment narrow-only correction may reduce visibility but is a security tightening and must be measured as such, not represented as a pure optimization.

Recommended measurement after adjudication:

1. capture exact visible-row hashes for the matrix actors before/after;
2. capture `EXPLAIN (ANALYZE, BUFFERS)` for representative management and contractor read queries;
3. compare shared-buffer hits and execution time at fixed data volume;
4. separate policy-consolidation effects from scalar-initplan effects; do not combine both changes in the first consolidation measurement migration.

## 7. Publish-ready conclusion

- `escrow_accounts`: exact duplicate under current helper semantics; consolidation can be semantics-preserving after canonical-spelling selection.
- `equipment_units`: narrow policy is redundant under current effective visibility because broad any-status policy dominates; whether that is correct depends on an explicit security decision about historical/terminal assignments.
- No migration should be authored from this pack until Security/CTO marks one option for each table and the assembly/freeze controls permit lane-evidence publication and subsequent product migration design.
