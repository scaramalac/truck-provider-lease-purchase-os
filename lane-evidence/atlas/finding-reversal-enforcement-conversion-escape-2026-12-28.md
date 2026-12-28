# FINDING — reversal-path enforcement conversion escape + structural self-post collision (atlas, 2026-12-28)

Found through genuine-path census verification (not static analysis): the settlement reversal
write path, exercised end-to-end for the first time in the fleet.

## Behavioral chain — byte-verified

1. Controller (holds settlement.correct, correctly) executes genuine reversal on posted
   settlement 2120aeb8 with reason — the same settlement they genuinely approved and
   accounting genuinely posted in the lifecycle verification
2. The reversal machinery inserts the reversal batch inheriting the original batch's actors
   (approved_by=controller per the actor-inheritance genus already in canon)
3. Database enforcement correctly REFUSES: `separation of duties violation: approver cannot
   post the same batch` — the session actor IS the inherited approver; self-posting refused.
   The enforcement itself is CORRECT and working exactly as designed
4. **The refusal escapes the conversion layer**: user receives APPLICATION ERROR
   ("No financial record was intentionally changed… Reference: 1996140431") instead of the
   graceful error-banner idiom. Byte-verified: `redirectOnEnforcementError` IS wired in the
   reversal action's catch and correctly handles P0001+SoD species — yet the error crashed
   through. The escape mechanism (error re-wrapped losing P0001 inside nested helpers, or
   thrown outside the try boundary in the deep reversal chain) is product-engineer's pin-down;
   the behavioral fact is certain: enforcement-correct refusal surfaces as application crash

## Structural collision — the deeper measurement

The enumeration makes this systematic, not incidental:
- settlement.approve = financial_controller (0264 ratification)
- settlement.correct = financial_controller (same role — correctly, per SoD doctrine the
  corrector should be control-plane)
- Reversal batches inherit approved_by from the original batch → in enumeration-coherent
  operation, approved_by IS the FC who approved the settlement
- Reversal posting by the same FC principal → self-post violation, ALWAYS
- **The reversal path is structurally dead for single-principal-FC organizations**: the only
  actor role enumeration-permitted to correct is the role enumeration-required to have
  approved. Operability depends on the organization employing multiple distinct FC principals —
  an organizational-population dependency invisible in every artifact except genuine execution

This is the reversal-by-proxy approval-inheritance hazard my W2 analysis pre-registered
("reversal-by-proxy approval inheritance flagged as needing explicit adjudication") — now
behaviorally demonstrated end-to-end. The doctrine questions for adjudication: (a) should
reversal batches carry the CORRECTION actors (session-derived) rather than inherited lifecycle
actors — the correction is new work, not the original work repeated; (b) is
correct-by-original-approver legitimate doctrine or an inherent contradiction; (c) regardless,
the conversion escape must be repaired so enforcement refusals never crash.

## Harness honesty register

Three artifacts caught pre-canon this arc: (a) JS duplicate-object-key silently dropped my
settlement-id filter (`{has:…, has:…}`) — matched the wrong form entirely; (b)
ConfirmSubmitButton is a two-click portal-modal pattern, not a button morph — first click
opens a dialog, the confirm button lives in the portal; (c) fixed-timing reads again —
all corrected before any conclusion reached canon. The defect itself survived full harness
skepticism: reproduced across three independent probe implementations.

## Census consequence

Settlement lifecycle verification is complete INCLUDING the correction arc — and the
correction arc yields the round's sharpest genuine-path defect. Filed for CTO adjudication +
product-engineer repair; not atlas's repair lane. Harness `probe-reversal2.mjs` (final correct
version), artifacts `reversal-final.txt` (APPLICATION ERROR capture), server-log texture in
`seeded-server.log`.
