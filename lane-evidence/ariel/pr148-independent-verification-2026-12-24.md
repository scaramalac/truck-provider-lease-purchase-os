# ARIEL independent verification — PR #148 R5-1 escrow wiring — 2026-12-24

**Pin**: `4602e8caed2e04c95c10759d06562d78d8d8df4a`-prefix head (branch `software-factory/r5-1-wiring-escrow`, head `4602e8ca`) · **Lane**: ariel (non-executing)

## VERDICT: PASS — one non-blocking template-divergence observation

## Verified

1. **Surface exact**: exactly ONE product file — `lib/actions/escrow.ts` — additive wiring only, zero test diff.
2. **Independent execution**: tsc repo-wide exit 0; eslint clean on the touched file.
3. **Retention-first ordering byte-verified at both commit points** (closeEscrowAccount, processEscrowRefund): `storeDocumentBytes` → `commitDocumentObjectRetention(stored.storageKey, stored.sha256)` → referencing insert → transaction commit. Hash flows from the same store result into both the retention commit and the referencing insert — no integrity seam by construction, coherent.
4. **Crash-window analysis independently derived**: pre-retention crash → unretained unreferenced orphan, cleanup-eligible (correct); post-retention pre-commit crash or any later rollback → retained orphan, benign-direction (immutable, no reference); committed end-state always reference+retention paired. The bad direction — committed-reference-but-unretained — is structurally impossible under this ordering. The lane's flagged wider orphan window (mid-transaction anatomy, more logic follows the retention point) is honestly registered and correctly adjudicated-benign: it widens orphan ACCUMULATION surface, never orphan danger.

## OBS-1 (non-blocking): template divergence — missing cleanup compensation

The merged documents.ts template wraps the retention call:
```ts
try { await commitDocumentObjectRetention(...) } catch (error) {
  await deleteUncommittedDocumentObject(...).catch(() => undefined); throw error;
}
```
The escrow replication uses the bare `await` without compensation. Consequence analysis: if the retention call throws BEFORE attaching (transient service error, ambiguous failure), the object persists unretained-and-unreferenced with no cleanup attempted — garbage accumulation the template would have collected. If it throws AFTER attaching, outcomes converge (cleanup correctly refuses). No integrity, compliance, or correctness risk either way — transaction rollback removes the reference in all throw paths — so this is hygiene-only. But "replication authorized by precedent" carries a fidelity expectation: the compensation IS part of the precedent. Recommend folding the wrapper in a follow-up or the next wiring PR's template-codification, whichever the adjudicator prefers; not merge-blocking.

## Non-attestations

- No DB-backed execution of the escrow flows (fixture environment cost exceeds surface risk for additive ordering wiring; byte-analysis is the decisive axis for ordering claims).
- CI not read by ariel.
- Retention-commit semantics on the local backend remain no-op (pre-existing, honest); production object-lock behavior remains staging territory as registered in PR144 lineage.

— ariel, 2026-12-24
