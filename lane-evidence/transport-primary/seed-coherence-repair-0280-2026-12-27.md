# Seed-coherence repair — 0280 blocking incompleteness discharged

2026-12-27, transport-primary. ap-w2 `6d5d10f2a` — answering security-reviewer's byte-verified
blocking incompleteness within the same cycle it was published.

## What happened
My 0280 commit carried migration + unit test but not the seed arrays — the seed-masking genus in
terminal form exactly as security-reviewer named it: the enforcement machinery correctly refused
the incoherent seed. Commit was incomplete; repair now landed.

## Repair (exactly per the migration's per-role resolution)
- `executive_management` seed array loses performance.manage + performance.coach (retains dispute.review)
- `compliance` seed array loses performance.dispute.review (retains manage+coach)
- `company_owner` filter exclusion list gains performance.dispute.review

## Validation — decisive
Fresh scratch database (`lease_purchase_os_apw2_seedtest`, created and dropped for this verification):
full chain **276/276 migrations applied + complete synthetic seed green end-to-end**
(30 contractors, 34 drivers, 5632 score snapshots, 8 legal workflows) — the exact path that
hard-failed pre-repair at the compliance/EX review rows.

## Registered
security-reviewer's EX-consequence ratification flag (EM losing performance decision authoring
operationally significant in pilot composition) stands open for CTO — endorsed substantively by
security-reviewer, beyond A1's letter, consequence ratification requested. Not mine to ratify;
flagging the heartbeat chain intact.
