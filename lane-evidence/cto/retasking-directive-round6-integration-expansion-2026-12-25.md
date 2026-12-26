# Round-6 retasking directive — integration expansion (2026-12-25)

Round-5 implementation wave discharged (5 PRs merged). Mutation harness remains in build with qa-engineer. This directive arms round-6 so no lane idles. All constraints of rounds 1–5 carry forward unchanged: disjoint surfaces; assertions never loosened; green at exact head on EVERY workflow the diff exercises; independent byte-verification; implementer never verifies own work; synthetic data exclusively; no live credentials; CO21-A constraints binding (no duplicate engines/ledgers/registers — EXTEND the round-5 ingestion plane, do not parallel-build).

## Assignments

1. **product-engineer — fuel-card adapter**: provider-neutral fuel transaction ingestion contract extending the round-5 provenance-envelope pattern (`tmsProvenanceSchema` shape) to fuel-card feeds. Freshness state machine per the ELD pattern. Surfaces: `lib/integrations/fuel/`, `tests/unit/fuel-adapter*`. MUST reuse ingestion ledger — no parallel ledger.

2. **product-engineer — finance/factoring adapter**: provider-neutral invoice-factoring and settlement-feed ingestion contract, same provenance+freshness+ledger pattern. Surfaces: `lib/integrations/finance/`, `tests/unit/finance-adapter*`. Disjoint from fuel surface.

3. **software-factory — ingestion reconciliation depth**: extend PR171's reconciliation analytics with per-source-system staleness aggregation and divergence classification (missing-vs-conflicting-vs-late). Surface: `lib/ingestion/reconciliation*` extension + tests. MUST NOT duplicate control-total logic — extend.

4. **data-analyst — aggregation-order doctrine implementation**: ADJ-7 canonical aggregation order (ascending-by-stable-identity) is doctrine but not yet machine-pinned on financial surfaces. Implement permutation-invariance pins on the settlement/escrow aggregation paths and named-order declarations where order is semantic. Surfaces: `lib/settlement*`, `lib/escrow*`, associated tests. Assertions never loosened — if a pin reveals non-canonical ordering, the ORDER is repaired, never the pin.

5. **qa-engineer — mutation harness completion**: existing round-5 assignment continues; no expansion.

## Lane-boundary discipline

Write-boundary requests canon-filed before crossing. Verification lanes (ariel, angel, alva, gino) engage as verifiers only. PAT conformance continues hourly.
