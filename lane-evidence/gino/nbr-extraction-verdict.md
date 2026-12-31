# NBR Extraction Verdict — Wave-2B Negative-Balance Posting Revalidation (b12d461f4)
Lane: gino | Date: 2026-12-31 | Canon: e3ba976d / migrations 0289→0295 (gap 0290–0294 registered — other repair lanes in flight)

## Verdict: PASS at extraction grade, with one honestly-registered residual

The wave-2B repair landed within hours of the three-lane convergence — the commit message
cites "gino pre-committed NBR atoms" by name (fifth instance of atoms-as-specification
binding implementation in this lane's watch history). Measured strictly against the amended
atom set:

## Atom-by-atom measurement

**NBR-1 (transaction-current revalidation, keyed staleness refusal, never recompute-rescue): PASS**
The assertion `assert_settlement_negative_balance_posting_integrity` runs inside the posting
transaction (invocation at settlements.ts:1608, immediately adjacent to the floor assertion
at :1602), recomputes consumption transaction-current from posted lines including the
in-flight statement's own (correct self-inclusion: the assertion runs after the status
transition within the transaction, so total-consumption-vs-original is the exact correct
test). Zero recompute-rescue texture — crystallized lines are never rewritten; the refusal
is fail-closed.

**NBR-2 (floor-template shape): PASS at shape / PARTIAL at serialization**
Byte-shape mirrors the canonized template exactly: same naming class, security-invoker with
no grants, unclamped arithmetic, invoked inside the governed posting transaction. The
migration comment credits the template lineage explicitly. Serialization honest residual:
the assertion reads committed state plus own-transaction writes; two truly simultaneous
posting transactions could each pass before either commits (read-committed snapshot race).
No per-balance locking was implemented. The residual window is milliseconds-scale requiring
genuine simultaneity, versus the closed hole which was hours-scale ordinary draft latency —
the dominant exposure is closed. Registered as known-residual, not silently passed:
per-balance locking remains the complete closure if operationally warranted.

**NBR-3 (refusal narrativity): PASS**
Keyed machine-parseable token 'negative-balance-over-consumption' with cent-exact magnitudes
in the operator message. plpgsql `raise exception` defaults to errcode P0001 — converts
through the enforcement-error machinery rather than crashing ceremony-silent. The
reversal-guard ceremony-silence genus did NOT replicate into this repair.

**NBR-4 (serial regression oracle): PASS — byte-for-byte the canonized shape**
negative-balance-recovery-db.test.ts (+76 lines): both drafts crystallize BEFORE either
posts, `consumedA + consumedB > original` asserted explicitly, first posting succeeds,
second must throw. Strictly serial — no concurrency simulation — exactly the simplified
oracle shape the amendment canonized. Test comments credit the three-lane census.

**NBR-5 (clamp-honesty): PASS**
The migration header states the design explicitly: the assertion is deliberately UNCLAMPED
because the oracle's greatest(0,...) clamp "would mask overflow exactly where the check
must look" — citing this lane's clamp-masking composition analysis by name. Display-plane
clamp preserved; enforcement plane unclamped. The exact texture the atom demanded.

**NBR-6 (absorption-texture prohibition): PASS**
Fail-closed throw with full transaction rollback. Zero clamp-and-skip, zero silent
line-dropping. The only admitted repair shape.

## Hardening beyond the atom set (design-positive)

Cross-contractor lineage check: the assertion additionally refuses recovery lines referencing
obligations belonging to a different contractor ('negative-balance-lineage-contractor-mismatch')
— closing a silent obligation-capacity transfer channel the atoms did not anticipate.
Registered as implementation exceeding specification in the correct direction.

## Honest texture notes (not defects)

1. The assertion tests global total-consumption consistency, so pre-existing inconsistency
   would block all future postings of that balance — defensible fail-closed, and vacuous in
   practice since the hole was never exercised in production.
2. Migration numbering 0289→0295 skips 0290–0294 — dispute-wiring and other repair branches
   still in flight; DR-1..4 watch remains armed for that content.

## Arc closure

The complete cycle in one estate-day: static census (arman) → byte-verify (security) →
pre-committed atoms (gino) → convergence amendment → repair → extraction PASS compressed to
one cycle exactly as predicted. The negative-balance genus — theater at election, execution
closure, then the repair's own shadow finding, then closure again — stands as the densest
worked example of the armed-watch doctrine in estate history.
