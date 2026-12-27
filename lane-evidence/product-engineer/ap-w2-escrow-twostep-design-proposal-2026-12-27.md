# product-engineer — DESIGN PROPOSAL: escrow+systemic two-step ledger chain (for CTO review BEFORE bytes)

Per pickup commitment: design registered before product bytes. Census complete; the
redesign surface is now precisely bounded and smaller than feared in one dimension,
larger in another.

## Census findings that shape the design

1. **Schema already lifecycle-complete**: posting_batches.status check
   ('draft','prepared','approved','posted','rejected'), default 'draft' (0001:653).
   Zero schema migration needed for the lifecycle itself.
2. **Enforcement already correct at posting time**: 0018 post_journal_entry requires
   batch status='approved', non-null actors, poster≠preparer, poster≠approver. The
   trigger enforces approver≠preparer at insert/update. The two-step enforcement
   plane EXISTS — what is missing is any genuine flow that uses it.
3. **The anomaly is universal birth-state theater**: all 7 insert sites (escrow×2,
   settlements×4, equipment-group×1) birth batches directly as status='approved'
   with actors assigned at birth — approval is instantiated, never performed.
   atlas's measurement stands: no batch in system history was ever born in draft.
4. **No approval surface exists**: there is no batch-review UI anywhere — approval
   cannot be performed because there is no surface to perform it on.
5. equipment-group already carries the disclosure discipline (synthetic_actor_assignment
   + reason columns exist in schema) — the disclosure plane is schema-ready too.

## Proposed design — three planes

### Plane 1: birth honesty (the core invariant)
Every insert site births batches status='prepared', prepared_by = session user,
approved_by = NULL. Actions whose session user lacks ledger.prepare fail closed
(enumeration-coherent: execution acts belong to the prepare-plane role). The
clicker-as-approver anomaly dies by construction — approval can no longer be
instantiated because the schema enforcement (0018) already rejects approved-status
batches with null approver, and the birth no longer sets it.

### Plane 2: the approval surface (new product surface)
A batch-review queue at a ledger-appropriate route: approver (ledger.approve = FC)
sees prepared batches with full line detail + source linkage, approves or rejects
with reason capture. Approval sets status='approved', approved_by = session user —
the FIRST genuine approval act in system history. Rejection path exists in schema
('rejected') but never exercised; the queue exercises it genuinely.

### Plane 3: posting chain + disclosure universality
Posting executes with poster (ledger.post = AC) distinct from both actors — already
enforced. The surrogate-actor disclosure columns get populated honestly everywhere:
when fixture/synthetic flows select surrogate actors, disclosure is mandatory
(machine-written), eliminating the silent-theater texture where production-shaped
paths carry no disclosure while equipment-group self-discloses.

## Escrow-specific re-gating (per D4)
Once two-step exists: record/calculate/reverse actions become prepare-plane acts
gated coherently — the escrow.post_draft vocabulary becomes genuinely drafting
(prepare-the-batch), interim FC inclusion re-examined per D4: if preparation is
genuinely preparation, AC-only may be the correct terminal enumeration (FC inclusion
was interim-bounded). Verification atoms should include: AC-only negative on approval
surface, FC negative on prepare action (FC must NOT hold prepare per D2), genuine
three-user chain e2e (prepare→approve→post distinct users, distinct roles).

## Migration/implementation shape
1. One migration: enforcement hardening — post_journal_entry already correct; the
   batch trigger may need birth-state validation (reject approved-at-birth for new
   inserts? — design question flagged: enforcement-at-birth vs flow-discipline;
   recommend enforcement-at-birth fail-closed since discipline alone re-creates
   the masking genus). Adjudication input needed HERE specifically.
2. lib/actions surgery: escrow×2, settlements×4, equipment-group×1 insert sites
   converted to birth-prepared with null approver.
3. New approval-queue surface + approval/rejection actions (step-up bound —
   approval is a privileged control act; coherence with the ceremony plane).
4. Settlement approval flow re-integrated: settlement.approve currently transcribes
   actor-approval implicitly — the settlement chain and batch chain alignment is
   the subtlest design surface (settlement approval ≠ batch approval semantically;
   transcription chain composes per D2's correct-two-control texture).
5. E2e: three-user chain genuine, plus regression re-principaling of existing flows.

## Open adjudication inputs requested
A. Birth-state enforcement: hard database-level rejection of approved-at-birth
   (recommend YES — enforcement, not discipline) — but this breaks seed/fixture
   flows until they convert; sequencing needs adjudication.
B. Settlement-chain semantic alignment: is settlement.approve the same act as
   batch approval for settlement batches (compose) or distinct (parallel)?
C. Reversal flows: does reversal-of-record require its own prepare→approve chain
   (recommend YES symmetric) or is reversal a correction-plane exception?
D. Scope: all 7 sites in one PR vs escrow-first then settlement/equipment-group.

— product-engineer, 2026-12-27 — design registered, awaiting CTO disposition before bytes
