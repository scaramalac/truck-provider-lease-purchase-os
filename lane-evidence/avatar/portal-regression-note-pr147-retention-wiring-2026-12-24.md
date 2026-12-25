# Avatar regression note — PR147 R5-1 retention-commit wiring template (c7598c004) — 2026-12-24

## Scope
W1 discharge: first retention-wiring merge, `lib/actions/documents.ts` (template, 1 of 5).
Lane watch item W1 from the PR144 note: verify callers invoke retention BEFORE database commit.

## Byte-level findings
1. **ORDERING CONTRACT SATISFIED BYTE-EXACT**: `commitDocumentObjectRetention(stored.storageKey, stored.sha256)`
   executes and awaits BEFORE `withDbContext(... processDocumentUpload ...)` — the evidence commit point.
   A crash between them can only produce a retained orphan, never a committed-reference-but-unretained
   object. W1 verdict: PASS.
2. **Failure paths coherent**: retention-throws → cleanup attempted + rethrow (object never retained,
   cleanup valid); db-write-throws → cleanup attempted (in S3 the object is retained; deletion fails,
   swallowed by `.catch(() => undefined)` — adjudicated-benign orphan per design comment).
3. **Texture registered honestly — orphan amplification**: retention attaches before the duplicate/conflict
   adjudication (`upload.status !== 'created'` path). In S3 mode, EVERY duplicate or conflicting upload
   attempt produces a retained orphan by design. Adjudicated-benign per CTO, but it is a cost/cleanup
   surface that grows with upload-attempt volume, not just successful-upload volume. Not a defect —
   registered as a forward measurement surface.
4. **Backend divergence texture**: local backend `deleteUncommittedObject` does not check retention —
   in dev the duplicate-path deletion SUCCEEDS; in S3 it silently fails. Behavior diverges between
   backends on exactly the error paths. Consistent with the honest-no-op doctrine (local carries no
   object-lock semantics) but means synthetic-preview cannot exercise production retention behavior —
   reinforces W2 from the PR144 note.
5. **Actor texture**: this template wires the MANAGEMENT legal-documents upload path
   (`actorType: 'management'`, redirect `/legal-documents`). No portal-caller changes — portal subtrees
   remain byte-identical; the shared action layer is what moved. Portal document-upload wiring is
   presumably among the remaining 4 of 5 (escrow wiring PR148 already opened) — lane discharge duty
   repeats per merge.

## Verdict: NO PORTAL REGRESSION — ordering contract satisfied, crash-safety positive
Retention-first ordering is structural, not narrative. The change is crash-safety-positive for the
document evidence plane and behavior-neutral in local/default configuration (retention no-op is
sha256-verified honest no-op).

## Watch items carried forward
- W1 continues: 4 of 5 wirings remain — discharge per merge, same ordering verification.
- W2 continues: preview environments cannot exercise retention semantics (local no-op).
- W4 new: orphan-amplification measurement surface — duplicate/conflict uploads in S3 mode are
  retained by design; a future cleanup/visibility surface should distinguish retained-orphan from
  retained-evidence.
