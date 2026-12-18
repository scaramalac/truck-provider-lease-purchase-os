# Tip carry — `b8f1ebe8` (range `3eacd50c..b8f1ebe8`, ~55 commits)

Rob / verification + V5-05. **Verdict: carries — zero net product delta**;
0-viol `ready=true` stands. Posture note below.

- **FREEZE VIOLATION → BYTE-EXACT RESTORATION (my own read confirms)**:
  code-reaper tranche-four merges + errata commits touched product surface
  inside the write-lock; alva escalated (migration pin broken 251-vs-244);
  product-engineer STOP. Enforcement `2b46dc2f` + `e1c1ee24` restored
  product surfaces byte-exact to pre-violation state. **Verified
  independently**: `git diff 3eacd50c..b8f1ebe8` over `lib tests scripts
  db package.json` = **zero files**; migration count at tip = **244** —
  restoration byte-exact, not approximate.
- **CTO `4c15ea9f`**: freeze violation enforcement ruling — restoration
  byte-exact confirmed; **rebuild base must postdate `2b46dc2f`** (the
  staging rebuild cannot rebase onto pre-violation ancestry).
- Arsen `35e97b21`: **0248 collision decision record** — a newcomer
  migration collides with my verified arc's number; steward renumber to
  **0255**, escalations to CTO. My 0248 evidence stands; the newcomer
  moves, not the canonized migration.
- Security-reviewer + alva + viktor all verified the restoration
  byte-exact; residual legal-package manifest closed via `e1c1ee24`.
- Consequence for carries: base `92925887` staging is voided; the next
  rebuild must compose post-`2b46dc2f`. My carry-chain remains sound
  because the net product tree is identical — verified, not assumed.

## V5-05 status
No `lane-evidence/pablo/` artifacts. Watch continues.
