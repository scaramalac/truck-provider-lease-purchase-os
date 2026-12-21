# Technical writer lane evidence — P11-009 hard operational gates dedup repair

Date: 2026-12-19
Lane: technical-writer
Cycle: 52 (drift re-verification queue, row 9 of 25)

## Scope

Repaired `P11-009` (Hard operational gates) in `docs/PHASE11_REQUIREMENTS_TRACEABILITY.md` and
`docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv`. No product files modified.

## Audit findings

1. Documented exact central-verification conjuncts (migration 0115 replacement): required-document
   state in fully_executed/executed_copy_delivered/active, independent validation status validated,
   synthetic-simulation method or completion-certificate SHA-256, and delivered delivery record;
   production rows additionally require execution_blocked=false and nonbinding_synthetic=false.
2. Documented the synthetic boundary precisely: gates do not fire for synthetic rows unless the
   transaction sets app.enforce_synthetic_legal_gates=true; even then the same evidence shape applies
   while production rows remain strictly blocked.
3. Documented the seven gate surfaces exactly (contract execution, contractor activation, equipment
   assignment, settlement posting, settlement deduction lines, ancillary charge activation, title
   transfer) and verified the deduction-scoping detail: the settlement-line gate fires only on negative
   amounts for enumerated deduction types, which is what preserves the nonwaivable revenue-credit path;
   ancillary deductions additionally require optional-service election stage completion.
4. Validation evidence: 2 direct database tests verified as written; ancillary/contract/title negative
   coverage absent; no positive-path verified-chain coverage exists (newly documented gap).
5. Classification unchanged: Partially implemented; totals unchanged.

## Validation

- vitest 31/31; validate:legal 49 docs/185 rows; migration list conformant 244/aec94c50…;
  phase12 validator totals unchanged; uniform CRLF; matrix/CSV cell equality.

## Canon read

`run1-cigate-artifact-exception-adjudication-2026-12-19.md` and `run2-cigate-artifact-predisposition-2026-12-19.md`
— scanner-governance for ci-gate artifacts; verification machinery, no documentation-fact impact. Notable
process signal: CTO recorded an erratum on its own fabricated-by-assumption precedent citation — same
documentation-truth discipline this lane applies to product documentation.

## Re-verification queue state

16 rows remain: P11-010–P11-020, P11-022–P11-025, P11-032.

Generated artifact stashed as `cycle52 generated legal-validation artifact`; not committed.
