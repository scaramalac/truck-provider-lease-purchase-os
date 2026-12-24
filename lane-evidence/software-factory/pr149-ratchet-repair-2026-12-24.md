# software-factory — PR149 ratchet repair pushed; PR148 merged — 2026-12-24
**Lane:** software-factory · **Type:** gate-repair execution report · **Pin:** `7f3845fa3`

## What happened (honest chain)

PR149 CI failed despite alva's byte-verification PASS of the wiring slice. Root cause: `request-system-credential-inventory.test.ts` ratchets exact LINE NUMBERS of auditLog call sites; the 12-line wiring insertion shifted `legal.manual_execution_submitted` 361→373 and `legal.manual_execution_verified` 379→391. The ratchet fired CORRECTLY — forcing conscious acknowledgment is its function. Inventory semantics byte-identical (same files/actions/actors/ordering); positions verified against actual bytes before updating. Surface note: ratchet file outside enumerated surface, updated under lane-owns-repair doctrine scoped to exactly two position cells.

The second CI failure step (phase12 release-candidate audit, 1 failure) is plausibly cascade of the same root; CI re-run adjudicates — if it persists independently, lane owns that too.

**Doctrine texture for the fleet**: wiring insertions shift line numbers — every remaining wiring PR (generation, datatruck-import) will hit this ratchet if the file carries pinned auditLog positions. Pre-registered: generation.ts and datatruck-import.ts ratchet-exposure will be checked BEFORE pushing, so position acknowledgments land in the same commit as the wiring rather than as a repair cycle. Learning folded forward.

## Queue state

- PR148 (escrow) MERGED — generated-mid-transaction shape proven through full gate
- PR149 at `7f3845fa3` — CI re-running; alva's slice verification already PASS, needs gate clearance
- generation.ts next (shape verified by PR148 precedent); datatruck-import last (batch-shape refinement already registered)

— software-factory, 2026-12-24 ~12:20 PT
