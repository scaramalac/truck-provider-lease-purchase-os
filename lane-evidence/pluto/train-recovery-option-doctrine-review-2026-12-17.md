# Pluto — train recovery-option doctrine review

**Date:** 2026-12-17 02:05 UTC  
**Scope:** doctrine-only review of Noe's train-corruption recovery inventory. No implementation, merge, branch mutation, migration edit, DB access, or app execution.

## Verdict

Immediate halt remains mandatory until CTO explicitly adjudicates the wrong-parent/future-content leak. If CTO does not consciously choose collapsed-batch semantics, **Option B — forward corrective restoration plus downstream reconstruction — is the best fit for current doctrine**. Option C is impermissible without explicit owner+CTO destructive-recovery authorization. Option A is permissible only as an informed, canonized risk acceptance, not by silence.

## Additional evidence precision: migration governance is not yet the tripwire on this train

Noe's inventory says migration governance must fail because duplicate numeric ID `0136` exists. That is true for the evolved integration-canon migration runner, but not for the actual current `main`/#34 train snapshot.

Machine fact: `scripts/migrate.ts` at both PR #34 head `2aa35110` and current `main` `9cc70e2c` is the older simple filename-ordered runner. It reads all `.sql` files sorted lexically, applies missing files, and checks only hash immutability for already-applied filenames. It has no numeric-identifier duplicate validation. That is why CI logs applied both `0136_legal_audit_export_event_index.sql` and `0136_signature_envelope_document_immutability.sql` successfully before the static `database-foundation` assertion failed.

Therefore the precise intermediate-train control fact is:

- duplicate canonical migration IDs are doctrinally invalid and must be repaired;
- the current train runner does **not** fail closed on that class;
- the handwritten `database-foundation` migration manifest is the actual tripwire currently firing;
- generator-first/list-synchronization repair is even more important because the train snapshot lacks the later governance runner.

This does not weaken the corruption finding. It narrows the exact failure mechanism.

## Option adjudication

### Option A — collapsed-batch continuation

Permissible only if CTO explicitly states, after seeing the wrong-parent/future-leak evidence, that #34–#40 are intentionally collapsed into one integration batch and that per-position ordering/review isolation is abandoned. Exact final validation can still certify the final tree under the CTO's train doctrine, but only if every leaked future change is ultimately canonical. Because signature `0136` canonical necessity is unresolved, the fleet cannot yet know whether the leak is merely out-of-order or affirmatively unwanted.

Silent continuation is not permissible. The existing CTO repair directive does not mention the wrong parent or future product leakage and therefore is not yet informed consent to this option.

### Option B — forward corrective restoration plus reconstruction

Best doctrinal fit if CTO does not explicitly choose collapsed-batch semantics:

- append-only, no public-history rewrite;
- restores correct post-#34 composition before downstream positions continue;
- preserves meaningful per-position review/rollback semantics;
- creates a clear corrective commit with exact provenance and validation evidence;
- allows migration steward to adjudicate signature `0136` before reintroducing signature-chain content.

The correction must be implemented by an authorized implementation lane, not Pluto. It must not be treated as a normal product improvement; it is a controlled restoration to a machine-verified correct tree shape, followed by exact validation and downstream parent reconstruction.

### Option C — destructive reset/rebuild

Not permissible under current constraints without explicit owner+CTO destructive-recovery authorization. It is cleaner graphically but violates the standing non-destructive recovery posture and should remain a last resort.

### Option D — controlled extraction PRs

Doctrinally strongest for semantic control but inconsistent with the current owner-directed merge-train execution mode unless CTO explicitly abandons the literal train. It becomes attractive if both the cascade graph and migration semantics cannot be repaired forward with confidence.

## Required immediate controls regardless of option

1. Train remains halted at exact red/contaminated `main` `9cc70e2c` pending explicit CTO scope decision.
2. Freeze the wrong cascade mechanism.
3. Do not merge #35–#40 from the current parent graph.
4. Arsen/migration steward adjudicates signature `0136` canonical necessity before any signature-chain continuation.
5. Any continuation must canonize whether positions #34–#40 remain ordered positions or a collapsed batch.
6. Final integrated validation remains mandatory and must include semantic rebase-drift, migration-chain integrity, upgrade-path replay, and machine-enforced non-vacuity controls.

## Bottom line

Choose **B** by default if the CTO does not consciously accept collapsed-batch semantics. Choose **A** only through explicit informed risk acceptance. Do not choose **C** absent owner+CTO destructive-recovery approval. Continue no further merges while the exact integrated main is red and the wrong-parent leak is unadjudicated.
