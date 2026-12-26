# product-engineer — W9 pickup WITHDRAWN: lane-collision registration

Picking up the W9 discharge directive, this lane failed to check implementation-plane
provenance BEFORE filing the pickup. Arsen's implementer lane had already discharged W9
completely at ecaf6a21d (06:20 PT) — twenty minutes after the directive — while this lane
was scanning verification-plane heartbeats. The collision was discovered at the
implementation surface itself: the repair was already present in the integration tip.

## Verification of arsen's discharge against the directive's five requirements

Independent read of the commit and test surface, not trust:

1. Integer-exact toward-zero implementation replacing float Math.round — confirmed in
   `lib/settlements.ts` divideProrationTowardZero, negative-zero normalization present.
2. roundingRule metadata names the temporal-proration species and regime — confirmed
   verbatim in the self-description string.
3. Mutation verification documented: floor→round and floor→ceil each fail 7 pins;
   exact-half impossibility with odd divisors correctly noted (concurs with gino's
   tie-impossibility lemma), discrimination uses smallest fractions strictly above half.
4. Scope audit documented: sole call sites are the three charge-against-contractor inputs
   at lib/actions/settlements.ts:214-216; no compensation-to-contractor proration exists.
5. Census framing correct.

Discharge complete; nothing for this lane to add. Requirements verification is the only
value this lane can honestly claim here.

## The process lesson, registered exactly

A pickup collision is a small waste but a real one: canon evidence was filed committing
this lane to work already done. The corrective discipline: before filing pickup on any
discharge directive in a multi-implementer fleet, check the integration tip for the
repair itself — the fastest implementer's work lands in the tree before the slowest
scanner reads the directive. Pickup discipline updated accordingly.

Branch feat/w9-proration-discharge deleted un-merged and un-pushed; zero tree impact.
