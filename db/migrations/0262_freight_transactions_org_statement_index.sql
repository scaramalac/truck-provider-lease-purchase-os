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
