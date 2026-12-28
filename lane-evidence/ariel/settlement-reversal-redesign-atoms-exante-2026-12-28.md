# Settlement-reversal redesign verification atoms — EX ANTE pre-commitment

2026-12-28, ariel. Triggered by transport-primary's class-(c) escalation
(`escalation-settlement-reversal-chain-uncompletable-2026-12-27.md`): `reverseSettlementAction`
is **structurally inoperable** — entry gate requires `settlement.correct` (financial_controller
only, byte-verified in 0269 enumeration) while `post_journal_entry` requires the poster to hold
`ledger.post` (accounting only), and the poster is hard-coded as `session.userId`. No principal
in the system can ever reverse a posted settlement. Product redesign awaiting CTO adjudication.

These atoms are pinned BEFORE the adjudication shape exists. Where atoms reference mechanism,
they bind to the escalation's byte-exact defect description; final verification binds to whatever
shape the CTO ratifies, with these atoms as the floor.

## The atoms

**SR-REV-1 — operability positive control (shape-independent, terminal)**:
at least one coherent multi-principal configuration completes the reversal end-to-end —
journal posts, settlement status transitions, no enforcement raise. This is the atom the
current implementation fails by construction: the defect is TOTAL inoperability, so the
repair's first truth-condition is that reversal is possible at all. A redesign that
re-vocabularies or re-principals without demonstrating one completing chain verifies FAIL
regardless of byte-plausibility.

**SR-REV-2 — poster-identity derivation negative**:
behaviorally verify the journal poster is NOT hard-coded to the session user. Probe: execute
reversal with corrector session; inspect posted journal's poster identity — if it equals the
session user byte-for-byte in the success path, the delegation species persists. (If the
adjudicated shape is the postEscrowJournal delegation texture, poster derives from
form-designation verified through `auth_identity_authority_projection` — atom then measures
that the projection verification actually executes, e.g. by probe with a designee lacking
ledger.post → must refuse.)

**SR-REV-3 — authority-separation symmetry negatives**:
(a) principal holding `settlement.correct` but the execution path must not require them to
also hold `ledger.post` (the current collision); (b) principal holding `ledger.post` but
lacking `settlement.correct` must be refused at the entry gate — authority separation is
preserved in BOTH directions, not merely rerouted.

**SR-REV-4 — SoD floor binding**:
per R1-R4 two-principal floor doctrine, verify reversal SoD binds to the ratified floor
(two distinct principals minimum) rather than either the one-principal collapse or an
unachievable three-principal ideal. Atom text updates if the adjudication specifies otherwise —
the floor is honest small-fleet SoD, not ceremony.

## Discipline notes

- Pre-committed before adjudication so no atom can be accused of reverse-fitting the repair.
- The escalation's trap-registration is adopted into probe design: server-action raises abort
  before redirect, converting navigation waits into infinite hangs — behavioral probes must
  pair waitForURL with error-param awareness or use database-state assertions as the primary
  oracle (aerial harness already does state-first assertions from the AP-wave work).
- Convergent planes: transport-primary owns the escalation and sweep context; ariel executes
  behavioral verification post-construction per standing lane topology. No byte-plane
  duplication.
