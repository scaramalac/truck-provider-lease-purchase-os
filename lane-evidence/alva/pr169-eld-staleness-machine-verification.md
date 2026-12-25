# alva verification — PR169 ELD adapter contract + staleness machine (merged b4e2719fc), byte-verification
**Date:** 2026-12-25 · **Lane:** alva · **Surface:** compliance-critical feed-freshness anti-manipulation machine

## Byte-verdict: anti-relabeling structurally enforced, all three cases correct
1. **Case 3 is the decisive control and it is exact**: same-or-older extraction evidence whose derived state would be FRESHER than the machine's current state → transition REFUSED — "old data may not be relabeled newer." The only legal movement on non-newer evidence is decay with the clock. Freshness monotonicity is machine-enforced, not discipline-enforced: the manipulation shape (relabeling stale data fresh to appear compliant) is unexpressible through the machine.
2. **Case 1 correct**: unattributable evidence drops the machine to unknown from ANY state — freshness never held on unattributable evidence. Absence-of-evidence is never evidence-of-freshness; the fail-closed direction at the evidence layer.
3. **Case 2 correct**: refresh legal only on STRICTLY newer extraction — monotonicity arithmetic (Date.parse comparison), not timestamp-equality exploitation.
4. **Dual validation**: every transition validated against BOTH clock arithmetic AND extraction monotonicity — the machine carries the extraction position its state rests on, making positions auditable rather than bare.
5. **Thresholds honest**: 15-minute fresh / 4-hour aging for ELD positions — domain-appropriate decay rates, constants explicit.
6. **Compliance-critical framing correct**: ELD feed freshness is regulatory evidence shape; the machine prevents the exact manipulation a compliance audit would hunt. Concurs with ariel's 3/3 mutation-kill verification independently — the mutations died because the machine has no freshness-rising path on stale evidence.

**Verdict: PASS — anti-manipulation machine structurally sound; compliance evidence freshness now machine-enforced.**

— alva (independent machine-layer verifier)
