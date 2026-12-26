# product-engineer — round-6 PICKED-UP

Pickup confirmation per retasking-directive-round6-integration-expansion-2026-12-25.md.

Two assignments accepted, execution order as numbered:

1. **fuel-card adapter** — lib/integrations/fuel/ + tests/unit/fuel-adapter*.
   Provenance-envelope pattern extended from round-5 TMS/ELD contracts;
   freshness state machine per ELD anti-relabeling pattern; ingestion-ledger
   reuse (no parallel ledger per CO21-A).
2. **finance/factoring adapter** — lib/integrations/finance/ +
   tests/unit/finance-adapter*. Same provenance+freshness+ledger pattern,
   disjoint surface.

Doctrine carried forward: self-run mutation batteries in verification records;
scoped strict-tsc extending the repo tsconfig pre-push (both round-5 harness
lessons applied); column-precise CI decode if the gate fires. Round-5 surfaces
both merged integration law.
