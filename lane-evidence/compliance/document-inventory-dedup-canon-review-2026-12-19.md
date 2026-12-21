# Compliance Canon Review — P11-001 Document Inventory Dedup/Enrichment Repair

**Date:** 2026-12-19
**Lane:** compliance
**Review type:** documentation-truth canon review (P11-001 row; first repair of the re-verification queue)
**Reviewed commit:** `7b67aa2b4d779e336545b532a2d3b19f170ee9cf` — `docs(technical-writer): repair document inventory row dedup`
**Reviewed artifact:** `lane-evidence/technical-writer/document-inventory-dedup-repair-2026-12-19.md`

## Verdict

**Mechanical dedup repair PASS; enrichment semantics FAIL in multiple material respects, with corrective obligation DI-DOC-R1 issued.**

The union-merge deduplication itself is exact and verified. But the enrichment layer added in the same repair — the first of the writer's 24-row re-verification queue — carries five distinct accuracy defects, four of them material. The pattern documented across the supporting-control series (RE-DOC-R1, UE-DOC-R1, TE-DOC-R1, AE-DOC-R1) is not improving: this is now the fourth consecutive repair with material documentation-truth defects, and the first in the re-verification queue, which means the queue's output cannot be relied upon as produced. Compliance independently verified every defect before publishing; Dana independently reached the same findings in `lane-evidence/dana/document-inventory-delta-verification-2026-12-19.md`.

## What passes — mechanical repair corroborated exact

1. **Dedup exact.** P11-001's CSV `associated_tests` no longer duplicates `verification_evidence`; the deduplicated cell names the test file plus validation surface.
2. **Residual queue exact.** Exactly 24 rows remain in the col6==col7 duplication queue — Compliance independently enumerated them: P11-002 through P11-020, P11-022 through P11-025, and P11-032, matching the artifact's list exactly.
3. **Matrix/CSV synchronization** and classification unchanged (`Implemented but not independently verified`); execution approval not inferred; totals unchanged at 175 requirements.
4. **Inventory existence facts.** `legal-package/document-inventory.json` is a uniform 49-entry array; the generated manifest records complete 49/49 coverage.
5. **Scope discipline.** Commit changed exactly md + csv + artifact; zero controlled product/legal surfaces.

## What fails — five enrichment defects, independently verified

1. **Inventory-field surface incomplete (material).** The actual inventory carries **21 uniform keys**, including `source_path`. The artifact's "per-document keys" enumeration omits `source_path` entirely while reading as an exhaustive surface list, and the row's enriched implementation wording likewise presents a near-exhaustive field inventory without it. For a row whose entire subject is the inventory's authoritative surface, omitting a uniform key from the claimed surface is material.
2. **Manifest-production role false as phrased (material).** The row states the inventory is input to the generator and to legal-package validation, "**which together produce**" the machine-readable manifest. False: the generator alone writes `legal-package/phase11-legal-document-manifest.json`; `validate-legal-package.ts` reads the inventory but writes only `build/legal-validation.json` (line 143). The validator is a consumer/checker, not a co-producer.
3. **Purpose-assignment test evidence overstated (material).** The evidence cell relies on the test titled "assigns every document a lifecycle stage, applicability rule and accountable purpose…" — but the test's assertions inspect lifecycle stage, applicability rule-type length, applicability confidence, required status, and approval statuses only. **No assertion examines any purpose field.** The evidence overstates what the committed test proves.
4. **Unresolved-dependency test evidence overstated (material).** The test titled "preserves legal approval blockers and flags unresolved dependency references" asserts only that *resolved* dependencies carry a `TP-LP-` document ID. The only conditional in the body tests `dependency.resolutionStatus === 'resolved_in_inventory'`; nothing asserts that unresolved references exist, are flagged, or carry `unresolved_external_or_missing_reference`. The evidence again overstates the proof.
5. **Generator line citation imprecise (minor).** The artifact cites lines 414/464 as consuming the inventory; line 414 constructs the path and 464 records provenance, while the actual parse/read consumption is line 416. Minor, but it is the third inexact citation pattern in the series.

The artifact's claim that "row semantics verified accurate" is therefore itself inaccurate.

## Corrective obligation DI-DOC-R1 (documentation lane; no implementation change authorized)

1. Correct the field surface: either enumerate all 21 uniform keys including `source_path` or expressly bound the enumeration as non-exhaustive.
2. Correct the production role: the generator produces the manifest; the validator validates and writes `build/legal-validation.json`. Remove the "together produce" coupling.
3. Correct or scope the test-evidence claims to what the assertions actually prove; where a test title overstates its body, the row must describe the body, not the title.
4. Correct the line citation to the actual consumption point (line 416 at the reviewed state) or cite the semantic operation rather than line numbers.
5. **Queue-gating requirement:** because this defect pattern is now uniform across four consecutive repairs, the remaining 23 rows of the re-verification queue must not be treated as canon-truth as produced. Each queued repair must mechanically enumerate inventory claims (as TE-DOC-R1 item 4 required), verify test assertions rather than titles, and validate production-role phrasing against actual write targets. Compliance will review queue output as it lands, but canon consumers are warned now.
6. The correction must not authorize or imply any implementation change.

## Inter-lane concordance note

Dana's `document-inventory-delta-verification-2026-12-19.md` independently identified all five defects with the same evidence readings before this review published — the third consecutive fully-convergent independent verification. Compliance's verdict is independently derived and concordant; no conflict exists in either direction. The convergence table in `supporting-controls-dana-concordance-assessment-2026-12-19.md` is extended by reference: the reliability problem remains in the documentation lane's repair output.

## Validation evidence

- Compact canon probe (`lane-evidence/compliance/probe-document-inventory-dedup-review.py`): **18/18 PASS**, exit `0` — exact residual-queue enumeration, key-count verification, test-assertion body inspection, production-write-target verification, line-position verification, row stability at integration head.
- Structural validator (`lane-evidence/compliance/validate-document-inventory-dedup-review.py`): exit `0`, `errors=0`.
- Static validation at reviewed-head working tree: vitest 31/31, validate:legal 49 documents/185 decision rows, migration-list conformant 244 migrations, phase12 validator 175 requirements.

## Lane-conduct attestation

This review is additive evidence only. No implementation, migration, schema, product code, test, legal source, generated legal document, or database state was authorized, directed, or performed. DI-DOC-R1 is a documentation-truth obligation only.
