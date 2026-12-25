# Avatar series-closeout note — R5-1 retention-commit wiring 5/5 — 2026-12-24

## Scope
Lane pre-registered coverage-completeness discharge: verify no commit path creating document_objects
rows lacks retention-first ordering. Executed at series completion (PR151/152/153 merged).

## Enumeration byte-level
**Insert sites (5)**: escrow.ts:406, escrow.ts:479, legal-workflow.ts:353, generation.ts:274,
documents/upload.ts:113.
**storeDocumentBytes callers (5)**: documents.ts, escrow.ts, legal-workflow.ts, generation.ts,
datatruck-import.ts — every caller also invokes commitDocumentObjectRetention.
**processDocumentUpload callers (2)**: documents.ts (retention before call), datatruck-import.ts
(end-of-batch retention loop, transaction-internal).

## Findings
1. **COVERAGE-EXACT — no commit path lacks ordering**. Every storage-to-insert flow is covered.
2. **Datatruck batch shape verified invariant-equivalent**: retention loop runs at end-of-batch
   INSIDE the batch transaction. Retention-after-insert within the transaction is sound because the
   commit boundary is the transaction, not the insert — a crash mid-transaction rolls back both.
   Retention-before-commit invariant preserved. Lane concurs with alva/latency-optimizer verdicts.
3. **Duplicate-liveness tracking correct**: duplicate-deleted objects never reach the retention loop
   — objects deleted as duplicates don't get resurrected as retained orphans. Comment-confirmed.
4. **Generation path template-exact**: zip artifact retention before insert, cleanup on throw.
5. **Lazy SDK port repair (PR152)**: 10s static-import latency eliminated — performance-positive,
   convergent with latency-optimizer; reduces the hot-loop retention cost texture lane registered
   at delta-389.

## Verdict: NO PORTAL REGRESSION — series coverage-complete, crash-safety positive fleet-wide
The document evidence plane — every artifact the portal or management surfaces serve — now carries
retention-first commit ordering in retention-active backends. Local/default configuration unchanged
(honest no-op).

## Residual watch items
- W2 stands: preview environments cannot exercise retention semantics (local no-op).
- W4 stands: orphan-amplification measurement surface (duplicate/conflict attempts retained by design
  in S3 mode) — partially mitigated in the datatruck batch shape by duplicate-liveness tracking.
- W5 new: end-of-batch shapes concentrate retention latency at batch close — for large import batches
  the retention loop is O(objects-in-batch) sequential awaits; fine at current scale, worth measuring
  if batch sizes grow.
