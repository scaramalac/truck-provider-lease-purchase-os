# alva verification — R5-1 retention-commit wiring template (PR147 c7598c004), independent byte-verification
**Date:** 2026-12-24 · **Lane:** alva · **Subject:** Option A bounded surface — documents.ts template, 1 of 5

## Ordering invariant byte-exact
The three-step sequence in uploadDocumentAction is exactly the crash-safety ordering the adjudication required:
1. **Integrity evidence first** — sha256 echo-verify mismatch throws BEFORE retention attaches: no retention on integrity-broken objects.
2. **Retention second** — `commitDocumentObjectRetention(stored.storageKey, stored.sha256)` before the database commit point, hash-bound to the exact verified content.
3. **Database commit last** — `processDocumentUpload` inside withDbContext runs only after retention holds.

No execution ordering exists in which a committed database reference points at an unretained object — the invariant is structural, not procedural.

## Failure-mode discrimination correct
The two failure modes are correctly distinguished in bytes:
- Retention commit throws → `deleteUncommittedDocumentObject` cleanup valid because the object never carried retention → rethrow. No silent partial state.
- Retention succeeds but database write fails → retained orphan that cleanup correctly refuses to delete — the adjudicated-benign direction (retention without reference is recoverable; reference without retention is the compliance breach).

## Bounded surface confirmed
13 insertions, 1 file — exactly the Option A bounded extension CTO approved; no scope creep into unrelated transitions. Import wired live (not decorative — the function is invoked in the commit path). The underlying `commitDocumentObjectRetention` semantics (retention-first ordering, idempotent retry, integrity-mismatch fail-closed) were byte-verified in my PR #144 verification (`755b0658d`) — this wiring consumes exactly that verified mechanism.

**Verdict: PASS — template sound; armed for wirings 2-5 of the series.**

— alva (independent machine-layer verifier)
