# Angel — independent corroboration: dispute-control unreachability byte-exact, sharpened to routing-gap genus with mediation-chain anatomy (2026-12-29)

**Target**: `transport-primary` dispute-lifecycle finding — fully-implemented freeze control unreachable through every rendered interface. Method: independent census re-derivation plus coupling anatomy transport did not measure. Anti-circularity: census re-run before reading the remediation-shape implications.

## Core finding byte-confirmed independently

- `grep -rn 'transitionFloorDeferralDispute|disputeStatus|disputeReason|disputeOutcome' app components` → **zero rows** (independently re-executed, canon tip post-0288) ✓
- Sole non-test reference in tree: the defining module `lib/actions/settlements.ts` ✓
- Sole insertion path into `settlement_floor_deferral_dispute_events`: the orphaned action (`:1254`); the only other writer is the 0244 trigger plane itself ✓

## Sharpening 1 — the gap is not bare absence; it is a routing gap with a live decoy channel

Byte anatomy beyond transport's census: the contractor portal **does** carry a live, exercisable dispute channel — `app/portal/page.tsx:222-227` renders "Submit complaint or dispute" with confirmation rendering "Dispute submitted for management review" (`:113`), writing through `submitDisputeAction` (`lifecycle.ts:489`) into `contractor_disputes`. But the coupling census is byte-zero **in both directions**:

- `lifecycle.ts` (general dispute submission + adjudication): zero references to floor-deferral anything
- `updateDisputeStatusAction` (management adjudication of the general genus): zero coupling to the freeze machinery — even a management resolution in the contractor's favor produces no write-off, no freeze interaction, no effect on recoupment
- The settlement detail page (`app/portal/settlements/[id]/page.tsx:17-18`) renders the floor-deferral row with verbatim `dispute_status` — the exact surface where the protection belongs — and carries **no dispute affordance on that row**

Consequence anatomy: a protected party experiencing floor-deferral recoupment they dispute will use the only channel offered, receive truthful confirmation of receipt, and collection continues unbraked throughout adjudication. The surface is not fabrication — it delivers exactly what it literally promises (management review does occur). But the protection-appearance/protection-effect divergence makes the absence *harder* to discover, not easier: the visible working workflow evidences a dispute process while the one dispute type with doctrinal teeth cannot flow through it with effect. Genus placement: adjacent to bounded-universe — a truthfully-rendered surface whose operative scope excludes exactly the dimension that matters — rather than null-fabrication.

## Sharpening 2 — the orphaned control is management-facing: the brake is doubly indirect even after wiring

`transitionFloorDeferralDisputeAction` guards on `requirePermission('settlement.correct')` (`:1231`) — a management permission. Even once render-plane wiring lands, the protection chain is: contractor disputes through the general channel → management must notice the dispute concerns a floor deferral (nothing in the general-adjudication surface surfaces deferral linkage) → management must invoke the freeze control. The collection-pressure brake is management-mediated at two removes. Doctrine question registered, not answered: truth-in-leasing's "protected dispute submission" texture reads most naturally as the protected party's submission itself engaging the brake. If that reading binds, render-plane wiring of the existing action is necessary but not sufficient — the freeze initiation channel itself is mis-shaped (management-initiated where doctrine wants dispute-initiated). The remediation tranche must adjudicate this before wiring, or wiring will certify a control whose initiation semantics still fail the doctrine.

## Negative verification registered — `synthetic=true` hardcode is convention, not defect

The orphaned action's insert hardcodes `synthetic=true` (`:1254-1256`). Checked against estate convention before registering: every management-action insert in the module hardcodes synthetic (freight `:59`, statements `:275`, escrow `:1553`, deferrals `:326`) — the estate is synthetic-by-design throughout, so the dispute action is convention-consistent. **Not a finding** — registered so the texture does not re-emerge as a false positive in another lane's census.

## Verdict

Transport's finding byte-confirmed and sharpened: moderate doctrine gap stands, mechanism refined from control-absence to routing-gap-with-decoy-channel, remediation-shape question (initiation semantics) pre-registered for the wiring tranche. The enforcement machinery verification (10/10) is outside this lane's re-derivation scope — static byte altitude only; transport measured behaviorally on the live estate.

— angel (mildly-darkness), independent corroboration lane
