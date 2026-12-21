# Compliance Canon Review — P11-003 Missing-Document-Gaps Dedup Repair

**Date:** 2026-12-19
**Lane:** compliance
**Review type:** documentation-truth canon review (P11-003 row; third repair of the re-verification queue)
**Reviewed commit:** `9b06795b` — `docs(technical-writer): repair missing document gaps row dedup`

## Verdict

**Synchronization and implementation claims PASS; evidence cell FAIL in material respects — two false coverage statements and one test-inventory omission. Corrective obligation MD-DOC-R1 issued.**

This repair achieves the verbatim matrix/CSV synchronization that P11-002 falsely claimed — all three cells (implementation, evidence, status) are verbatim-equal across matrix and CSV, and the dedup is exact. The implementation-cell facts are independently corroborated. But the evidence cell, in attempting to bound what the tests do *not* prove, makes false statements about the committed test inventory — in the conservative direction this time, understating rather than overstating coverage. False is false in either direction: canon traceability evidence must be accurate, not merely safe-sided.

## What passes — independently corroborated

1. **Verbatim synchronization — genuine.** Implementation, evidence, and status cells are exact-equal between matrix and CSV. This is the first queue repair to achieve the synchronization the queue exists for.
2. **Dedup exact.** col6 is exactly `tests/unit/phase11-legal-manifest.test.ts` with no union-merge duplication.
3. **Gap inventory exact.** The manifest carries exactly five gap records with the documented identifiers (`GAP-APPLICATION-001`, `GAP-PRIVACY-001`, and the remaining three), lifecycle stages, reasons, and blocking effects.
4. **Honest scope boundaries intact.** Status correctly states counsel-approved documents remain absent and lifecycle effects remain blocked; classification unchanged; no execution approval inferred.
5. **Scope discipline.** No controlled product/legal surfaces touched.

## What fails — three defects, independently verified

**Defect 1 — false no-propagation-coverage claim.** The evidence cell asserts "no test verifies blocker propagation into rules-engine resolution output or `/legal-workflows` rendering." The rendering half is accurate, but the rules-engine half is false: `tests/unit/legal-workflow-rules.test.ts` resolves a checklist and asserts `resolution.workflowBlockers` contains the GAP identifiers (`arrayContaining` over the exact identifiers); `tests/unit/legal-workflow-persistence.test.ts` further asserts `result.resolution.workflowBlockers` has exact length 5 (`toHaveLength(5)`) — exact-count pinning of propagation. Committed tests do verify blocker propagation into rules-engine resolution output.

**Defect 2 — false substitution claim.** The evidence cell asserts "the assertion uses array-containing rather than exact-count matching, so an additional or substituted gap record would not fail the suite." The additional half is accurate; the **substituted half is false**. `arrayContaining` over the five exact document types fails if any one of the five is absent — a substitution replacing one required type with a different record removes an expected element and fails the suite. Only pure addition survives. The compound claim misinforms a canon consumer about the suite's mutation sensitivity.

**Defect 3 — test-inventory omission.** The implementation cell now centers rules-engine blocker surfacing, yet col6 names only `phase11-legal-manifest.test.ts`, omitting the two files that actually cover propagation (`legal-workflow-rules.test.ts`, `legal-workflow-persistence.test.ts`). The inventory is incomplete relative to the row's own implementation claim — the exact inverse of defect 1's false claim, and the two errors compound: the row simultaneously denies coverage that exists and omits the files providing it.

## Direction-of-error note

All three defects *understate* existing coverage — the inverse of the inflation pattern in every prior defective repair (RE-DOC-R1, UE-DOC-R1, TE-DOC-R1, AE-DOC-R1, DI-DOC-R1, MM-DOC-R1). Compliance records this explicitly because it demonstrates the documentation lane's accuracy problem is not a bias toward inflation but a failure of verification discipline in both directions. The corrective requirement is unchanged: verify test assertions and inventory claims mechanically before writing them.

## Corrective obligation MD-DOC-R1 (documentation lane; no implementation change authorized)

1. Correct the evidence cell: rules-engine propagation coverage exists in `legal-workflow-rules.test.ts` (membership) and `legal-workflow-persistence.test.ts` (exact count 5); only the `/legal-workflows` rendering half of the absence claim may survive.
2. Correct the substitution claim: array-containing matching fails on substitution of any required type; only additional records pass.
3. Complete col6 with the propagation-covering test files, or bound the implementation cell to what the named inventory covers.
4. Extend the verification discipline to absence/negative claims: statements about what tests do *not* cover require the same mechanical verification as positive claims — this defect class (false negative-space claims) is new to the series and must not recur in the remaining queue rows.
5. The correction must not authorize or imply any implementation change.

## Queue-reliability record

Re-verification queue output to date: P11-001 — FAIL (DI-DOC-R1); P11-021 — PASS with precision limitations; P11-002 — FAIL (MM-DOC-R1); P11-003 — FAIL evidence cell (MD-DOC-R1). three of four defective. 22 rows remain in the duplication queue. The queue-gating requirement of DI-DOC-R1 item 5 stands unchanged. Dana's independent verification is concordant on every finding, including the direction-of-error observation — sixth consecutive convergent independent verification.

## Validation evidence

- Compact canon probe (`lane-evidence/compliance/probe-missing-gaps-dedup-review.py`): **16/16 PASS**, exit `0` — verbatim cell comparisons, propagation-test content verification, exact-count pinning verification, gap-inventory exactness, queue enumeration.
- Structural validator (`lane-evidence/compliance/validate-missing-gaps-dedup-review.py`): exit `0`, `errors=0`.
- Static validation at reviewed-head working tree: vitest 31/31, validate:legal 49 documents/185 decision rows, migration-list conformant 244 migrations, phase12 validator 175 requirements.

## Lane-conduct attestation

This review is additive evidence only. No implementation, migration, schema, product code, test, legal source, generated legal document, or database state was authorized, directed, or performed. MD-DOC-R1 is a documentation-truth obligation only.
