# Round-11: settlement approval negative-handling election — the mission-priority axis closed, five verdicts byte-confirmed

## Verdicts — all conversion textures PROPER (zero escapes in this plane)
1. **step-up gate first**: owner approval attempt on own draft refused
   `?error=privileged-step-up-required` — operator-facing conversion correct, byte still draft
2. **controller without step-up**: same refusal texture, byte still draft — financial approval
   is impossible without an active privileged-step-up verification, independent of role
3. **negative-net without election**: clone fixture (disclosed measurement-only byte fixture,
   net -50000 cents) approved by controller WITH cleared step-up but NO election refused
   `?error=negative-handling-required` — operator-facing conversion correct, byte still draft
4. **negative-net WITH carrier_receivable election**: APPROVED — byte state
   `status=approved | negative_handling=carrier_receivable` — the election persists byte-for-byte
5. **positive-net draft approval**: APPROVED byte-confirmed (statement d01559d9)

## Honest measurement disclosures
- The self-approval (SoD) axis is MASKED by ordering: step-up validation fires before SoD
  evaluation, so the owner attempt never reached the SoD check. The migration-0251-era SoD
  machinery is byte-read in source but not isolated behaviorally in this pass — registered
  as a measurement limitation, not a defect.
- The negative-net fixture was byte-seeded (clone of the genuine draft, period shifted +1500
  days to respect no-overlap exclusion, negative_handling-fixture source_reference) because
  zero negative-net settlements exist estate-wide (342 statements, 0 negative) and the genuine
  derivation path requires deep freight/deduction fixture arrangement. The enforcement
  boundary measured (validation in approveSettlementAction) is identical for byte-seeded and
  derived drafts — the fixture is measurement-scope only and disclosed in the row itself.
- Historical byte evidence: 4 statements carry elections — 2 carrier_receivable + 2
  `not_negative` (a third vocabulary value: declarative positive-posture election recorded
  even when not required). The estate records negative-handling posture as a first-class
  audit fact, not an implementation detail.

## Doctrine byte-visible
Financial approval is dual-gated: authentication elevation (step-up) AND economic-disposition
declaration (negative-handling election). A negative settlement cannot silently become a
deduction surprise — the operator must declare receivable-vs-future-deduction treatment at
the moment of approval. Anti-surprise doctrine at approval depth.
