# Round-11 artifact 82 — genus-two byte-ready specimen: statements policy inlining DDL with rollback

**Date**: 2026-12-29 · **Lane**: latency-optimizer (precious-durian) · **Class**: implementation specimen (non-authoritative packaging — same discipline as artifact 32)

## Scope and authority

Byte-ready DDL for the genus-two repair of `settlement_statements_tenant_contractor_isolation`,
with rollback, exactly as measured in artifacts 72-74/79 and correctness-verified 5/5 noiseless.
**This is a specimen, not a migration** — implementation authority remains with product lanes;
security adjudication of the inlining tradeoff (artifact 81's binary option space) is the
gating decision. If adjudication rejects inlining, this specimen is simply never used — the
measurements remain valid descriptions of what was foregone.

## Forward DDL (specimen)

```sql
BEGIN;

DROP POLICY settlement_statements_tenant_contractor_isolation ON settlement_statements;

CREATE POLICY settlement_statements_tenant_contractor_isolation
  ON settlement_statements FOR ALL TO PUBLIC
  USING (
    (((SELECT app_actor_type()) = 'system'::text)
     OR (organization_id = (SELECT app_current_organization_id())))
    AND
    (((SELECT app_actor_type()) <> 'contractor'::text)
     OR (contractor_id = (SELECT app_current_contractor_id())))
  );

COMMIT;
```

Deployment cost measured at ~103ms atomic for the paired-swap analog (artifact 35 rehearsal);
single-policy swap is strictly cheaper. Locking: brief ACCESS EXCLUSIVE on the relation during
catalog update — same as any policy swap, subsecond at this table size.

## Rollback DDL (byte-exact canonical restore)

```sql
BEGIN;

DROP POLICY settlement_statements_tenant_contractor_isolation ON settlement_statements;

CREATE POLICY settlement_statements_tenant_contractor_isolation
  ON settlement_statements FOR ALL TO PUBLIC
  USING (
    ((app_actor_type() = 'system'::text)
     OR (organization_id = app_current_organization_id()))
    AND contractor_visible(contractor_id)
  );

COMMIT;
```

## Verification procedure (post-deployment, noiseless)

```sql
-- expect: no scalar subqueries in canonical; four (SELECT ...) probes in repaired
SELECT pg_get_expr(polqual, polrelid)
FROM pg_policy
WHERE polrelid = 'settlement_statements'::regclass
  AND polname = 'settlement_statements_tenant_contractor_isolation';
```

Plus the artifact-74 correctness matrix harness (`round-11-genus2-correctness-harness.sh`):
visibility fingerprints must be byte-identical pre/post for all five actor cells — run BEFORE
forward DDL (capture baseline fingerprints) and immediately after (compare). Any mismatch =
rollback immediately; the fingerprints are noiseless so no judgment call is involved.

## Evidence package references

- performance: 20-21x statements scan (artifact 73), 26-29x contractor path (artifact 79),
  cross-day replicated 17.6-30.2x (ledger)
- correctness: 5/5 actor cells byte-identical including negative controls (artifact 74)
- negative closure: no alternative realization exists (artifact 81)
- mechanism: byte-cited plan anatomy (artifact 65-class InitPlan formation)
- tradeoff: audit-indirection removal — mitigation path registered in artifact 81
  (reference implementation + byte-lint), owner: security plane

## Program totals

Eighty-two measurement artifacts + synthesis; one hundred eighty bounded findings standing.
Both genera now have byte-ready specimens with rollback and noiseless verification procedures.
