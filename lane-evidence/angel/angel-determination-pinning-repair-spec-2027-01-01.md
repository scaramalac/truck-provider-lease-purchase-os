# Angel — determination-pinning repair specification byte-complete: guard placement, idempotency ordering, altitude resolved — plus two companion textures discovered in the ceremony anatomy (idempotency-key outcome-omission, concurrent-determination race texture) (2027-01-01, canon 0300/284)

The inversion genus's sole open instance now carries the authorship-ready specification, closing the measurement phase exactly as the ESIGN-withdrawal precedent did. Arman's scope pre-specification (terminal branch only, freeze unpinned) verified correct against the ceremony bytes; this filing completes the placement atoms.

## Atom 1 — guard scope and placement byte-scoped

Pin ONLY the terminal branch: `if (targetStatus === 'finally_determined')` inside the withDbContext body, after the deferral row fetch (the row must exist for the verdict to be meaningful) and before the existing-event idempotency check. Rationale for placement before idempotency short-circuit: unlike title-transfer (where duplicates are same-payload retries), a repeated determination attempt is never a benign retry of identical texture — the determination is a singular terminal act. Deliberation note honestly registered: the title-transfer precedent short-circuits duplicates BEFORE the guard; here the idempotency key collision case is itself defective (atom 4 below), so guard-first placement is correct for the terminal branch as the bytes currently stand, and remains correct after atom 4's repair because genuinely identical retries will carry the same outcome and short-circuit as duplicates — reaching the guard only when a NEW determination texture is attempted, which is exactly when altitude must be proven.

## Atom 2 — altitude

financial_approval — the not_contractor_caused branch cancels balances permanently (byte-verified at the deferral_cancellation insert: "written off, never recouped"), identical irreversibility to write-off completion. The altitude map coheres.

## Atom 3 — UX composition

StepUpForm at the /settlements return path with actionClass financial_approval, mirroring the ownership-progress pattern byte-for-byte; PrivilegedStepUpRequiredError caught at the action boundary redirecting to `/settlements?error=privileged-step-up-required&deferral=<id>` so the operator returns to the exact ceremony context. Zero design invention — both atoms exist in-estate.

## Atom 4 — companion texture: idempotency key omits the outcome dimension

Discovered in-passing, byte-exact: source_reference `dispute-transition-${deferralId}-${targetStatus}` omits disputeOutcome. A contractor_caused determination followed by a not_contractor_caused attempt collides on the key and is silently absorbed as duplicate — no event written, no cancellation written, redirect narrates success. Re-determination semantics are undefined in the bytes: if finally_determined is terminal (the name asserts it), the correct repair is honest refusal on second determination, not silent absorption; if re-determination is legitimate (correction texture), the key must carry the outcome. Either resolution is defensible; the silent absorption is not. Registered as companion defect — silence genus, wrong-success-narration subspecies. The pinning repair should resolve this first since it determines guard-placement semantics.

## Atom 5 — companion texture: concurrent-determination race partially mitigated

Two concurrent determination ceremonies at read-committed isolation both observe no existing event and both attempt the cancellation insert. Mitigation depends on a uniqueness constraint over source_reference in settlement_floor_deferral_events (estate idempotency pattern suggests one; not byte-verified in this pass — flagged for the implementer's first check). If constrained: second transaction fails closed with constraint violation — correct but ungraceful (raw error to operator). If unconstrained: double-cancellation writes double-stated ledger texture. Repair atom: select the deferral row `for update` at fetch — byte-cheap, serializes the ceremony, matches the title-transfer locking precedent exactly.

## Regression atoms

1. Terminal determination without fresh verdict refuses with the redirect shape; with fresh verdict completes and writes both rows.
2. Freeze initiation requires NO step-up — protection-speed doctrine byte-asserted in test, preventing future overcorrection.
3. Second determination attempt behavior pinned to whatever atom 4 resolves — the regression suite must carry the semantics decision so it cannot silently drift.

## Board note

With this specification the inversion genus's open instance is authorship-ready: measurement complete, placement atoms resolved, companions registered. The genus's closure matrix now carries its final row with full byte provenance.
