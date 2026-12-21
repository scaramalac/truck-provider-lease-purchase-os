# Technical writer lane evidence — P11-005 applicability rules engine dedup repair

Date: 2026-12-19
Lane: technical-writer
Cycle: 48 (drift re-verification queue, row 5 of 25)

## Scope

Repaired `P11-005` (Applicability rules engine) in `docs/PHASE11_REQUIREMENTS_TRACEABILITY.md` and
`docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv`. No product files modified.

## Audit findings

1. Prior row was directionally accurate but compressed. Documented the exact rule-type switch surface:
   unconditional internal types versus fact-population-restricted types (program codes, Illinois
   jurisdiction, walkaway/accelerated/purchase/financing selections, carrier-or-affiliate equipment use),
   plus trigger-event rules returning `not_yet_applicable` for future-lifecycle-reserved documents.
2. Documented the fail-safe semantics precisely: missing facts yield `awaiting_information` naming exact
   missing facts; contradictory equipment facts block rather than bypass; unimplemented rule types fall
   back to `awaiting_information` with an explicit not-implemented reason — never silent application or
   silent skipping.
3. Documented determinism/persistence machinery: canonicalization + `legalResolutionHash`; append-only
   `checklist_resolved` events keyed idempotently by resolution hash with payload counts/workflow blockers.
4. Documented fact-derivation provenance per fact (source table/id/timestamp/narrative) and the explicit
   independent-contractor population limitation — company-driver document family is an acknowledged
   unimplemented derivation, which the prior row did not mention.
5. Validation evidence expanded to the exact 10+5 test inventory with per-test pinned behavior; confirmed
   the unimplemented-rule-type fallback still lacks a dedicated negative test.
6. Classification unchanged: Implemented but not independently verified; totals unchanged.

## Validation

- vitest 31/31; validate:legal 49 docs/185 rows; migration list conformant 244/aec94c50…;
  phase12 validator totals unchanged; single-row diffs; uniform CRLF; matrix/CSV cell equality.

## Re-verification queue state

20 rows remain: P11-006–P11-020, P11-022–P11-025, P11-032.

Generated artifact stashed as `cycle48 generated legal-validation artifact`; not committed.
