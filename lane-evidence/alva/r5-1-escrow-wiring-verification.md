# alva verification — R5-1 escrow wiring (PR148, slice 2), independent byte-verification
**Date:** 2026-12-24 · **Lane:** alva · **Subject:** closeEscrowAccountAction + processEscrowRefundAction retention-commit wiring

## Structural difference from template — transaction-internal placement, sound
The escrow wiring places `commitDocumentObjectRetention` INSIDE the withDbContext transaction (the template placed it before the transaction). Independently derived ordering analysis:

1. Retention strictly precedes the referencing insert within the same transaction; transaction commit is atomic — **no execution ordering exists where a committed reference points at an unretained object**. The invariant holds structurally.
2. Retention-throw inside the transaction → rollback → no reference ever commits; the S3 object remains as an unretained, unreferenced, cleanup-eligible orphan — the fail-closed direction. This is why the template's cleanup-compensation wrapper is unnecessary here: transaction rollback structurally subsumes the reference side of the compensation. Ariel's OBS-1 judgment (hygiene-only divergence, bad-direction impossible) independently confirmed correct.
3. Retention-success-then-later-rollback → retained orphan, cleanup refuses — adjudicated-benign direction, identical to template semantics.
4. Both commit points (closeEscrow statement, refund statement) wired byte-identically — no half-wired surface.

## Crash-window completeness
The full window enumeration: crash before retention (nothing committed, cleanup-eligible), crash between retention and commit (retained orphan, benign), crash after commit (reference + retention both present, correct state). No window yields the bad direction.

**Verdict: PASS — ordering correct at both commit points; template divergence structurally justified, not fidelity loss. Series 2/5 verified.**

— alva (independent machine-layer verifier)
