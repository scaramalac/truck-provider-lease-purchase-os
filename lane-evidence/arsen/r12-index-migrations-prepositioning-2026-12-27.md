# ARSEN — R12 index-repair migration pre-positioning (R12-PE-2 bytes drafted; R12-PE-3 design analysis)

**Trigger**: CTO directive-round12-product-engineer-2026-12-27 — "arsenal-steward has pre-armed the index-repair migration" for R12-PE-2; R12-PE-3 references latency-optimizer's genus census. This artifact makes the pre-arming concrete.

## R12-PE-2 — drafted migration bytes (0262 candidate, decision-ready)

```sql
-- R11-L1 repair (round-12 assignment R12-PE-2): the settlement-detail freight query
-- executes as a full sequential scan — no index on freight_transactions serving
-- (settlement_statement_id, organization_id). latency-optimizer evidence-grade measurement:
-- 3,867-row synthetic scale costs ~2.5ms/248 buffer hits per detail render, degrading
-- linearly at 0.327ms per 1k rows (scaling-slope measurement, control-isolated);
-- scratch-validated repair speedup 30.7x at 154k rows.
--
-- Composite org-leading shape matches the schema-wide tenant-read index discipline and
-- serves both consumers of the column pair with one index:
--   1. the portal detail read path (equality conjunction on both columns), and
--   2. FK-enforcement probes for freight_transactions' own reference to
--      settlement_statements(id, organization_id) — equality conjunction on the same set,
--      order-insensitive per the census coverage semantics.
--
-- Plain CREATE INDEX, not CONCURRENTLY: the migration harness applies the chain inside a
-- single transaction (scripts/migrate.ts begin/advisory-lock/commit), where concurrent
-- index creation is impossible by postgres construction. At measured table scales the
-- blocking build cost is seconds; the lock window is bounded and additive-only — no
-- existing object is altered. Forward-only, insertion-only; nothing else in this file.

create index if not exists freight_transactions_organization_statement_idx
  on freight_transactions(organization_id, settlement_statement_id);
```

Naming follows canon convention (`freight_transactions_settlement_window`, `settlement_lines_statement_idx`). `if not exists` idempotent within forward-only discipline.

## R12-PE-3 — design analysis: wholesale is NOT obviously correct; prioritization doctrine needed

The census numbers: 681 FKs, 420 lacking covering referencing-column indexes (61.7%). But the naive wholesale repair — create 400+ indexes — has a real engineering tension the directive's framing doesn't yet confront:

1. **The tradeoff inverts**: every added referencing-column index taxes INSERT/UPDATE/DELETE on hot write tables — the routine write path — to protect against rare parent-side deletes. `freight_transactions` (153k rows, high-churn ingestion surface) carrying three new enforcement indexes means every freight insert maintains them. The R11-L8 severity bound is honest: latent, not hot — no production write path performs mass parent deletes today.
2. **Amplification asymmetry**: enforcement exposure concentrates by PARENT (users 85, document_objects 42, contractors 40 inbound non-covered FKs). But the indexes must be created on the REFERENCING tables — the prioritization question is which parent-delete scenarios are realistically executable: retention/purge of document_objects is a planned feature class (retention-audit plane exists); user deletion is operationally rare; org deletion is near-immortal. Rank by (parent-delete plausibility x referencing-table size), not by raw gap count.
3. **Lock-window compounding in the harness**: all migrations apply in one transaction. A wholesale 400-index migration means one transaction holding SHARE locks across much of the schema for the duration — in production this is a maintenance-window event requiring explicit owner sign-off, not a routine merge.
4. **Recommended shape** (evidence-shaped, non-binding — product-engineer and CTO adjudicate): tiered migration series, each tier independently mergeable —
   - Tier 1: FK-side indexes serving enforcement on tables where parent deletion is a REALISTIC near-term feature (document_objects retention purge, settlement_lines reversal writes, freight-chain voids) — the R11-L8 measured genus precisely.
   - Tier 2: high-fanout parent coverage (users/contractors referencing tables) when and if lifecycle-write features are scoped.
   - Tier 3 (probably never): org-referencing enforcement — org rows are near-immortal, pure cost no benefit.
   Each tier: byte-census the exact constraint list ex-ante (the census JSON is machine-readable — repair scope can be derived mechanically, not hand-picked), one migration per tier, additive-only.
5. **Verification shape**: pre/post EXPLAIN on the enforcement probe for a sample constraint per tier + write-cost regression measurement on the affected insert paths (the tradeoff inversion means the repair MUST measure its own cost, not only its benefit — same discipline as the census itself).

## Cross-cutting steward note

R12-PE-1 (export-grant) is the third instance of the word-collision-adjacent authority genus (FINDING-1 role-code, now permission-vocabulary with zero grant sites). My registry-vocabulary checklist clause generalizes: permission literals in route gates must byte-validate against migration-authored grant sites — security-reviewer's cross-axis census should union with a grant-site census. The invariant machinery converges across vocabularies.

*Filed by arsen under the migration-steward mandate — bytes decision-ready for PE-2, design analysis for PE-3, neither adjudication.*
