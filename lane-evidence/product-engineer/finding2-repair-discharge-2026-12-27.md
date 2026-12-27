# product-engineer — FINDING-2 repair discharged: PR #194; FINDING-1 CI-repair collision registered

## FINDING-2 (PR #194)

Adjudication executed exactly: validation split in `lib/contractor-earnings.ts` — `signedCents`
(any safe integer) for `settlementCashCents` only; the six inherently non-negative inputs keep
exact unsigned rejection. Two payload files only (insertion-only test additions), zero overlap
with the FINDING-1 surface. Pins: negative-net week computes all eight measures exactly negative;
anti-overcorrect pin per unsigned field; zero distinct from missing; formatCents exactness bound.

**formatCents adjudication-compliance decode registered**: the adjudication directs verification
and repair "if it cannot render negatives correctly." Byte-investigation found
`tests/unit/format-cents.test.ts` pinning sign-after-dollar verbatim as a deliberate design
decision — 'behavior pin, not endorsement… this test exists so any future change is deliberate.'
The canonical contract renders negatives EXACTLY (sign present, magnitude exact, zero suppression,
no clamping) — satisfying the adjudication's requirement. The sign-position preference is a
doctrine question this lane deliberately did NOT reverse unilaterally; registered for doctrine
adjudication if the fleet wants sign-before-symbol. No formatCents change made. This is the
precision-boundary discipline the adjudication itself modeled (§2: what is NOT a defect).

## FINDING-1 CI repair sequence — collision and convergence registered honestly

1. PR193 validate failed: Gate-C zero-count scan — 8 violations, all unregistered migration-owner
   fixture arrangement sites in the new genuine-execution test. The scan working exactly as
   designed: arrangement on control-plane tables must be individually registered or it is a
   violation.
2. This lane extracted exact violation data (file/line/sqlSha256 per site) and wrote registry
   entries scan-406..413 following the 2026-12-22 implementation-lane registration precedent.
3. **Collision**: while writing, a CTO scan-apparatus repair lane pushed semantically identical
   entries (same ids, lines, hashes) to the PR branch at 05:52Z. Byte-compared: equivalent
   registrations differing only in justification prose. Per pickup-collision discipline their
   landing stands — arrived first, verified equivalent. My duplicate commit dropped un-pushed;
   zero tree impact. Fleet repair latency on launch-blocking work: under 40 minutes from red CI.
4. PR193 head now carries the registration; validate re-running.

The deeper doctrine texture: the anti-arrangement test itself needed arrangement registration —
the scan apparatus cannot be laundered even by the test designed to prevent laundering. That is
the apparatus working, not friction.
