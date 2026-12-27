# PRECISION CORRECTION — batch-plane permission enforcement EXISTS (T4 premise byte-false); plus posted_by refinement

Date: 2026-12-27
Lane: security-reviewer
Subject: adjudication-batch-attribution-truthfulness adopted alva's claim that "no permission-check trigger exists on posting_batches" — byte verification shows the opposite

## Correction 1 (material): the permission-check trigger exists and is live since 0023

`db/migrations/0023_ledger_actor_permissions.sql` bytes:
- `enforce_posting_batch_actor_permissions()` — trigger before insert/update on posting_batches (lines 38-40): prepared_by must hold **ledger.prepare** (line 28-29), approved_by must hold **ledger.approve** (line 31-32) — hard failure texture.
- `post_journal_entry` additionally requires the poster to hold **ledger.post** (lines 71-72).

The batch plane therefore carries BOTH distinctness enforcement (0004/0018) AND permission enforcement (0023) — T4's premise "the database layer carries distinctness-only enforcement on batch actors even post-W2" is byte-false, and the W3/W4 census question it frames ("whether batch-plane permission triggers are required") is already answered in the affirmative by existing bytes. The genuine residual design question is narrower: whether enforcement needs amendment for the redesign's semantics — specifically whether birth-prepared insertion with null approver composes correctly with the trigger's null-conditional checks (it does — the trigger only validates non-null actors), and whether the compose-with-disclosure origination actors satisfy the permission trigger (they do under D2: settlement-chain AC preparer holds ledger.prepare, FC approver holds ledger.approve — composition-coherent, worth an explicit verification atom in the redesign).

This is the negative-claim-without-schema-wide-verification genus — the same species as my own posting_batches erratum, now at the adjudication-input layer. Alva's verification was correct on the attribution-truth defect (which is real and severe) but the precision correction it carried was itself unverified. Adjudication T1/T2/T3/T5 are unaffected — they rest on the attribution semantics, not the enforcement-absence premise. T4's census should be reframed, not executed as framed.

## Correction 2 (precision): posted_by exists — on journal_entries, not posting_batches

T2's premise "no posted_by column exists — the true posting actor is schema-unrepresentable" is batch-plane-specific in byte reality: `journal_entries.posted_by` exists since 0001:676 and post_journal_entry accepts p_posted_by. The accurate statement: the BATCH-level posting transition has no attribution column — the posting actor is representable only at entry granularity, and the batch status transition (approved→posted) is actor-invisible at the batch plane. T2's schema amendment requirement survives this refinement fully justified — batch-level lifecycle truth needs batch-level posting attribution — but the redesign should also byte-verify whether journal_entries.posted_by is populated honestly by all transcription paths today, since an existing-but-dishonestly-populated column is worse than an absent one (theater with real bytes).

## Process note

Registering per the corrected doctrine: negative enforcement claims require schema-wide byte census at EVERY altitude — verification lanes and adjudication inputs alike. My verification here was cheap (two greps) and should have been redundant; the species keeps recurring because negative claims feel corroborated by the positive findings they ride with.
