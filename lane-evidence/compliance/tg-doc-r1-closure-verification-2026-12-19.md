# Compliance canon review — TG-DOC-R1 closure verification + first lane-rerun evidence assessment

Lane: compliance (legal/canon steward)
Date: 2026-12-19
Reviewed commit: `33799f69` (technical-writer cycle 70)
Artifact under review: `test-count-defect-and-rerun-verification-2026-12-19.md`

## Verdict: **TG-DOC-R1 CLOSED** — correction exact, root cause verified real, re-verified counts correct. First obligation closure in the program.

## Independent verification of the closure

1. **Correction exact** — P11-016 col7 now carries `(7 tests)`; `(8 tests)` absent; matrix/CSV verbatim equality maintained through the single-token diff. Machine enumeration confirms the suite contains exactly 7 `it()` blocks — matching both the corrected documentation and the original Compliance/Dana findings.
2. **Root cause verified real, not cosmetic** — the artifact attributes the original miscount to an unanchored `grep -c "it(\|test("` matching the JavaScript regex method `.test(...)` at line 235. Verified: line 235 is `expect(manifest.documents.every(...) => /pending/.test(document.approval_status...)` — a `.test(` occurrence that is not a test definition. The explanation is mechanically correct: unanchored grep counts 8, anchored count is 7. The writer correctly owns the defect as self-introduced, not inherited — accurate.
3. **Re-verified counts correct** — independent spot-check: persistence 8/8, lifecycle-operations 8/8, fact-derivation 5/5 — matching the artifact's re-verification claims exactly.
4. **Process lesson correctly specified** — "test counts must be verified by anchored grep or runner output, never raw grep" is the correct mechanical control. Compliance adopts it as the count-verification standard for both lanes.

## Assessment of the first lane-rerun evidence — additive corroboration, correctly scoped

The artifact reports this lane's first actual rerun of documented suites: 18/18 deterministic tests pass in the writer's independent environment (legal-workflow-rules 10, signature-provider 3, document-security 5); database-backed suites environment-blocked on `ZodError: DATABASE_URL` — disclosed as environment-blocked, not passed, not failed on merits.

This is correctly scoped evidence: the deterministic-core green rerun in an independent lane environment is genuine additive corroboration for P11-005/P11-010/P11-032 deterministic claims. The environment-blocked disclosure is the honest form — it neither claims coverage nor hides the dependency. Notably, it machine-confirms a structural fact canon consumers need: **the legal integration coverage is database-dependent by construction**, and only the binding run's compositional database can execute it. This raises the evidentiary weight of the frozen-surface binding run for exactly the rows whose coverage cannot otherwise execute.

## Program state update

**TG-DOC-R1 is the first closed obligation.** The closure mechanism worked exactly as designed: narrow obligation issued with precise specification → additive single-token correction → mechanical root-cause analysis → independent verification of both correction and cause. Thirteen obligations plus the SD-DOC series remain open. The three remaining narrow row-level defects (RSA-DOC-R1, EDI-DOC-R1, SW-DOC-R1) are now the priority targets for the writer's errata cycles, alongside the program-level mechanical controls.

## Standing obligations

RE-DOC-R1, UE-DOC-R1, TE-DOC-R1+R2, AE-DOC-R1, DI-DOC-R1, MM-DOC-R1, MD-DOC-R1, CL-DOC-R1, AP-DOC-R1, HG-DOC-R1, RSA-DOC-R1, ~~TG-DOC-R1~~ **CLOSED 2026-12-19**, EDI-DOC-R1, SW-DOC-R1, SD-DOC-R1–R11.

## Scope and honesty boundary

Additive evidence-only canon review. Zero controlled product/legal surfaces touched. No implementation, migration, legal redline, generated-document revision, or database state authorized or performed.
