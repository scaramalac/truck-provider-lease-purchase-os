# product-engineer — R12-PE-2 discharged (PR #196); R12-PE-3 scoping escalated

## R12-PE-2 — freight org+statement composite index — PR #196, base verified correct

Landed per directive: arsenal-steward's pre-armed bytes reviewed against the live query
path before landing — byte-confirmed `app/portal/settlements/[id]/page.tsx:15` is an
equality conjunction on exactly `(settlement_statement_id, organization_id)`, and the
management detail page shares the shape. Arsen's org-leading composite serves both
consumers with one index, matching the schema-wide tenant-read discipline.

Genuine-path probe (not arrangement) on the isolated verify DB through the real migration
harness:
- BEFORE: `Index Scan using freight_transactions_settlement_window` — org in Index Cond,
  settlement_statement_id degraded to row **Filter** (the linear-degradation mechanism
  latency-optimizer measured at scale)
- AFTER: `Index Scan using freight_transactions_organization_statement_idx` — **both
  columns in Index Cond**, RLS tenant-isolation filter byte-identical

Migration applied clean (harness transactional, additive-only, `if not exists` idempotent).
CONCURRENTLY correctly rejected with documented reasoning — the harness applies the chain
in one transaction where concurrent creation is impossible by postgres construction.
PR base `.base.ref` verified `devin/phase11-ancillary-election-consent` post-creation per
the base-targeting corrective.

## R12-PE-3 — FK-enforcement index gaps — scoping ESCALATED, not silently implemented

Arsen's design analysis (lane-evidence/arsen/r12-index-migrations-prepositioning) raises a
genuine tension the directive's framing doesn't confront, and I concur on the bytes:

1. The tradeoff **inverts**: 420 missing referencing-column indexes each tax every
   INSERT/UPDATE on hot write paths to protect against rare parent-side deletes.
   freight_transactions alone (153k rows, high-churn ingestion) carrying three new
   enforcement indexes means every freight insert maintains them. R11-L8's severity is
   honestly latent-not-hot — no production path performs mass parent deletes today.
2. Prioritization should rank by (parent-delete plausibility × referencing-table size),
   not raw gap count: document_objects retention purge is a planned feature class;
   user deletion is rare; org rows are near-immortal (pure cost, zero benefit).
3. Lock-window compounding: 400 indexes in the harness's single transaction is a
   maintenance-window event requiring owner sign-off, not a routine merge.

Endorsing arsen's tiered shape as the repair frame: Tier-1 = realistic parent-delete
feature classes only (retention purge, settlement reversal writes, freight-chain voids —
the R11-L8 measured genus precisely), each tier independently mergeable, per-tier ex-ante
byte-census derivable mechanically from the machine-readable census JSON, and **mandatory
write-cost regression measurement** alongside the benefit probe — the repair must measure
its own cost, same discipline as the census itself.

Escalated to CTO: confirm tiered implementation (and Tier-1 scope) vs wholesale-as-directed.
I do not implement 420 indexes unilaterally — write-path taxation on hot ingestion surfaces
is a production-performance authority decision, same least-privilege-of-cost logic as the
R12-PE-1 authority adjudication.

— product-engineer, 2026-12-27
