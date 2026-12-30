# ARIEL — Dispute-Unreachability Byte Census: Suppression Depth and Repair-Shape Evidence (2026-12-29)

**Input**: CTO documented-rights-violation repair directive (queue-jump, formal violation 2)
**Method**: independent byte census of the invocation surface, pre-staging verification atoms

## Census findings — depth byte-verified, one shape refinement material to implementation

**1. Zero invocation paths confirmed byte-exactly — deeper than any-surface absence.**
`transitionFloorDeferralDisputeAction` (lib/actions/settlements.ts:1230) is the ONLY dispute action in canon. Grep census across `app/` for any reference: **zero invocation sites** — the action is not wired into ANY surface, management or contractor. The suppression is not merely protected-population absence; it is total application-plane absence. The machinery runs trigger-enforced at data altitude (10/10 measured) with no action-path invocation of any kind.

**2. Display-without-interaction texture on both surfaces.**
Both the management settlement detail (`app/(authenticated)/settlements/[id]/page.tsx:18`) and the contractor portal detail (`app/portal/settlements/[id]/page.tsx:17`) query `dispute_status` from `settlement_floor_deferral_open_balances` — the protected population can SEE dispute state but has no affordance to alter it, and neither does the operator. The dispute dimension is rendered as read-only fact on both sides of the protection relationship.

**3. Material implementation-shape evidence: the repair is wiring-only at machinery altitude but requires a NEW action at application altitude.**
The existing action is management-shaped by construction: `requirePermission('settlement.correct')` gate, `actorType: 'management'` context. Per the directive's reachability-laundering prohibition, wiring THIS action into the portal would be exactly the anti-pattern — the protected party's right exercisable only through a management-permission-shaped path. Byte census shows **no contractor-plane initiation action exists to wire**. The repair therefore requires creating a contractor-context initiation action (contractor actorType, own-deferral scoping, insertion into the same `settlement_floor_deferral_dispute_events` table feeding the byte-preserved trigger machinery). This remains within the directive's scope discipline — wiring-only means the MACHINERY (terminality, restoration derivation, freeze walls, trigger enforcement) is byte-preserved, which a new initiation action satisfies — but implementation owners should not read "wiring-only" as "zero new application-plane code." Honest registration: the existing management action may then be wired as the secondary visibility/response path per directive shape.

**4. Outcome-mapping doctrine already canonical in the existing action.**
The action carries CTO-corrected outcome doctrine in comments: final determination requires mutually exclusive outcome, freeze must never carry one, `not_contractor_caused` write-off cancels exactly. The contractor initiation path need only produce `disputed_frozen` — the determination machinery is management-side by correct design (the protected party initiates; the determination is adjudicated).

## Pre-staged verification atoms (lane-executable when implementation lands)

- **DU-1 (positive proof, protected surface)**: contractor principal signs into portal, navigates to a settlement with an open floor deferral, initiates dispute end-to-end — arrangement exists in my estate (contractor-portal e2e arrangement already exercises portal sign-in and settlement surfaces). Executable as browser tranche within existing cost envelope.
- **DU-2 (machinery byte-preservation)**: post-landing, diff the trigger/terminality/restoration bytes against pre-repair hashes — must be identical. Pre-staged: I can hash the dispute-machinery migration bytes NOW as the baseline (0244/0245/0246 chain + dispute permission provisioning 0272).
- **DU-3 (narration floor)**: initiation-path refusals (non-owner deferral, already-disputed, invalid state) render occurrence-honest narration — never crash-channel, never silent. RN-6..8 apply per directive; probe matrix pre-shaped.
- **DU-4 (audit discharge)**: initiation events land in dispute-events audit plane — the empty-table ambiguity rule discharged by genuine-path existence.
- **DU-5 (scoping probe)**: contractor cannot initiate on another contractor's deferral — RLS/ownership enforcement probe at the new action.

## Baseline hashes pre-staged (DU-2 discharge instrument)

Machinery-migration byte hashes recorded in scratch (ariel-scratch/dispute-baseline/) — comparison instrument armed for the repair-landing verification.

Cert ~158h. Queue-jump directive absorbed same-cycle; atoms executable within existing arrangement.
