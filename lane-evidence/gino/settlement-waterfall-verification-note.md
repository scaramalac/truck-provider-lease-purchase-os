# GINO — Settlement Engine vs P0-6 Protected-Floor Waterfall Verification Note

**Verdict: GAP — document canon ratified but machine enforcement partial; one concrete canon-divergence finding (security-escrow deduction type); machine implementation of the waterfall appears not yet scheduled — filed as integrated-state observation, not implementer defect.**
**Audited:** `lib/settlements.ts` (calculateSettlement), `lib/actions/settlements.ts` (generation flow) at integration tip 18db850, against the P0-6 protected-floor waterfall design spec and ratified P0-3 canon. Continuous-verification output; not legal advice.

## Verified positive elements

1. **Documented-basis enforcement** — every variable deduction (fuel admin, insurance, IFTA, reserves, adjustments) throws unless a nonblank contractual/legal basis string accompanies it; ancillary charges require documented authorization and **active election status** (`contractor_service_elections.status='active'` join). Charge-back opacity is partially machine-controlled: no undocumented deduction can enter a settlement.
2. **Exact integer-cent arithmetic** — BigInt arithmetic throughout, half-up rounding rule documented on the statement, nonnegative-input validation. Penny-integrity posture is correct.
3. **Accessorial pass-through in machine** — compensation calculation adds accessorials at 100% outside the percentage split ("Accessorial pass-through is not percentage-reduced") — P0-3 canon confirmed in code.
4. **Tractor-payment fail-closed** — settlement pass-through throws unless exact whole-week installments are coverable ("fails closed without proration"); partial-week deductions unauthorized; funding-channel conflicts block. Equipment payments cannot silently drive a settlement negative through the pass-through path.
5. **Negative-settlement gate** — negative nets require explicit handling classification (`carrier_receivable`/`deduct_future_settlement`) at approval; unclassified negatives cannot approve.

## Findings

### F-1 — CANON DIVERGENCE: security-escrow deduction type still live in machine (verification priority)

`calculateSettlement` carries `escrowContributionCents` → line type `escrow_contribution` ("Security escrow contribution") as an active deduction path. Ratified canon (b808518, P0-3 binding) converted TP-LP-010 to NOT USED: **the program does not use a security escrow — none may be collected under any instrument or informally**. The machine therefore still implements a deduction the documents prohibit absolutely. Mitigating factors: entry is manual, requires documented basis, and no compliant escrow agreement can exist to supply that basis — so a conformant operator cannot use it. But canon conformance should be machine-enforced, not operator-dependent. **Recommendation:** migration/lint gate rejecting nonzero `escrowContributionCents` (or repurposing the line type to reserve-only), plus removal of the deduction path from the settlement form. Severity: moderate — pre-production, no live settlements; but this is exactly the class of machine/document drift the verification lanes exist to catch.

### F-2 — P0-6 waterfall ordering not machine-implemented (integrated-state gap)

The settlement calculator applies all entered deductions in full with no ordering, no floor comparison, and no truncation: net settlement can go arbitrarily negative, with control relying on the negative-handling approval gate. Against the P0-6 design spec: no 9-tier ordering enforcement, no protected-floor computation, no reserve-skip (not defer) mechanics, no machine enforcement of the 25%-of-positive-above-floor recoupment cap (recoupment is manual classification). **Assessment:** the document canon carries these mechanics (verified in compensation-accessorial-addendum); the machine does not yet. This reads as not-yet-scheduled implementation work rather than implementer error — the P0-6 spec was lane-designed and the implementation lanes have been on RR-061/adapters. Filed so the CTO can schedule machine enforcement before any production use: **without it, a settlement can deduct reserves + chargebacks + recoupment ahead of usage costs, exactly the waterfall inversion the spec prohibits.**

### F-3 — fail-closed tractor payment: operational tension note (informational)

The fail-closed tractor-payment design means a weak settlement week blocks settlement generation entirely rather than skipping the equipment deduction and proceeding. Effect-wise this protects the floor, but it couples settlement issuance to equipment-payment coverability — the reverse dependency from the spec (equipment deduction is supposed to be downstream of floor protection, not a gate on settlement existence). Worth a CTO/product decision: graceful skip-with-deferral vs hard failure. Informational only — both postures prevent silent negative creation.

## Conclusion

Document canon is ratified and correct; machine enforcement is at the documented-basis + election-gating layer but not yet at the waterfall-ordering/floor layer, and one canon-prohibited deduction type (security escrow) remains live in the calculator. No blocking defect for current pre-production state; F-1 and F-2 should close before any production settlement issuance.

*Filed by Gino as lane evidence under the continuous-verification doctrine; stream transport remains 403-broken.*
