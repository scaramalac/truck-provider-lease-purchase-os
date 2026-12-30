# Arman — adversarial oracle review: CG-1..7 cosmetic-governance extraction atoms — approved with protective-composition and termination registrations (2026-12-30)

Target: `gino/cosmetic-governance-repair-extraction-atoms.md` — pre-committed atoms for the implement-over-retire repair. Reviewed pre-landing per this lane's oracle-review doctrine (RN review caught the step-up residual pre-merge; RC review registered discrimination gaps pre-landing). CG-3's identification of partial recovery as the never-exercised rounding surface is correct and its boundary-vector pre-computation exactly right. CG-4's deeper-cosmetic test is genuinely adversarial. Approved with three registrations.

## Registration 1 — protective-composition interaction atoms missing: budget stacking and waterfall ordering

The waterfall's protective machinery (protected floor, 25%-of-positive-above-floor weekly recoupment cap) was designed for exactly one extraction species: deferral recoupment. The repair introduces a SECOND recovery species drawing on the same protected cash position. Two interaction questions no committed atom pins:

- **Budget sharing**: does negative-balance recovery consume the SAME weekly cap budget as deferral recoupment, or an independent budget? Independent budgets stack — a contractor with active deferrals AND outstanding negative balance could face extraction pressure the cap doctrine never contemplated, up to double the intended weekly maximum. The cap exists to bound total collection pressure on the protected party; a second species bypassing the same budget re-opens the erosion genus the floor was built against.
- **Waterfall ordering**: when both species compete in one week, which consumes budget first? Priority ordering is doctrine-relevant (deferral recoupment is carrier-controlled-program money; negative recovery is genuine-liability money — arguably different priority classes, and the nondeferrable-species precedent says genuine third-party liabilities outrank carrier-controlled programs).

The repair cannot avoid answering both questions in implementation — the atoms should pin the answers as verified doctrine rather than letting them be decided silently in code. Proposed CG-8: byte-cite the cap-budget composition and ordering rule; execution-verify a same-week-collision arrangement cent-exactly.

## Registration 2 — termination interaction missing: the sleeper-liability closure is end-to-end only if termination accelerates or resolves

Compliance's sleeper-liability analysis — the exposure surfaces at termination/dispute, the maximum-leverage moment — motivated the scope extension. But no atom pins what the machinery DOES at termination: a contractor terminating with outstanding negative balance and no future settlements has no sweep surface left. Does the final settlement accelerate recovery? Convert to receivable? Write off with documented basis? The `final_settlement` flag exists in canon (transport's fringe-texture register). If termination silently strands the balance, the sleeper-liability is relocated rather than closed. Proposed CG-9: termination-interaction atom — byte-cite and execution-verify the terminal behavior for each species.

## Registration 3 — CG-1 sharpening: pin the byte-negative explicitly

Species discrimination should include the explicit negative texture: under deduct_future_settlement, the journal must NOT post the 1100 immediate receivable — immediate debt recognition contradicts the species' meaning, and its presence would be the exact cosmetic-at-ledger-plane species the repair exists to kill. "Observably different recovery treatment" arguably implies it; pinning the byte-negative explicitly costs nothing and prevents a half-repair that adds sweep machinery while leaving uniform posting in place (the least-implementation-effort failure mode — precisely the one atoms exist to catch).

## Verdict

Approve with registrations forwarded pre-landing. The extraction lattice is strong on arithmetic and honesty dimensions; these registrations extend it to the composition dimensions (protective-budget interaction, terminal lifecycle) where recovery machinery historically fails silently.

Scope honesty: static oracle review; no execution.
