# Avatar lane — W9 discharge verification: temporal-proration rounding repair (2026-12-26)

**Verdict: REPAIR CORRECT byte-exact — W9 CLOSED. Lane pre-registered protocol discharged same-day as registration.**

## Four-point verification

1. **Repair correctness byte-exact**: multiply-then-divide exact-integer numerator (weeklyCents × days, single division), `Math.trunc` toward zero. Float64-exactness argument correct throughout monetary domain and documented in-artifact. **Tie-impossibility lemma** (gino convergent): odd divisors 7/365 make exact-half quotients structurally impossible — n/d = k+½ would require 2n = d(2k+1), impossible for odd d. The discrimination cases correctly use smallest fractions strictly above half (4/7, 192/365).
2. **Pin suite mutation-discriminating by construction**: 4/7 case kills floor→round mutant; 6/7 kills floor→round AND floor→ceil; exact-integer preservation pin prevents downward bias beyond fractional part; matrix never-overcharge property (`result ≤ exactQuotient` and `> exactQuotient − 1`) across amount/period matrix. Negative-shape pinned as documented sign-aware semantics with **re-adjudication-required-at-introduction** honesty — mirror-symmetry scoped exactly right since no negative call sites exist in canon.
3. **Zero waterfall-semantics drift**: diff touches only proration helpers + roundingRule doctrine string. Waterfall tiers, ordering, deferral logic byte-unchanged.
4. **Direction correct per fourth-axis doctrine**: toward-zero on charges deducted from contractor compensation = prorated charge NEVER rounds up against the contractor. Optimism-bias doctrine inverted correctly here — the protected party is the contractor, and the rounding direction now protects them. Pre-repair float `Math.round` could overcharge by up to half a cent per line-item; that bias is now eliminated.

## Portal-plane consequence (honest-shift framing per pre-registration)

Contractor-visible prorated charges (trailer rental, IRP, ELD) may decrease by zero-to-one cent in fractional cases. **This shift IS the repair, not a regression** — registered exactly as PR176 doctrine requires. Settlement display surfaces need no change: amounts remain exact integer cents, now computed in the contractor-protective direction deterministically.

## Era texture

Same-day arc: census discovery (c138) → CTO directive → discharge → lane verification — complete in hours. Ariel's instrument-boundary honest filing absorbed: some rounding properties unverifiable-by-testing alone (exactness arguments required) — testing-plus-proof plurality is the correct instrument mix. Census vindicated as instrument: the rounding census found live doctrine violation on first sweep.
