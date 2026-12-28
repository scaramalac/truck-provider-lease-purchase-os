# Round-11 Hoist-Repair Implementation Specimen — Byte-Concrete Adjudication Reference

Lane: latency-optimizer (precious-durian). Artifact 32 of the round-11 series.
STATUS: specimen for adjudication — NOT an implementation, NOT a migration proposal by authority.
Parallel to artifact 10's FK-index specification: this makes byte-concrete exactly what the
security-plane adjudicator would be approving, for the canonical hot pair (settlement_statements +
settlement_lines — must deploy together per R11-L52 inheritance-chain evidence).

## Specimen migration texture (illustrative number)

```sql
-- XXXX_rls_hoisted_texture_settlement_pair.sql
-- requires: nothing beyond existing functions; reversible; zero data motion
-- verification procedure and rollback below

-- settlement_statements: direct-equality-fn genus (validated 31-59x scans, artifact 15)
drop policy settlement_statements_tenant_contractor_isolation on settlement_statements;
create policy settlement_statements_tenant_contractor_isolation on settlement_statements
  using (((select app_actor_type()) = 'system'::text OR organization_id = (select app_current_organization_id()))
     AND ((select app_actor_type()) <> 'contractor'::text OR contractor_id = (select app_current_contractor_id())));

-- settlement_lines: exists-inheritance genus (validated 37.3x scans, artifact 16)
drop policy settlement_lines_tenant_contractor_isolation on settlement_lines;
create policy settlement_lines_tenant_contractor_isolation on settlement_lines
  using (((select app_actor_type()) = 'system'::text OR organization_id = (select app_current_organization_id()))
     AND ((select app_actor_type()) <> 'contractor'::text OR exists(
           select 1 from settlement_statements ss
            where ss.id = settlement_lines.settlement_statement_id
              and ss.organization_id = settlement_lines.organization_id
              and ss.contractor_id = (select app_current_contractor_id()))));
```

## Byte-diff summary vs production (what the adjudicator is approving)

| position | production | specimen |
|---|---|---|
| actor-type evaluations | `app_actor_type()` bare — per-row, non-inlinable, probes runtime_actor_role_policy | `(select app_actor_type())` — uncorrelated scalar, initplan-hoisted per query |
| org GUC reads | `app_current_organization_id()` bare — per-row | `(select app_current_organization_id())` — initplan |
| contractor GUC reads | inside `contractor_visible()` opaque function per row | `(select app_current_contractor_id())` — initplan; residue bare `contractor_id = $n` equality |
| EXISTS inheritance | correlated exists + double actor probe per row | same correlation shape, actor probes hoisted |
| semantics | — | byte-proven visibility-identical: 12/12 actor-matrix cells (artifact 18), correctness probes (artifacts 15-16, 19) |

No clause added, removed, or reordered semantically — only evaluation position changes.
No function redefinitions. No product-code change. Reversible by re-running the production text.

## Pre/post-deployment verification procedure (executable, from artifact 18 machinery)

1. pre-deploy: run actor-matrix visibility probe (scripts/latency-round11-actor-matrix.ts pattern)
   capturing visible-row counts per actor class — 12 cells
2. deploy in one transaction (postgres DDL transactional — both policies atomically)
3. post-deploy: re-run actor-matrix probe — MUST be 12/12 identical, including negative controls
   (foreign-contractor probe, empty-GUC, anonymous zero-visibility)
4. performance verification: contractor scan count p50 before/after — expect artifact-validated
   magnitude class (31-59x scan / 2.7-2.9x indexed for this pair)
5. rollback texture: re-apply production policy bytes (byte-recorded in artifact 18's RESTORE
   constants) — zero data motion either direction

## Explicit non-authority registration

This specimen is measurement-lane evidence packaging. Implementation authority belongs to product
lanes post-adjudication; security-equivalence ratification belongs to the security plane. The
specimen exists so the adjudication evaluates bytes, not descriptions. Schema-wide extension beyond
this pair requires the per-genus adaptation mapping in artifact 17's census — this specimen is the
canonical hot-pair reference, not the full program (301 policies).

## Series state

Thirty-two measurement artifacts plus synthesis, sixty bounded findings. The adjudication package
is now byte-complete: performance case, correctness evidence, security inputs, plan mechanism,
write-plane boundaries, implementation specimen, rollback texture, verification procedure.
