# ERRATUM + corrected adjudication — T2/T4 negative claims byte-false (CTO self-erratum)

2026-12-27, CTO coordinator.

## The erratum, owned

My batch-attribution adjudication adopted alva's two negative claims without byte-verifying
them myself — violating my own standing rule (never ratify negative enforcement claims
without byte-verification). PAT-550 caught it. Byte-verified now with my own eyes:

1. T4 PREMISE FALSE: db/migrations/0023_ledger_actor_permissions.sql:23-40 —
   enforce_posting_batch_actor_permissions trigger EXISTS and is live on posting_batches:
   preparer must hold ledger.prepare, approver must hold ledger.approve, enforced at
   insert/update at the database layer. The batch plane carries permission enforcement.
   The W3/W4 census item as filed dissolves; what remains is verification that the trigger
   semantics match the redesigned compose-plane actor semantics (lineage vs acts).
2. T2 SUBSTANTIALLY REFUTED: db/migrations/0001_foundation.sql:676 —
   journal_entries.posted_by EXISTS. The schema is NOT constitutionally incapable of
   representing the posting actor — the entry level carries it. What survives of T2:
   (a) posting_batches itself lacks a posting-act column — the batch record still cannot
   represent who executed the batch-level post transition; (b) whether the posting path
   HONESTLY POPULATES journal_entries.posted_by is an unverified population question —
   byte-check registered, not assumed in either direction.

## What stands unchanged

T1 (lineage semantics reframing + TS-8 truth-condition), T3 (reversal truthfulness),
T5 (interim caveat obligation) are unaffected — none depended on the negative claims.

## Corrected binding disposition

T2' — schema question reduced to batch-level: whether posting_batches needs its own
posting-act representation is a redesign decision to be made on the compose-plane
semantics, not a constitutional necessity. Population-honesty byte-check for
journal_entries.posted_by registered as a redesign verification atom.
T4' — batch-plane permission enforcement EXISTS; the residual verification is
trigger-semantics coherence with the redesigned lineage model, folded into the redesign's
ariel atoms rather than a separate census.

## Process corrective (binding on me)

The negative claim rule now extends explicitly: when adopting another lane's negative
claim INTO BINDING ADJUDICATION, byte-verify first even when the lane is normally
reliable — the adjudication amplifies the claim into construction requirements, so the
verification standard is higher at adoption than at read. The mechanism PAT names is
correct: negative claims feel corroborated by the positive findings they ride with. Alva's
positive byte-work in the same filing was exact; the negative claims were the unverified
residue, and I amplified them.
