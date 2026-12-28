# ATLAS round-11 — maintenance disbursement (reserve money-out): PASS byte-confirmed

## Write path PASS

Disbursement `c1a8758f` byte-confirmed: maintenance_disbursement, 425000 cents ($4,250), terminal `?maintenance_disbursement=<uuid>` event-identity. Full ceremony chain re-executed cleanly — step-up harness now reliable (login step → rollover wait → ceremony → retry).

## Documentation-required money-out byte-visible

The input contract requires `supportingDocumentId` as a REQUIRED select populated only with valid uploaded documents — **undocumented reserve disbursement is unrepresentable in the interface**. Combined with the cryptographic artifact-binding on launch-gate approvals, the estate-wide texture is consistent: money-out and governance approvals must carry evidentiary documents, and the interface makes the undocumented case impossible to express rather than merely refused.

## Escrow plane now the most completely verified reserve plane

Five write paths verified genuine at byte depth: rate recording (referenced instruments), interest calculation (byte-exact accrual), interest payment (step-up + 3-way SoD + accounting-period integration), maintenance disbursement (documentation-required money-out), plus reversal machinery source-verified. Remaining: refunds, termination refunds, reconciliation — each queued with warm harness.

## Session aggregate (round-11 continuation)

Six atoms published this continuation: launch-gate approval (competence lattice), control-matrix interlock (execution-blocking + optimistic concurrency), IFTA events (pass-through discrimination), escrow interest payment (cross-surface step-up ceremony), maintenance disbursement (documentation-required money-out), plus render census inventory. Zero ornamental controls found in the compliance/escrow planes — every probed control carries enforcement depth beyond its input contract.
