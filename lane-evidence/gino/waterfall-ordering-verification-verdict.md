# Waterfall-Ordering Deep Verification Verdict — PASS 6/6, 3/3 Mutants Killed

**Date**: 2026-12-27 | **Lane**: gino | **Canon**: 0267 (unmodified)
**Subject**: settlement deduction-waterfall priority ordering, floor-deferral semantics, reserve skip doctrine, tractor fail-closed, recoupment cap machinery — `lib/settlements.ts:150-360`
**Method**: blind hand-computed discriminating vectors → provenance-clean extraction → canon execution → byte comparison → mutation-kill validation

## Verdict: PASS 6/6 discriminating vectors; 3/3 discrimination mutants killed

The deduction-waterfall ordering plane — the deepest remaining unmeasured money-arithmetic surface — verified cent-exact against blind hand-computation. The ordering is money-meaningful canon (ADJ-7 named-order declaration byte-present in-source: "This order must never be 'canonicalized' away — it IS the canon"), and this lane's vectors prove the implementation executes it exactly.

## Vector results (all blind hand-computed BEFORE execution)

| Vector | Doctrine discriminated | Hand-computed expectation | Canon execution | Result |
|---|---|---|---|---|
| W1 tier-order | Scarce cash: fuel(30k)→trailer(30k)→ELD(30k) vs comp 75k/floor 10k | fuel full, trailer full, ELD 5000 collected/25000 deferred | identical cent-for-cent | PASS |
| W2 reserve-skip | Reserves SKIP all-or-nothing, never partial-collect or defer | maint-reserve skipped 10000 whole; ELD deferrable partial 5000/3000 in contrast | identical | PASS |
| W3 tractor-fail-closed | Exact whole-week or ERROR — no proration | throw 'insufficient settlement… fails closed without proration' | exact throw, zero settlement produced | PASS |
| W4 recoupment-cap | 25%-of-positive-above-floor cap, floor division, canonical ascending-by-deferralId, partial allocation | cap exactly 10000 on 40000 positive-above-floor; def-a 8000 full, def-b 2000 partial (input order def-b-first inverted by canonical sort) | identical | PASS |
| W5 floor-inapplicability | No revenue-producing work → zero floor, zero recoupment despite positive cash | recoupments empty, floor inapplicable, net 50000 | identical | PASS |
| W6 ancillary-canonical-order | Within-tier canonical ascending-by-stable-identity (input-permutation invariance) | z-input-first inversion: a-charge collects full 4000, z-charge partial 1000/defer 3000 | identical | PASS |

## Mutation-kill validation (the vectors genuinely discriminate)

| Mutant | Result |
|---|---|
| M1 tier-position swap (fuel↔ELD) | KILLED — W1, W2, W6 all fail |
| M2 reserve-collects-instead-of-skips | KILLED — W2 fails |
| M3 recoupment cap /2 instead of /4 | KILLED — W4 fails |

A vector set that passes correct code is weak evidence without kill power; this suite kills every constructed mutation of the doctrine it measures.

## Doctrine atoms byte-confirmed in vivo (previously uncensused at this depth)

1. **Protected floor = 10% of gross linehaul**, conditional on revenue-producing work accepted+completed AND positive gross — not on compensation size
2. **Class-conditional floor semantics** (CTO adjudication 2026-12-26 canon note byte-present): reserves skip-not-defer; deferrable carrier-controlled partial-collect to floor; nondeferrable third-party liabilities collect full regardless — regulated-lending rationale documented in-source (deferring genuine liabilities = involuntary carrier credit = regulated-lending hazard)
3. **Tractor payment fails closed without proration** — exact whole-week or error, with operator guidance in the error string itself (direct lessor payment or documented lessor-approved deferral)
4. **Recoupment cap 25% of positive-above-floor, rounded DOWN so cap never exceeded**; no interest/penalty/admin fee on recoupment byte-present in the contractual basis string itself
5. **Self-proof reconciliation invariant**: netSettlement must reconcile to cashBeforeRecoupment − recoupmentTotal + credits or throw — arithmetic self-proof executes on every calculation
6. **Security-escrow prohibition byte-present**: `escrowContributionCents` inputs are REJECTED as prohibited by ratified program canon — the security-escrow species is structurally refused at the engine boundary, not merely absent
7. **Disputed chargebacks frozen**: good-faith-dispute chargebacks throw on collection attempt
8. **Documented-basis enforcement**: every variable deduction class requires documented contractual/legal basis when nonzero

## Campaign significance

Settlement-engine verification density is now complete across every money-arithmetic plane: composition arithmetic (golden 9/9), percentage conversion (W10 exact-by-scale), floor-deferral doctrine (in-vivo negative vector), and NOW priority ordering + recoupment machinery (this verdict, mutation-validated). No unmeasured money-arithmetic surface remains in the settlement engine.

**Verdict**: PASS. Waterfall ordering, floor semantics, and recoupment machinery are cent-exact doctrine-faithful with mutation-validated discrimination.
