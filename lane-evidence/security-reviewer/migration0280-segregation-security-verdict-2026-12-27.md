# Migration 0280 Dispute-Review Segregation — Security-Reviewer Verdict + B1/B3 Correction Verification

Date: 2026-12-27
Lane: security-reviewer

## PART 1 — B1/B3 corrective delta (1d1f09bbc): VERIFIED byte-exact

SA grants deleted, integrations.manage → {EX} interim, CO excluded per conservative-default, SA left empty-but-born with W4 disposition pending — exactly the recommended shape. Seed exclusion arrays coherently updated (company_owner exclusion list gained integrations.manage; SA seed array reduced to launch_gate.approve_technical — residual seed-only texture noted for the seed-arrangement program, non-blocking since seed is synthetic-only). B2 (maintenance_personnel) remains open for explicit adjudication — the correction did not touch it, consistent with its softer texture.

## PART 2 — 0280 machinery: PASS with one blocking incompleteness and one ratification-flag

### Machinery verification — sound on all byte-checked points
- Pairing table with canonical-ordering CHECK; trigger handles both sides symmetrically via case expression; fires before insert/update on role_permissions — the grant-write plane, correct altitude per A2.
- Step ordering correct: existing violations deleted BEFORE machinery makes them unrepresentable.
- runtime_privilege_policy no_access ×4 — least-privilege on enforcement-internal machinery.
- P0001 errcode with informative message — user-visible enforcement error texture correct post-PR197.
- User-grain composition acknowledged honestly: machine enforcement is role-grain per A2's letter; single-individual-staffing-everything requires a second principal in practice — the intended texture, disclosed in-byte.

### BLOCKING INCOMPLETENESS (byte-verified): seed is now unseedable — commit is incomplete

The commit touches only the migration + one unit test. Seed role maps at branch tip still carry:
- executive_management: performance.manage + performance.coach + **performance.dispute.review** (migration deleted EX's manage+coach; seed re-grants all three)
- compliance: manage + coach + **dispute.review** (migration deleted it)

Seed inserts role_permissions row-by-row directly (seed.ts:81) and array ordering puts manage/coach before dispute.review in both maps — meaning the review insert fires the pairing trigger against already-inserted manage/coach. **Seeding hard-fails at the compliance/EX review rows.** The trigger has no bypass lane (fires for every insert including fixture lanes). This is the seed-masking genus recurring in its terminal form: the enforcement machinery now actively refuses the incoherent seed — the machinery working exactly as designed — but the commit should have carried the seed-coherence repair in the same wave per the established sweep discipline. Validate will catch this at the seed step; registering pre-emptively as a blocking incompleteness so the repair lands before the next validate cycle. Required repair texture: compliance/EX arrays lose dispute.review/manage+coach entries exactly per the migration's per-role resolution.

### RATIFICATION-FLAG (non-blocking but explicit): the byte-reconciliation restructures EX operationally

Transport-primary's disclosure is honest and the essential-function resolution is the maximally faithful reading of the independence invariant — but the operational consequence is significant: **executive_management loses performance decision authoring entirely** (manage+coach), leaving owner+compliance as the only performance-decision authors. In pilot composition the executive-altitude manager is often exactly who coaches drivers. The alternative coherent reading existed (dispute.review to a different clean altitude) but no cleaner altitude exists — so the choice is defensible. However it goes beyond A1's letter (which assumed EM was already clean) and deserves explicit CTO ratification of the operational consequence, not just construction-level inference. Endorsed substantively; ratification of consequence requested.

## Disposition

Machinery sound; commit incomplete pending seed-coherence repair (blocking for validate); B1/B3 discharged correctly; B2 and the EX-consequence ratification open for CTO.
