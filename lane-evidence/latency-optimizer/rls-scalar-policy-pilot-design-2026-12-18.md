# RLS scalar-initplan policy pilot design (2026-12-18 UTC)

Status: **design-only post-freeze migration plan**. Integration tip at analysis: `09a0ed56101f2129316315fcfcd33f2d13316354`. Machine-readable companion: `rls-scalar-policy-pilot-design-2026-12-18.json`.

This design operationalizes the evidence in:

- `settlements-rls-policy-experiment-2026-12-17.md` — actual settlement-policy scratch comparison;
- `rls-policy-performance-audit-2026-12-17.md` — corpus-wide catalog, expression microbenchmark, and overlap census.

It does not authorize product, migration, test, script, workflow, or live-database changes during the freeze.

## 1. Security invariant

The first pilot must preserve the migration 0223 authority model exactly. `app_actor_type()` is role-derived through `runtime_actor_role_policy` (`db/migrations/0223_role_derived_actor_identity.sql:130-146`), and mutable `app.actor_type` is explicitly not authority (`db/migrations/0223_role_derived_actor_identity.sql:1-10`). Organization and contractor GUCs remain scoping inputs through the stable functions originally defined at `db/migrations/0001_foundation.sql:12-25`.

Non-negotiables:

1. no disabling row security or `FORCE ROW LEVEL SECURITY`;
2. no broadened system access;
3. no hardcoded deployment role names;
4. no mutable actor-identity cache as authority;
5. no bitmask probe syntax in the first production pilot;
6. no silent authorization-semantics change — current behavior is the before/after oracle even where a separate security review may later decide that current behavior is wrong;
7. no escrow/equipment policy consolidation in this performance pilot.

## 2. Pilot sequencing decision

Use the **naive scalar-initplan form** first. It is closest to the existing boolean expressions and already preserved controlled visibility in the settlement scratch experiment. The bitmask probe sometimes improved further, but its incremental benefit was inconsistent and its security-review cost is higher. Role-specific policy architecture may be a cleaner long-term end state because runtime actor classes are distinct PostgreSQL roles, but that is a security architecture redesign rather than the first latency patch.

The pilot sequence is:

| Phase | Scope | Why |
|---|---|---|
| R2-A | four settlement-surface policies | exact measured hot path and already tested scratch shape |
| R2-B | 24 command-split performance tables | large-scan performance intelligence surfaces; repeated generated policy template |
| R2-C | high-multiplicity actor-isolation tables | evidence/purchase/protected-floor policies with five to six stored actor call sites |
| R2-D | corpus-wide generated migration | only after cloud and security evidence from R2-A through R2-C |

## 3. R2-A exact settlement pilot scope

Target exactly these four policy objects:

| Table | Policy | Original source shape |
|---|---|---|
| `settlement_lines` | `settlement_lines_tenant_contractor_isolation` | inherited ownership through parent statement at `db/migrations/0011_contractor_rls_hardening.sql:34-43` |
| `settlement_statements` | `settlement_statements_tenant_contractor_isolation` | `contractor_visible` wrapper at `db/migrations/0021_contractor_internal_access_deny.sql:44-54` |
| `freight_transactions` | `freight_transactions_tenant_contractor_isolation` | direct nested actor/org/contractor logic at `db/migrations/0042_freight_contractor_rls.sql:1-17` |
| `contractors` | `tenant_contractor_isolation` | dynamic contractor-table template at `db/migrations/0011_contractor_rls_hardening.sql:15-18` |

The exact scratch-tested authoring SQL is stored in the JSON companion and repeated here for review:

```sql
drop policy if exists settlement_lines_tenant_contractor_isolation on settlement_lines;
create policy settlement_lines_tenant_contractor_isolation on settlement_lines
  using (
    ((select app_actor_type()) = 'system' or organization_id = (select app_current_organization_id()))
    and ((select app_actor_type()) <> 'contractor' or exists(select 1 from settlement_statements ss where ss.id = settlement_lines.settlement_statement_id and ss.organization_id = settlement_lines.organization_id and ss.contractor_id = (select app_current_contractor_id())))
  )
  with check (
    ((select app_actor_type()) = 'system' or organization_id = (select app_current_organization_id()))
    and ((select app_actor_type()) <> 'contractor' or exists(select 1 from settlement_statements ss where ss.id = settlement_lines.settlement_statement_id and ss.organization_id = settlement_lines.organization_id and ss.contractor_id = (select app_current_contractor_id())))
  );

drop policy if exists settlement_statements_tenant_contractor_isolation on settlement_statements;
create policy settlement_statements_tenant_contractor_isolation on settlement_statements
  using (
    ((select app_actor_type()) = 'system' or organization_id = (select app_current_organization_id()))
    and ((select app_actor_type()) <> 'contractor' or contractor_id = (select app_current_contractor_id()))
  )
  with check (
    ((select app_actor_type()) = 'system' or organization_id = (select app_current_organization_id()))
    and ((select app_actor_type()) <> 'contractor' or contractor_id = (select app_current_contractor_id()))
  );

drop policy if exists freight_transactions_tenant_contractor_isolation on freight_transactions;
create policy freight_transactions_tenant_contractor_isolation on freight_transactions
  using (
    (select app_actor_type()) = 'system'
    or (
      organization_id = (select app_current_organization_id())
      and ((select app_actor_type()) <> 'contractor' or contractor_id = (select app_current_contractor_id()))
    )
  )
  with check (
    (select app_actor_type()) = 'system'
    or (
      organization_id = (select app_current_organization_id())
      and ((select app_actor_type()) <> 'contractor' or contractor_id = (select app_current_contractor_id()))
    )
  );

drop policy if exists tenant_contractor_isolation on contractors;
create policy tenant_contractor_isolation on contractors
  using (
    ((select app_actor_type()) = 'system' or organization_id = (select app_current_organization_id()))
    and ((select app_actor_type()) <> 'contractor' or id = (select app_current_contractor_id()))
  )
  with check (
    ((select app_actor_type()) = 'system' or organization_id = (select app_current_organization_id()))
    and ((select app_actor_type()) <> 'contractor' or id = (select app_current_contractor_id()))
  );
```

Important semantic note: the settlement-statement pilot expands `contractor_visible(contractor_id)` into the helper's current exact predicate. The helper body is `app_actor_type() <> 'contractor' or contractor_id = app_current_contractor_id()` at `db/migrations/0027_backup_search_path_hardening.sql:5-12`. Security review must explicitly approve this semantic snapshot. If the helper is ever intended to evolve independently, the migration must instead use a reviewed helper-inlining or regeneration policy architecture.

## 4. R2-B performance expansion templates

The 0105 migration generates command-split policies for 22 generic performance tables at `db/migrations/0105_performance_rls_write_hardening.sql:19-35` and repeats equivalent shapes for disputes/access logs at `db/migrations/0105_performance_rls_write_hardening.sql:38-64`. The active catalog confirms 24 performance tables with four command-split policies.

After R2-A evidence, the next candidate is the 24-table read/write policy family:

- 22 generic tables governed by `performance_contractor_read` plus management insert/update/delete policies;
- `performance_score_disputes`;
- `performance_access_logs`.

Scalar read template:

```sql
(select app_actor_type()) = 'system'
or ((select app_actor_type()) = 'management' and organization_id = (select app_current_organization_id()))
or ((select app_actor_type()) = 'contractor' and organization_id = (select app_current_organization_id()) and contractor_id = (select app_current_contractor_id()))
```

Scalar management write template for the management insert/update/delete policies only:

```sql
(select app_actor_type()) = 'system'
or ((select app_actor_type()) = 'management' and organization_id = (select app_current_organization_id()))
```

The disputes/access-log contractor insert policies use the same three-branch actor shape as the read template and must remain command-specific; do not apply the management-only write template to them. The expansion must be generated per table with explicit manifests. It must not be a textual regex over `pg_policies` output, because normalized expressions lose authoring context and can obscure boolean precedence or command-specific differences.

## 5. R2-C high-multiplicity actor-isolation expansion

The actor-isolation family uses three direct actor branches in `USING` and often repeats them in `WITH CHECK`. Canonical examples:

- evidence references at `db/migrations/0152_evidence_rls_approval_chain_serialization.sql:3-16`;
- purchase payment method elections at `db/migrations/0234_purchase_settlement_payment_linkage.sql:379-391`;
- purchase credit accruals/resolution events at `db/migrations/0235_purchase_credit_deferred_application.sql:424-447`;
- protected-floor deferrals/events at `db/migrations/0242_protected_floor_waterfall.sql:428-452`;
- protected-floor dispute events at `db/migrations/0244_protected_floor_lifecycle_repair.sql:109-120`.

For the three-branch actor-isolation tables only — evidence references, purchase payment/credit, and protected-floor deferral families — the generic scalar template is:

```sql
(select public.app_actor_type())='system'
or ((select public.app_actor_type())='management' and organization_id=(select public.app_current_organization_id()))
or ((select public.app_actor_type())='contractor' and organization_id=(select public.app_current_organization_id()) and contractor_id=(select public.app_current_contractor_id()))
```

This is an expansion design only, not a universal template. Some of these tables intentionally omit contractor visibility in `WITH CHECK` even when contractors can read; the migration generator must preserve `USING` and `WITH CHECK` separately rather than assuming they are identical. Management-only and internal-deny tables in the high-multiplicity census must preserve their original boolean actor test exactly: some use `app_actor_type() = 'management'` while others use `app_actor_type() <> 'contractor'`, and those differ for anonymous (compare `db/migrations/0056_ancillary_sensitive_table_contractor_deny.sql:7` with `db/migrations/0222_pass_through_correction_governance.sql:479-480`). Do not normalize them into one management template; scalar-wrap the calls in place. Every expansion target needs its own hash-pinned manifest.

## 6. Migration generator contract

A production migration generator should be treated as security-sensitive code, not as a convenience script. Minimum contract:

1. **Preflight tuple pin.** Capture exact `pg_policies` tuples — table, policy name, permissive/restrictive kind, roles, command, `qual`, `with_check` — and fail closed if any target differs from the reviewed manifest hash.
2. **Semantic-template generation.** Generate each replacement from a reviewed template or an AST-preserving transformation. No regex rewrite over arbitrary policy SQL.
3. **Transactional replacement.** Drop/create each target in one migration transaction so no externally visible policyless interval exists.
4. **Attribute preservation.** Preserve policy name, table, command, roles, permissive/restrictive kind, and `USING`/`WITH CHECK` pairing unless a separately approved security migration intentionally changes semantics.
5. **Postflight tuple diff.** Machine-diff every non-expression attribute and target-set completeness. Expression diffs must match the reviewed manifest exactly after normalization.
6. **Reverse migration evidence.** Ship exact reverse policy definitions. Rollback must restore original expressions, not merely drop scalar policies.
7. **Lock measurement.** Measure lock acquisition and migration duration in cloud validation before production use; do not assume policy replacement is operationally free.

## 7. Validation matrix

The pilot oracle is **before/after equivalence**, not a unilateral statement of ideal authorization. This matters because the scratch anonymous control currently has the same table-wide visibility as management when the organization context is explicitly set; the pilot must not silently change or ratify that behavior. It only proves the scalar rewrite does not alter current implemented behavior.

### 7.1 Roles

- system runtime role;
- management runtime role;
- contractor positive control;
- contractor negative/cross-tenant control;
- anonymous equivalence control;
- migration owner / forced-RLS control.

### 7.2 SELECT controls

For every target table and role:

1. table-wide ordered-id count and hash before/after;
2. route-exact query count/hash where deterministic;
3. cross-tenant invisibility/empty-result controls;
4. small-tenant and large-tenant slices;
5. before/after equality even where existing behavior is separately questionable.

The settlement-statement exact query needs a deterministic tie-breaker in test SQL because the prior fixture had identical `created_at` values; table-wide ordered-id hashes remain the primary control.

### 7.3 Write controls

For every target table and role, compare before/after allowed/denied outcome and error class for:

1. insert of an in-tenant visible-shape row;
2. insert of a cross-tenant row;
3. insert with contractor-ID spoofing;
4. update of a visible row in place;
5. update of a visible row into cross-tenant or spoofed ownership;
6. delete of a visible row;
7. delete of an invisible row.

### 7.4 Catalog/security controls

- exact policy tuple diff;
- `FORCE ROW LEVEL SECURITY` still enabled;
- `runtime_actor_role_policy` unchanged;
- no new read of mutable `app.actor_type`;
- no new security-definer execution path;
- full RLS/permission-boundary, contractor-isolation, anonymous-denial, security-definer registry, settlement lifecycle, and performance calculation smoke suites.

## 8. Measurement plan and adoption gates

Run cloud validation, not the saturated lane host.

Method:

1. capture baseline exact-query and route measurements on the original policies;
2. apply the pilot in a disposable cloud validation environment;
3. rerun the same measurements under scalar policies;
4. alternate original/scalar runs in a Latin-square order where feasible;
5. capture `EXPLAIN (ANALYZE,BUFFERS)`, planning time, root shared hit/read blocks, execution time p50/p95, write-transaction time, route `responseStart`/`responseEnd`, pool utilization, and migration lock duration.

Adopt only if:

- every SELECT/write/catalog truth table is exact;
- security suites pass;
- root buffer work or execution time materially improves without planner instability;
- write paths do not regress beyond measurement noise;
- Security approves the exact final expressions.

Rollback immediately on any visibility/write mismatch, catalog drift, security-suite failure, or unexplained planner regression.

## 9. Explicit exclusions

1. Do not consolidate `escrow_accounts` duplicate policies in this pilot. The exact duplicate candidate needs separate Security/CTO canonical-spelling approval; the decision-ready proof is now in `rls-overlap-adjudication-pack-2026-12-18.md`.
2. Do not consolidate the `equipment_units` narrower/broader overlap in this pilot. That pair may involve actual authorization semantics, not just redundant evaluation; the decisive terminal/historical-assignment adjudication case is in the same overlap pack.
3. Do not use bitmasking, role-specific policy splitting, or actor-caching in the first patch.
4. Do not bundle the RLS pilot with settlement recency indexes or query rewrites; those need separate before/after attribution.

## 9.1 Write-side measurement addendum (2026-12-18)

The scalar write-policy probe (`performance-scalar-write-policy-probe-2026-12-18.md`) measured the exact calculation insert path under direct vs scalar `WITH CHECK` forms and found **no first-order write-side benefit** (run-2 medians 190.637ms direct vs 191.117ms scalar on the 1,408-row metric-results insert; FK-validation probes and index maintenance dominate; system-actor short-circuit shrinks the evaluated surface). Accordingly: write-check truth tables in this design remain **correctness gates only** — no write-performance claim should be made for the pilot, and calculation write-path optimization must come from other levers. The SELECT-side scalar evidence motivating this pilot is unaffected.

## 10. Bottom line

The first implementable post-freeze RLS performance patch should be small and exact: four settlement policies using the already tested naive scalar forms, guarded by hash-pinned policy manifests, SELECT/write truth tables, and cloud A/B measurement. Only after that evidence should the generated expansion proceed to the 24-table performance family, then high-multiplicity actor-isolation policies, and only then a corpus-wide migration.

## Addendum 2026-12-18 — first management-actor read-path quantification

`performance-command-center-fanout-measurement-2026-12-18.md` provides the first pilot-value measurement on a management-actor production read path (prior factorials were system-actor calculation/write paths). On the exact hot command-center subquery (contractor_months, 7,920-row observation window): direct policy 411.4ms/15,857 hits vs scalar initplan 18.9ms/19 hits — 21.8x time, 835x buffer reduction, exact row-equivalence, byte-exact policy restore. Owner-without-RLS baseline 22.7ms/17 hits shows the scalar form recovers essentially all policy-evaluation cost on this read shape. The buffer mechanism is now directly visible: ~2 page touches per row under direct form (per-row actor-function invocations probe pages), collapsing to per-statement singletons under scalar. This is the single largest RLS-cost quantification in the lane and should anchor pilot expected-value framing.

## Addendum 2026-12-18 (2) — actor-class cost gradient measured exactly

`rls-actor-class-gradient-2026-12-18.md` confirms the mechanism model precisely on an identical org-wide scan: system 402ms/7,937 hits, management 889ms/15,857, contractor 2,103ms/23,777 — hits ratio exactly **1:2:3**, one buffer hit per row per OR-disjunct probe of `runtime_actor_role_policy`. Pilot benefit scaling law: rows scanned x disjunct position x per-probe cost. Management org-wide scans (2x) dominate fleet read cost; contractor scans (3x) are steepest but rare because portal queries are selective; system scans (1x) are the calculation-path case. Contractor-portal production shapes measured healthy (0.1ms selective feeds) — RLS cost scales with rows scanned, not rows returned.
