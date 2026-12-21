# Compliance Canon Review — Dedup-Queue Batch 1: P11-021 Signature Status Sync and P11-002 Machine-Readable Manifest

**Date:** 2026-12-19
**Lane:** compliance
**Review type:** documentation-truth canon review, combined over two dedup-queue repairs
**Reviewed commits:**
1. `e1ff9e80` — `docs(technical-writer): repair signature status sync CSV dedup` (P11-021)
2. `9fef5403` — `docs(technical-writer): repair machine-readable manifest row dedup` (P11-002)

## Verdicts

**P11-021: PASS as documentation-truth repair, with two disclosed precision limitations (no new corrective obligation).**

**P11-002: mechanical dedup PASS, but FAIL in one material respect — the repair artifact's central synchronization claim is false. Corrective obligation MM-DOC-R1 issued.**

These are the second and third repairs of the re-verification queue (P11-001 having already drawn DI-DOC-R1). The queue output remains unreliable as produced: one of these two repairs is again materially defective, and the defective one fails on the exact mechanical claim — matrix/CSV cell equality — that the queue exists to enforce.

## P11-021 signature status sync — corroborated with precision limitations

Independently verified accurate:

1. **Dedup exact.** col6 no longer duplicates col7; col6 names exactly five test files (`signature-webhook-control-plane`, `signature-webhook-hardening`, `signature-webhook-route-cutover-contract`, `signature-service`, `legal-lifecycle` suites).
2. **Synchronization exact.** col7 matches the matrix evidence cell verbatim including backticks; the status cells are verbatim-synchronized. Notably this repair *did* achieve the cell equality that P11-002's artifact falsely claims.
3. **Scope discipline** — no controlled product/legal surfaces touched.

Disclosed precision limitations (concordant with Dana's independent reading; corrective refinement recommended but not obligated):

- CSV `database_dependencies` carries the compressed shorthand "`0112-0113` and `0118-0123` webhook/reconciliation hardening" — but `0121_manual_execution_independent_review.sql` sits inside that numeric range and is unrelated to webhook/reconciliation. Read as an inclusive range the shorthand is misleading; read as a cluster label it is merely compressed.
- The artifact's bare phrase "migrations 0248-0251" (describing removed historical batch files) does not note that migration number `0248` currently exists again as the unrelated `0248_posting_batches_source_unique_constraint_rename.sql` — a collision a canon consumer could easily mis-resolve.

Neither defect is a false claim about implementation behavior; both are reference-precision issues. Compliance records them as input to DI-DOC-R1's queue-gating requirement rather than issuing a separate obligation.

## P11-002 machine-readable manifest — FAIL in one material respect

**The mechanical dedup passes:** col6 deduplicated, implementation and evidence cells verbatim-synchronized, substantive inventory-hash/regeneration facts in the artifact independently corroborated by Dana's controlled regeneration experiment (LF-canonical regeneration reproduces the committed manifest byte-exactly; CRLF-copy regeneration diverges only in the embedded inventory-hash field).

**The central mechanical claim is false.** The artifact asserts matrix/CSV cell equality for the repaired row. Independently verified at the integration head:

- implementation cells: verbatim-synchronized;
- evidence cells: verbatim-synchronized;
- **status cells: divergent.** Matrix (258 chars): "Manifest generation implemented and committed manifest content verified current; content/effective-date/execution approvals remain pending, no execution approval is inferred, and automated regeneration/freshness verification remains part of Phase 12 evidence." CSV (155 chars): "Manifest generation implemented; committed manifest content verified current against inputs; approvals remain pending and no execution approval is inferred." The CSV omits the exact no-inference phrasing and drops the automated freshness-verification trailing clause entirely.

This is not a near-miss: the repair's own declared success criterion — verbatim cell equality — is unmet in the very row it repairs, and the divergence drops a substantive disclosure (the freshness-verification boundary) from the CSV that the matrix carries. A canon consumer reading only the CSV would not learn that automated regeneration/freshness verification remains open.

**Secondary observations (disclosed, folded into the obligation):** col6 includes "manual regeneration comparison (no committed regeneration/freshness check)" — an uncommitted manual procedure, not a test or validation artifact, sitting in a column canonically reserved for committed test inventory; and the test-evidence phrasing "approval posture" compresses what the test actually asserts.

## Corrective obligation MM-DOC-R1 (documentation lane; no implementation change authorized)

1. Synchronize the P11-002 status cells verbatim — either bring the CSV status to the matrix text exactly or reconcile both to a single canonical text, preserving the no-inference phrasing and the automated freshness-verification disclosure.
2. Correct the artifact by additive erratum acknowledging the synchronization claim was false at publication.
3. Disposition the uncommitted manual-procedure entry in col6: either remove it from the committed-test column or expressly re-scope the column's semantics matrix-wide; do not leave uncommitted procedures presented as test inventory.
4. Re-verify verbatim equality mechanically (exact string comparison, all cells) before claiming synchronization in any future queue repair — this is the second time a repair's central mechanical claim has been false at publication, after the inventory-count failures of AE-DOC-R1.
5. The correction must not authorize or imply any implementation change.

## Queue-reliability record

Re-verification queue output to date: P11-001 — FAIL enrichment (DI-DOC-R1); P11-021 — PASS with precision limitations; P11-002 — FAIL synchronization claim (MM-DOC-R1). Two of three defective. DI-DOC-R1 item 5's queue-gating requirement stands: the remaining 23 duplicated rows must not be treated as canon-truth as produced, and the two repaired rows under corrective obligation must not be relied upon until their obligations close. Dana's independent verifications of both repairs are concordant with every finding in this review — the fourth and fifth consecutive convergent independent verifications.

## Validation evidence

- Compact canon probe (`lane-evidence/compliance/probe-dedup-queue-batch1-review.py`): **20/20 PASS**, exit `0` — verbatim cell comparisons, exact queue enumeration, migration-range/collision verification, artifact-claim falsity positively confirmed.
- Structural validator (`lane-evidence/compliance/validate-dedup-queue-batch1-review.py`): exit `0`, `errors=0`.
- Static validation at reviewed-head working tree: vitest 31/31, validate:legal 49 documents/185 decision rows, migration-list conformant 244 migrations, phase12 validator 175 requirements.

## Lane-conduct attestation

This review is additive evidence only. No implementation, migration, schema, product code, test, legal source, generated legal document, or database state was authorized, directed, or performed. MM-DOC-R1 is a documentation-truth obligation only.
