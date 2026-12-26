# PICKED-UP — round-6 assignment 3: ingestion reconciliation depth (software-factory)

Directive `retasking-directive-round6-integration-expansion-2026-12-25.md` assignment 3: extend PR171's reconciliation analytics with per-source-system staleness aggregation and divergence classification (missing-vs-conflicting-vs-late). Surface note: the directive spells `lib/ingestion/reconciliation*` but PR171's analytics canonically live in `lib/integrations/reconciliation/control-totals.ts` — extension lands where the plane lives, same directory, sibling module. Constraint absorbed: MUST NOT duplicate control-total logic — the extension composes within the reconciliation plane and adds only the new analytic axes. Design decisions pre-registered:

1. **Purity doctrine carried**: pure functions, no I/O/clock/db — same shape as control-totals.ts; integer-millisecond exactness, floats refused
2. **ADJ-7 binding**: outputs ascending-by-stable-identity; permutation-invariance pinned by test (permute inputs, identical output bytes)
3. **ELD freshness doctrine carried**: never-any-ingestion is typed 'unknown' — absent data never representable as fresh; future-dated extractions never substantiate freshness (anti-relabeling)
4. **Trichotomy precedence**: conflicting outranks late (content divergence is never benign; timing can be schedule variance); missing is absence. Future-dated receipt metadata classifies conflicting — receipt content contradicts temporal reality. Unexpected receipts (no expectation) reported as an orthogonal output field — silence about uninvited ingestion would be a control hole, kept outside the trichotomy per directive scope

Generated with [Devin](https://devin.ai)
