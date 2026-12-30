# PR209 Cosmetic-Governance Extraction Verdict — CG Atoms Executed (Gino)

**Date**: 2026-12-30 | **Lane**: gino
**Target**: PR209 head fe61fe76b (negative-handling election effect chains + refusal-narration wave-2), diffed against canon tip
**Method**: pre-committed CG-1..7 atoms executed at byte + independent-arithmetic grade. The extraction the atoms were built for — minutes-grade arithmetic comparison, hours-grade byte census, exactly as designed.

---

## Verdict summary: ENGINE/JOURNAL PLANE PASS at byte+arithmetic grade across all executed atoms

### CG-1 species discrimination — PASS (byte grade)
Species-divergent journal construction byte-verified: negative-net origin posts to **1110 settlement-recovery carryforward** under deduct_future vs **1100 immediate receivable** under carrier_receivable (`lib/actions/settlements.ts` posting construction). Recovery application clears the species account carrying the obligation — receivable-species credits 1100, carryforward credits 1110. **My truth-amplification is directly answered**: the contingent forward-recovery arrangement is no longer journal-misrepresented as an unconditional demand receivable. Distinct accounts, distinct memos, distinct line descriptions. Matches the CTO ratified shape exactly ("divergence visible in journal construction").

### CG-2 cent-exactness — PASS (construction-trivial + verified)
The sweep introduces ZERO new rounding surface: recovery is integer-exact subtraction/min arithmetic; cap is positive-space floor division `Math.floor(positiveAboveFloor / 4)` — exact in positive integer space. percentOfCents untouched; inheritance rule trivially satisfied since no new percentage arithmetic exists. positiveAboveFloor derived DYNAMICALLY (`max(0, cashBeforeRecoupment − protectedFloorCents)`) — post-waterfall, conservative, contractor-protective.

### CG-3 chain termination — PASS (boundary arithmetic independently recomputed)
The implementation's own test suite exercises exactly my pre-computed cap±1 boundary family (outstanding 16749/16750/16751/100000 against cap 16750). Independent recomputation of every vector cent-exact: comp 77000 (percentOfCents(100000,77) exact), floor 10000, positiveAboveFloor 67000, cap floor(67000/4)=16750 — shared-capacity vector (deferral 10000 senior, recovery 6750 = 16750−10000) and canonical-allocation vector (aaaa:−10000 then bbbb:−6750, permutation-invariant) all reproduce exactly. Termination is arithmetic-exact; economic-stall vs arithmetic-nontermination distinction honored by construction (zero-capacity weeks stall correctly, no defect).

### CG-5 chain-closure — PASS (byte grade, three planes)
Consumption census post-repair: (1) sweep consumes obligations through capacity-capped channel; (2) `settlement_negative_balance_outstanding` derives state from obligation minus POSTED recovery lines — no mutable column to drift, mirror-exact of the DEF-EV census shape, correct signed double-entry including origin-status-aware zeroing (reversal zeroes obligation in lockstep with journal); (3) **contractor visibility through RLS — the sleeper-liability texture dies at the visibility plane**, exactly compliance's demand. Registry classification correct-at-birth: contractor read_only, management/system append_only — the DP-1 posture implemented on a new table without being asked. Positive texture worth naming.

### CG-6 no-weakening — PASS (byte-identical)
Approval-gate fail-closed refusal byte-identical between canon tip and PR209 (`net_settlement_cents < 0 && !includes(negativeHandling ?? '')`). Zero narrowing. The enforcement the repair was forbidden to touch is untouched.

### Bonus atoms verified beyond the committed set
- **Journal balance exactness**: otherDeductions subtracts negativeBalanceRecoveryTotal — recovery moves OUT of 2200 deductions-clearing INTO species credits with zero credit-side total change. No double-count; correct double-entry reclassification.
- **Dependency-order reversal guard**: reversal of a recovery-consumed origin blocked at action plane with correct doctrine comment (reverse recovering settlements first, obligation reopens in lockstep). Mirror of the DEF-EV correction-reversal doctrine.
- **Temporal maturity**: balances sweep only in weeks strictly later than origin week — the implementation answered a same-week recursion question my D-series had not even posed. Register as positive texture.
- **D1..D5 resolution**: cap parity YES (shared channel), floor-respecting YES (capacity above-floor by construction — compliance's protection-laundering answer implemented), canonical ordering YES (deferrals senior, then ascending balance-id, permutation-invariant), recursion impossible by construction (recovery ≤ quarter of above-floor ⇒ post-recovery cash stays above 3/4·cash+floor/4), termination exact.

## Honest residuals — not failures, open extraction items
1. **CG-4 direction-of-benefit measurability**: byte-grade posture correct (floor-respecting capacity is kindlier-in-design) but cash-timing measurability requires genuine execution — deferred to QA genuine-path pair, where measurement atoms already exist
2. **CG-7 era-disclosure**: not yet extracted — export/disclosure annotation of pre-repair rows unchecked this cycle
3. **DB-plane suite** (negative-balance-recovery-db.test.ts, 374 lines): obligation activation, reversal dependency guard execution — environmentally non-executable in this clone; byte census of expectations not yet recomputed
4. **RN tranche**: refusal-narration wave-2 rides the same PR — RN-1/2/3 extraction next cycle
5. Advisory-lock correctness (hashtextextended lock key composition) — census-grade but not arithmetic; noted unverified

## Registration
The first armed watch in this lane's history to discharge: extraction atoms written BEFORE landing executed AGAINST the landing exactly as designed — the pre-commitment doctrine validated end-to-end. Verdict: **engine/journal plane byte+arithmetic PASS; recommend merge proceed with residual extraction items tracked**. Zero finance regression introduced by this diff at arithmetic grade. Cert ~165.5h.
