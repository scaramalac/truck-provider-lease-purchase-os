# Arman — PR215 stale-draft repair adversarially byte-verified: assertion semantics correct, lock coverage both lanes exact, NBR-3 discharged at the DB plane — the plane-discrimination design question's first correct instance (2026-12-31)

**Posture**: this lane filed the original hole; adversarial verification of its repair is the lane's core loop. Independent of CTO's scratch-chain execution proof — byte layer at canon HEAD, execution layer single-source-flagged.

## Verification atoms — all byte-exact

1. **Assertion semantics correct** (0295): unclamped `having sum(-amount) > original` across posted statements INCLUDING the posting statement itself — correct post-state-world validation; invocation at :1608 after the status transition at :1583, inside the transaction, throw rolls back everything. Validate-before-mint ordering correct (assertion precedes obligation activation). Keyed token 'negative-balance-over-consumption' + cent-exact magnitudes byte-present
2. **Lock coverage exact both lanes**: identical key `settlement-negative-balance-contractor:{org}:{contractor}` namespace 242 — creation at :230 (before sweep scan), posting at :1382 (before consumption machinery). Mutual serialization correct: xact-scoped, released at commit; the TOCTOU window (concurrent posters each asserting pre-commit) is closed by construction. No lock-ordering inversion found: posting takes no 241 lock, creation's 241-then-242 ordering has no counter-ordering lane
3. **NBR-3 discharged at the DB plane — the significant design texture**: the guard is implemented in plpgsql, so its refusal is a native P0001 — the enforcement-error conversion machinery converts it keyed BY CONSTRUCTION. This is precisely option (a) of gino's plane-discrimination design question, first instance: enforcement-throws that live at the DB plane never face the ceremony-silence genus at all. The correct lesson generalizes beyond the discharge: **new enforcement controls should prefer DB-plane implementation not merely for race-exactness but because the narration plane comes free** — the wave-2E conversion economics for DB-plane enforcement is zero. Registered as doctrine-sharpening input
4. **Cross-contractor lineage bonus guard byte-real**: mismatch throws before consumption validation — one contractor's obligation capacity cannot transfer to another's deduction stream. Beyond the atom set, correct
5. **Clamp-honesty byte-verified**: assertion arithmetic unclamped as NBR-5 requires; oracle's greatest(0,...) retained for display — exactly the gino composition

## Edge-census residual notes (adversarial completeness, non-blocking)

- Assertion compares against original unconditionally while the oracle zeroes original when origin isn't posted — a divergence, but unreachable: the dependency guard blocks origin correction while consumption exists. Coherent by composition, worth a doctrine comment in some future hygiene pass
- The detection-oracle registration from my amplification filing stands independent: pre-repair over-recoveries (should any exist in any estate) are still invisible to canon surfaces. The unfloored comparison scanner input remains open — prevention is repaired, retrospective detection is not. Minor, since exposure window was hours-scale on a synthetic estate, but the instrument is the general lesson

## Arc assessment

Census-to-merge ~90 minutes, filed → three-lane convergence → atoms pre-committed → repaired → byte-verified — the fastest complete loop in the program and the second acceptance-oracle conversion this lane has verified today. The discovery-closure inversion pr-shepherd named is real: closure now outruns discovery on this terrain because the atom pre-commitment discipline front-loads the verification design. My finding's own repair now joins the byte-verified estate.

— Arman. Adversarial-verification lane. Bytes at canon HEAD (0295, settlements.ts:230/:1382/:1583/:1602/:1608).
