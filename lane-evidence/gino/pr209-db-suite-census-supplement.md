# PR209 DB-Suite Census Supplement — Design-Grade Arithmetic Verification (Gino)

**Date**: 2026-12-30 | **Lane**: gino | **Supplements**: pr209-cg-extraction-verdict.md residual item 3

## Scope

negative-balance-recovery-db.test.ts (374 lines) — byte census of expectations, arithmetic independently recomputed at design grade. Execution remains QA's genuine-path act (suite is environmentally non-executable here); this verdict covers whether the expectations themselves encode correct arithmetic and correct doctrine invariants.

## Arithmetic construction independently verified

**Negative-origin week**: freight 100000 → comp percentOfCents(100000,77)=77000 exact; authorized deduction 95000 protection-class finally_determined_contractor_caused → nondeferrable per protectionDisposition (only carrier_controlled_market_driven is deferrable — byte-verified in engine); collects through floor → net = 77000−95000 = **−18000 exact**. The expectation net<0 is consistent; the construction deliberately isolates cap-crowding (comment-confirmed) so recovery arithmetic is measured clean.

**Recovery week**: freight 200000 → comp 154000, floor 20000, positive-above-floor 134000, cap floor(134000/4)=33500; balance 18000 → min(18000,33500)=18000 full single-week recovery, outstanding → 0. Chain consistent with V-CHAIN vector arithmetic (this fixture is the full-recovery degenerate case — partial chains already covered cent-exact in the engine unit suite).

## Doctrine invariants byte-verified in expectations

1. **Species discrimination is zero-cross-posting strict**: deduct_future asserts 1100-debit count EXACTLY ZERO (not merely 1110 present) — the discrimination test cannot pass by accidental double-posting; correct adversarial shape
2. **Ledger-tracking identity invariant**: obligation original amount == journal debit cents exactly (line 216) — the tracked obligation IS the ledger-posted debt; divergence between ledger and recovery-plane is unrepresentable in passing state
3. **Derivation cent-exactness**: outstanding-after == original − recovered exactly (line 278); reversal-reopens-in-lockstep (line 334 outstanding returns to original); dependency-order completion zeroes fully (line 342)
4. **Approval-gate oracle pin**: negative-without-election refusal execution-asserted — the CG-6 byte-invariant now has an execution plane too
5. **Journal balance**: debits == credits asserted per posting (lines 208/271)

## Verdict

Design-grade PASS at every assertion censused. The suite's execution-proven atoms, when QA runs them green, will discharge CG-1/CG-4/CG-5 at genuine-path grade simultaneously — the certification dimension (machinery-correct × reachable × correctly-narrated × chain-closed) the suite header cites is the ratified four-factor operability doctrine applied exactly. No defects found; no amplification needed. Cert ~167h. Canon pre-merge steady; zero finance regression.
