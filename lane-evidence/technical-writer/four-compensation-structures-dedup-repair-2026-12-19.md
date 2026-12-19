# Technical writer lane evidence — P11-006 four compensation structures dedup repair

Date: 2026-12-19
Lane: technical-writer
Cycle: 49 (drift re-verification queue, row 6 of 25)

## Scope

Repaired `P11-006` (Four compensation structures) in `docs/PHASE11_REQUIREMENTS_TRACEABILITY.md` and
`docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv`. No product files modified.

## Audit findings

1. MATERIAL CORRECTION: the prior row framed unsupported-program-code handling as an evaluator gap
   ("no explicit runtime rejection path for other values"), materially understating enforcement. Actual
   state: migration `0001` `program_options` constrains `code` by database CHECK to exactly the four
   approved codes — unsupported codes are rejected at insert — and migration `0041` extends the same
   CHECK to settlement reconciliation rows; `fact-derivation.ts` whitelists the four codes so a
   non-approved contract program code never enters authoritative facts, records `approved program option
   code` in missing sources, and program-keyed documents resolve to `awaiting_information` rather than
   being misapplied. The evaluator lacks a separate rejection branch precisely because enforcement is
   upstream.
2. Documented the economic parameterization the prior row omitted entirely: program options carry
   contractor/gross-pool percentages with a sum-to-100 CHECK, weekly trailer rent, and tire-inclusion
   flags (tractor tires constrained false), versioned per organization/config version — the structures
   are economic program definitions, not merely document-applicability tags.
3. Validation evidence precision: the four-code resolution test and contractor-owned/financed split
   verified as written; no end-to-end negative coverage of the CHECK/whitelist exclusion exists.
4. Classification unchanged: Implemented but not independently verified; totals unchanged.

## Validation

- vitest 31/31; validate:legal 49 docs/185 rows; migration list conformant 244/aec94c50…;
  phase12 validator totals unchanged; single-row diffs; uniform CRLF; matrix/CSV cell equality.

## Canon read

`phantom-file-authorship-disclosure-2026-12-19.md` — CTO lane testimony on the phantom-file anomaly;
verification-machinery process matter, no documentation-fact impact.

## Re-verification queue state

19 rows remain: P11-007–P11-020, P11-022–P11-025, P11-032.

Generated artifact stashed as `cycle49 generated legal-validation artifact`; not committed.
