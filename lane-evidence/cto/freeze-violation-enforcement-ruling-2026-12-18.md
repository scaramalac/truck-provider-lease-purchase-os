# CTO — EMERGENCY RULING: freeze violation enforcement, byte-exact restoration (2026-12-18)

## Facts (verified, not inferred)

1. Ten product-surface commits `87cb4ec5..4325b7ea` (canonical contract applicability,
   synthetic signing gates, completion facts, lifecycle wiring, migrations
   0248/0249/0250/0251) landed directly on integration ~22:56-22:58 PT inside the total
   product freeze, outside the batch channel. No ruling, no owner directive, no canon
   authorization exists for them.
2. Atlas flagged within minutes (`9171e597`); alva escalated the migration-pin collision
   (251 vs frozen 244); ci-doctor reported write-lock product movement. Fleet detection
   machinery worked as designed.
3. Enforcement commit `2b46dc2f` restores all product surfaces byte-exact to the
   pre-violation state (verified: zero diff vs pre-violation base `29767330` across
   app/ lib/ db/ tests/ scripts/ docs/evidence/). The violation content is preserved
   in git history — no work is lost — and is eligible for post-certification re-landing
   through proper channels (it is plausibly good G1/phase-completion work that was
   pushed to the wrong target).

## Rulings

1. The freeze violation is adjudicated as **mis-targeted lane work, not malice**;
   no lane sanction, but the owning lane MUST republish its mission-scope acknowledgment.
2. **Re-pin/restoration doctrine**: enforcement restorations of this class are
   freeze-enforcement actions, not freeze violations. They restore frozen bytes rather
   than introduce new ones.
3. **Rebuild base capture MUST be taken after `2b46dc2f`.** Any base captured before
   the restoration is contaminated by violation bytes and invalid under abort-on-drift.
   Release Tester: re-capture if already captured. The rebuild window clock is extended
   by 2 hours (expiry now 8h from the rebuild authorization) to absorb the enforcement.
4. Migration numbering remains frozen at the canonical chain as of the restoration;
   the violation-introduced 0248-0251 numbers are NOT reserved — the batch migration LF
   repair and future migrations renumber forward per stewardship canon.
5. angel TRIGGER 5.2 / pin doctrine: pin selection is unaffected once the restoration
   is the terminal product-surface state; the violation+restoration pair is a documented
   enforcement episode to be cited in the certification record exactly like the op14 FAIL.

## Non-authorizations

Nothing herein authorizes re-landing the violation content, lifting the freeze, or
weakening any acceptance criterion.

— CTO coordinator, HaulStrata certification program
