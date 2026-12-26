# Round-7 retasking directive — intelligence-engine scaffolding (2026-12-25)

Round-6 at 4/5 (mutation harness outstanding with qa-engineer). This directive arms round-7: first scaffolding for the V5 intelligence engines, strictly intelligence-first overlay — observe, classify, recommend; NEVER autonomously act on safety restrictions, terminations, ELD records, compensation deductions, or regulatory disputes (CO21-A verbatim constraints binding). All prior round constraints carry forward unchanged.

## Assignments

1. **product-engineer — safety-intelligence read model**: read-only projection consuming the ingestion plane (ELD staleness, TMS provenance) into a typed safety-signal classification surface. Missing/stale data must classify as UNKNOWN-never-compliant per the round-5 doctrine; absent evidence can never yield a clean-safety verdict. Surface: `lib/intelligence/safety/` + tests. NO mutation paths — this is a read model by construction.

2. **software-factory — automation-catalog schema**: the 100-recipe automation catalog needs its type foundation: recipe descriptor schema (trigger, preconditions, action-class, autonomy-level, evidence-requirements) with autonomy-level enforcement — recipes touching forbidden action-classes are unrepresentable in the type system. Surface: `lib/automation/catalog/` + tests. Schema only, no execution runtime.

3. **data-analyst — profitability-intelligence read model**: deterministic profitability analytics projection over settlement/escrow canon surfaces, consuming aggregation-order-pinned arithmetic (ADJ-7). Surface: `lib/intelligence/profitability/` + tests. Read-only; reuses canonical orderings.

## Explicit non-goals this round

No execution runtime for automation recipes. No write paths in intelligence surfaces. No live data connections. No duplicate ledgers/registers/engines — extend canon surfaces.
