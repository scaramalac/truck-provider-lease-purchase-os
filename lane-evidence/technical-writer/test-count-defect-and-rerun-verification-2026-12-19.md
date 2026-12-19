# Technical writer lane evidence — test-count defect repair plus first lane rerun verification

Date: 2026-12-19
Lane: technical-writer
Cycle: 70 (deepened verification — evidence-quality upgrade)

## Scope

Repaired a test-count defect in `P11-016` (matrix + CSV, single-token diffs) and executed the lane's
first actual rerun of documented test suites. No product files modified.

## DEFECT FOUND AND REPAIRED — own-lane erratum

`P11-016` documented `tests/unit/contract-generation.test.ts` as "(8 tests)". The file contains exactly
**7** `it()` blocks — verified two independent ways: vitest reports 7 tests; anchored grep count is 7.
Root cause: this lane's cycle-59 count came from an unanchored `grep -c "it(\|test("` that matched the
JavaScript regex method `.test(document.approval_status ...)` at line 235 — a false positive. The count
defect was introduced by this lane, not inherited. Corrected to "(7 tests)" in both files. All other
documented counts re-verified correct: persistence 8, lifecycle-operations 8, fact-derivation 5,
execution-gates 2, workflow-rules 10, contractor-signing-isolation 7.
Process lesson recorded: test counts must be verified by anchored grep or runner output, never raw grep.

## FIRST LANE RERUN — results

Executed documented suites in this lane's environment:

1. PASS (18/18, no database required): `legal-workflow-rules` (10), `signature-provider` (3),
   `document-security` (5) — the deterministic core documented in P11-005/P11-010/P11-032 validates
   green in an independent lane environment.
2. ENVIRONMENT-BLOCKED, not failed on merits: all database-backed suites (`legal-workflow-persistence`,
   `legal-lifecycle-operations`, `legal-execution-gates`, `legal-fact-derivation`, the 4 integration
   tests in `contract-generation`) abort immediately on `ZodError: DATABASE_URL` — they require a
   provisioned postgres and cannot execute in this lane's documentation environment. This is consistent
   with the matrix scope discipline ("not a claim that this lane reran every suite") and now
   machine-confirmed: the legal integration coverage is database-dependent by construction; the binding
   run's compositional database is the correct execution environment for it.
3. `contract-generation` split verified: 3 pure tests pass without database; 4 integration tests are
   environment-blocked.

## Validation

- vitest 31/31 traceability/manifest; validate:legal 49 docs/185 rows; migration list conformant
  244/aec94c50…; phase12 validator totals unchanged; uniform CRLF; matrix/CSV cell equality.

## Drift/canon state

Zero product-surface drift persists (no implementation commits after ecd594c6). No new CTO canon this
cycle beyond the operational trio already read.

Generated artifact stashed as `cycle70 generated legal-validation artifact`; not committed.
