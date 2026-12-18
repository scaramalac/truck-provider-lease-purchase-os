# Security-Reviewer — RLS tenant-isolation live-fire verification (2026-12-18)

**Verdict: PASS — tenant isolation enforced at the database layer on exact batch-candidate bytes.**

Scope: independent live-fire probe, supplementary certification-relevant evidence. Not a full RLS audit, not certification, not a substitute for the binding pinned run. Scratch-local execution (docker postgres:16, composed trio+hash-only tree == exact batch candidate content for schema purposes — migration chain identical, 244/244 applied + full seed).

## Probe matrix — settlement_statements (financially critical surface), runtime roles exactly as migrated

| probe | result | expected | verdict |
|---|---|---|---|
| anonymous, no org GUC, SELECT | 0 rows | fail-closed empty | PASS |
| anonymous, wrong-org GUC, SELECT | 0 rows | cross-tenant invisible | PASS |
| anonymous, real-org GUC, SELECT | 338 rows | tenant visible | PASS |
| management, real-org GUC, SELECT | 338 rows | tenant visible | PASS |
| management, wrong-org GUC, SELECT | 0 rows | cross-tenant invisible | PASS |
| anonymous, real-org GUC, INSERT cross-org row (organization_id != GUC) | **ERROR: new row violates row-level security policy** | WITH CHECK blocks | PASS |
| anonymous, real-org GUC, INSERT same-org row | passes RLS (fails only downstream NOT NULL on incomplete probe row) | same-org writes reach constraint layer | PASS |

## Architecture notes verified

- 186 of 195 public tables have row-level security enabled (`pg_class.relrowsecurity`).
- All three runtime roles (anonymous/contractor/management) hold table-level CRUD grants on settlement_statements — the grant layer is deliberately NOT the isolation boundary; RLS policy + WITH CHECK is, and it fired correctly in both directions (read invisibility + write rejection).
- `runtime_actor_role_policy` enforces lane separation: request_runtime (anonymous/contractor/management) vs controlled_system vs migration, exactly as the privilege-governance migration chain specifies.
- Residual boundary (documented threat model, not a defect): any holder of raw runtime-role credentials can set the org GUC arbitrarily — the boundary therefore rests on credential secrecy and server mediation, exactly as the ratified architecture documents. Consistent with the request-server environment fail-closed design (controlled credentials forbidden in the request process, verified accidentally during preview setup: the instrumentation hook refused boot with DATABASE_URL_SYSTEM/MIGRATION_DATABASE_URL present).

## Methodological note

Probes executed via SET ROLE from the migration-owner connection inside a scratch database. This matches the runtime privilege context faithfully because the roles are plain non-superuser non-member roles (governance migrations 0221/0223 enforce: distinct, non-superuser, no SET ROLE authority transfer).

Tooling: lane scratch estate per synthetic-unit-complementary-review-2026-12-18.md.
