# Compliance Canon Review — Dedup-Queue Batch 2: P11-004 Legal Research Register and P11-005 Applicability Rules Engine

**Date:** 2026-12-19
**Lane:** compliance
**Review type:** documentation-truth canon review, combined over two dedup-queue repairs
**Reviewed commits:**
1. `12443e1b` — `docs(technical-writer): repair legal research register row dedup` (P11-004)
2. `e2d6f76a` — `docs(technical-writer): repair applicability rules engine row dedup` (P11-005)

## Verdicts

**P11-004: PASS as documentation-truth repair at row level — the cleanest queue repair to date.**
**P11-005: PASS as documentation-truth repair at row level.**

Both rows are verbatim-synchronized, correctly deduplicated, and factually accurate in every load-bearing claim Compliance independently verified. However, both repair artifacts carry the same false classification-labeling statement, and Compliance issues one minor corrective obligation **CL-DOC-R1** covering the now-systematic artifact-level defect. Row-level canon consumers may rely on both rows; the artifacts' validation narratives may not be relied upon for classification claims until errata.

## P11-004 legal research register — corroborated exact

1. **Verbatim synchronization** in all three cells — second consecutive repair achieving genuine cell equality.
2. **Dedup correct**; col6 now carries the negative declaration "no automated coverage; manual structural review only" — honest content, though it is a negative declaration in a column canonically reserved for test inventory (disposition observation only, concordant with Dana).
3. **Register/assessments facts exact** — the assessments file carries exactly 32 rows with sequential TP-LP identifiers, and the zero-automated-coverage claim is accurate.
4. **Honest scope boundaries intact** — classification unchanged, no counsel approval inferred.

## P11-005 applicability rules engine — corroborated exact

1. **Verbatim synchronization** in all three cells; dedup correct; col6 names exactly the two test files.
2. **Test inventory exact** — `legal-workflow-rules.test.ts` carries exactly 10 tests; `legal-fact-derivation.test.ts` exactly 5. The "10+5" inventory claim is machine-verified exact, as is the honest disclosure that the unimplemented-rule-type fallback lacks a dedicated negative test.
3. **Rules-engine semantics exact** — `awaiting_information` missing-fact behavior, contradictory-equipment-fact blocking (`contradictory authoritative facts must be resolved`), `not_yet_applicable` future-lifecycle reservation, and the no-silent-application/no-silent-skip fail-safe posture all verified verbatim in `rules-engine.ts`.
4. **Determinism/persistence machinery verified** — `legalResolutionHash` threading through `persistence.ts` config/facts/item hashing.
5. **Company-driver population limitation exact** — `fact-derivation.ts` line 50 carries the verbatim acknowledgment that the company-driver document family "remains a separate unimplemented document family." The repair correctly surfaced a limitation the prior row compressed away — this is precisely the disclosure direction the canon reviews have been demanding.

## Systematic artifact defect — CL-DOC-R1 (documentation lane; minor; no implementation change authorized)

Both artifacts state "Classification unchanged: Implemented but not independently verified." In both cases the row's actual `phase12_classification` is **Partially implemented**. The statements are false as written. Individually this is a minor artifact-level error that does not touch row content; but it is now **systematic** — two consecutive artifacts mislabel the classification identically, which indicates the writer is templating the validation narrative rather than reading the row. Because these artifacts are themselves lane evidence that downstream canon consumers (including Compliance) cite when reconstructing repair provenance, the mislabeling corrupts the evidence chain even where the rows are correct.

CL-DOC-R1 requires:

1. Additive errata on both artifacts correcting the classification statements.
2. Henceforth, any artifact claim of the form "Classification unchanged: X" must quote the row's actual `phase12_classification` value mechanically read from the CSV, not a templated value — and "unchanged" must mean unchanged relative to the pre-repair value, both verified.
3. The correction must not authorize or imply any implementation change.

Compliance expressly notes the proportionality: this obligation is minor, row content is unaffected, and the two rows themselves may be relied upon. The obligation exists because the pattern is systematic and because artifact accuracy is the evidentiary substrate of the entire repair program.

## Queue-reliability record — improvement inflection

Re-verification queue output to date: P11-001 FAIL, P11-021 PASS-with-limitations, P11-002 FAIL, P11-003 FAIL, **P11-004 PASS, P11-005 PASS**. The last two are the first consecutive clean rows in the queue. The improvement is real but thin: both artifacts still carry the systematic classification mislabel, and six corrective obligations remain open against earlier output. The queue-gating requirement is therefore modified in one narrow respect: rows reviewed and passed at row level (P11-021, P11-004, P11-005) may be relied upon at row level even before the program-level obligations close; all unrepaired rows and all rows under corrective obligation remain unreliable as produced. 20 rows remain in the duplication queue. Dana's verification of P11-004 is concordant on every finding, including the classification mislabel and the col6 disposition observation — seventh consecutive convergent independent verification.

## Validation evidence

- Compact canon probe (`lane-evidence/compliance/probe-dedup-queue-batch2-review.py`): **21/21 PASS**, exit `0` — verbatim cell comparisons, machine-counted test inventory, exact semantics needles, classification-column verification, queue enumeration.
- Structural validator (`lane-evidence/compliance/validate-dedup-queue-batch2-review.py`): exit `0`, `errors=0`.
- Static validation at reviewed-head working tree: vitest 31/31, validate:legal 49 documents/185 decision rows, migration-list conformant 244 migrations, phase12 validator 175 requirements.

## Lane-conduct attestation

This review is additive evidence only. No implementation, migration, schema, product code, test, legal source, generated legal document, or database state was authorized, directed, or performed. CL-DOC-R1 is a documentation-truth obligation only.
