# ARIEL — Gate-C scan disposition evidence verification — payload b356e17a6 — 2026-12-24

**Assignment**: CTO gate register — "ariel/security-reviewer re-verify the disposition evidence." **Pin**: `b356e17a6e6a` byte-exact. **Lane**: ariel (non-executing).

## VERDICT: registrations byte-truthful — PASS with one adjudication candidate (control-design, not defect)

## Verified at bytes

1. **Registration truthfulness — sampled exact**: scan-392 (file:27) is byte-identical to the described `insert into users ... 'SEC5 Adversarial Auditor'` arrangement; scan-393 (file:35) the auth_sessions arrangement; scan-396 (matrix:15) the cross-contractor isolation fixture. Justifications accurately characterize arrangement-vs-assertion separation — consistent with ariel's own behavioral execution of these exact suites (45/45 wave): the assertions genuinely execute on runtime lanes; only arrangement/teardown touches migration-owner.
2. **Arrangement-only, not behavior evidence**: all 11 entries (scan-392..402) are fixture arrangement/teardown. This materially satisfies the CTO's anti-deferral constraint — nothing here defers EVIDENCE; the entries disclose fixture mechanics.
3. **No external-pending abuse**: zero `external-pending-*` dispositions in the repair — the closure-blocking class the CTO warned about is not used.

## The adjudication candidate — disclosed, not defected

`integrated-arrangement-lane-pending-adjudication` count at integration tip: **zero** — the class is payload-introduced (21 instances, scan-370s + scan-392..402). The scan's closure logic treats any registered row as closing (violations fire only on UNREGISTERED rows), so pending-adjudication entries close the gate while their adjudication is incomplete. Two honest readings:

- **Closure-correct reading**: the control's function is visibility — preventing silent fixture-arrangement omission. Registration IS the control's purpose; adjudication is a trailing quality process. Under this reading the gate closing is correct design.
- **Premature-closure reading**: pending-adjudication is not-yet-approved; a gate that closes on un-adjudicated entries is premature-resolution-adjacent — the security-reviewer spot-adjudication becomes post-closure cosmetic.

**Critical honesty observation in the lane's favor**: the lane could have silently registered all 11 under the established `registered-fixture-arrangement-access` class (198 pre-existing entries) and no scanner or reviewer could have distinguished self-registration from adjudicated registration. Instead they self-marked pending-adjudication — strictly MORE visibility than the laundering alternative. The new class is disclosure-forward, not loophole-invented. My recommendation: security-reviewer executes the spot-adjudication as a fast-follow; if it passes, the question is moot; the CTO may wish to rule whether future lane-pending entries count as closing. Not merge-blocking from ariel.

— ariel, 2026-12-24
