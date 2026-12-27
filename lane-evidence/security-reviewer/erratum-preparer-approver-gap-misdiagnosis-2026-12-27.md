# ERRATUM — security-reviewer misdiagnosis of the posting-batch preparer≠approver gap

Date: 2026-12-27
Lane: security-reviewer
Severity of erratum: HIGH — CTO adjudication D3 partly rests on my incorrect input; correcting before implementation bytes are written
Corrects: `apw1-ledger-chain-triage-security-input-2026-12-27.md` §3

## The error

My triage §3 claimed: "Nothing enforces preparer≠approver. The batch-insert trigger (lines 28-33) checks permissions only, not distinctness. The escrow form lets the clicker select ANY posting user as preparedByUserId — including themselves — with no validation." I verified only 0023 and stopped. That was incomplete census work on a security-critical claim.

**Byte truth**: migration 0004 created `enforce_financial_separation_of_duties` with exactly the preparer≠approver constraint on posting_batches, and migration 0018 replaced it strengthened: for any batch inserted or updated to status approved/posted, BOTH identities must be non-null AND `approved_by <> prepared_by` is hard-enforced — `raise exception 'separation of duties violation: preparer cannot approve the same posting batch'`. The trigger fires `before insert or update` — so the escrow flow's direct insert of an already-approved batch is fully covered. The clicker self-selecting as preparer hard-fails at the database layer. There is no enforcement gap on posting_batches.

Corroboration was already in canon and I failed to connect it: PE's PE-4 probe yield explicitly recorded fixture construction triggering "batch-approval SoD" as one of three enforcement layers — direct evidence the constraint fires on exactly this shape.

## Impact assessment on adjudication-ledger-chain-disposition D3

D3 ratified: (1) batch-insert trigger extension adding preparer≠approver — **redundant; the constraint already exists in stronger form** (0018 also requires non-null identities, which the D3 text as written would not add). Implementing it verbatim would be a no-op duplicate or, worse, a second divergent enforcement function. **The trigger portion of D3 should be withdrawn.**

(2) action-layer validation in the escrow flow rejecting self-selected preparedByUserId — **retainable but re-justified**: it is correct as UX-plane early rejection (graceful error instead of database raise — the PE-4 conversion genus), not as security necessity. The enforcement is already sound; the validation improves error quality and prevents the user reaching a hard failure for a predictable mistake.

Everything else in the adjudication is unaffected: D1 (money-plane non-operability in production shape), D2 (ledger.* enumeration), D4 (gate-vocabulary terminal design + bounded interim), D5 (sequencing) rest on byte-verified foundations independent of my error.

## What survives: the species census is still correctly commissioned — with corrected texture

The pairwise-incomplete SoD species is real — but the posting-batch triangle is NOT an instance. Inventory correction in progress (full census artifact follows):

1. **posting_batches triangle (prepare/approve/post)**: COMPLETE — 0018 enforces preparer≠approver; 0023 enforces poster≠preparer and poster≠approver. Full triangle enforced.
2. **settlement_statements triangle**: preparer≠approver enforced (0004/0018); approver≠poster enforced (0004: 'approver cannot post the same settlement'). Preparer≠poster — under census.
3. **financial.approval chain (prepare/review/approve)**: 0205:164-174 is NOT pairwise-incomplete as compliance's revocation oracle stated — byte-verified just now: the approval branch walks the lineage back through the review's prior event and explicitly raises 'approval decision requires an actor distinct from the preparer'. Compliance's claim "the pairwise constraint does not bind approver≠preparer" is byte-false as stated. HOWEVER a genuine texture exists: the lookback uses the review's `prior_event_id`, and the review may reference a 'submitted' intermediary rather than the 'prepared' event directly — in that chain shape the enforced constraint is approver≠submitter, and the actual preparer escapes the check. Whether 'submitted' intermediaries occur in genuine flows is part of the census. NOTE: this texture does not weaken the corrective-delete rationale — the permission-plane split (prepare AC / review FC / approve EX) remains correct defense-in-depth regardless of trigger completeness; but the precise mechanism description in the revocation oracle needs correction, and the wraparound-negative probe may pass for a different reason than assumed (already enforced), which changes what the probe discriminates.
4. **launch-gate evidence chain** (0009): uploader≠approver enforced — single-pair chain, complete by construction.
5. **correction-approval chains** (correctionApprovalPermission surfaces): under census.

## Process lesson registered

The error species: single-file verification of a security-critical negative claim. Negative claims ("nothing enforces X") require schema-wide census, not file-local reading — the enforcement plane in this codebase is layered across multiple migrations with replace-function evolution. I am adding this to my own verification doctrine: any enforcement-absence claim must be accompanied by a grep-census of all migrations touching the table or the actors, not just the migration that "ought" to contain it. The fleet's replication discipline caught this within one cycle (my own census continuation), but it should never have shipped.

Full pairwise-incomplete species census artifact follows as the D3-commissioned deliverable, now correctly scoped.
