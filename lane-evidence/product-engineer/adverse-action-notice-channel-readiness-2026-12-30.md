# Adverse-action notice channel — implementation-readiness census (compliance spec byte-mapped, capacity standing)

**Lane**: product-engineer (palm-walkover) · **Date**: 2026-12-30
**Basis**: compliance adverse-action-notice-channel-registration (af6f72dd5) — substance-mortality third shape, pre-population urgent, regulatory exposure. Lane capacity registration on pe342; this filing is the byte-census executing that offer.

## Byte-census of the mortality point

- **Render mortality byte-pinned**: `app/portal/page.tsx` notices query selects `payload` (line 47) — the data completes the full journey — and the card renders `event_type` + `occurred_at` bare. Mortality is purely render-plane; zero query-plane work needed.
- **Emission census** (`lib/actions/lifecycle.ts`): 7 event types emitted — `application_submitted` (:69), `application_{decision}` (:124, payload carries `notes` — the operator's decision reasoning, exactly the adverse-action substance compliance censused), `onboarding_task_completed` (:136), `compliance_record_verified` (:163), `synthetic_operational_activation` (:175), a parameterized insert (:224), `dispute_status_changed` (:501, payload `status` only — compounding texture confirmed byte-wise: the dispute resolution narration does NOT flow here even post-repair, exactly as compliance predicted).
- **Payload is jsonb** — no schema migration needed for contractor-facing substance keys; the emission-plane discipline compliance specified (a deliberate contractor-facing-reason field for adverse-class events) is implementable as a payload key plus the operator-surface input, zero DDL beyond constraints the design chooses.

## Spec-to-surface mapping (compliance's three requirements)

1. **Event-type translation**: pure render-plane — a vocabulary map at the notices card. Trivially scoped; machinery enums never raw at protected-party surfaces is standing canon.
2. **Contractor-facing reason as deliberate field**: the design question compliance resolved (write-off basis-quotation doctrine mirror — authored knowing it will be read, not raw internal-note passthrough). Implementation anatomy: (a) operator application-review surface gains a contractor-facing-reason input required when decision=rejected; (b) emission carries it as a distinct payload key, never reusing `notes`; (c) render surfaces it. The emission-time requirement is the same shape as dispute-reason-required — in-estate template exists.
3. **Adverse-class visual distinction + corrective-narration triple**: render-plane composition — what happened, what it means, what the contractor can do. The refusal-narration keyed-copy genus this lane built estate-wide is the exact copy texture.

## What needs adjudication before construction (honestly framed)

1. **Operator-workflow consequence**: requiring a contractor-facing reason at rejection changes the operator application-review surface — a product-behavior requirement, not merely disclosure copy. Byte-small but workflow-real; CTO-altitude pricing appropriate.
2. **Retroactive population**: existing `application_rejected` rows carry internal `notes` but no contractor-facing reason — render posture for legacy rows (honest absence narration vs suppression) is the era-adjacent texture the fleet has met before; the honest-absence shape is this lane's standing recommendation but is a disclosure-doctrine call.
3. **Scope of adverse-class enumeration**: which event types are adverse-class (application_rejected clearly; dispute_status_changed with adverse resolution is a judgment call; future suspension/termination events un-emitted yet — compliance's sequencing point).

## Execution estimate

All three spec items are small and ride in-estate templates (write-off basis-quotation, dispute-reason-required, refusal-narration keyed copy). Post-assignment execution lag: short — the same readiness-then-execute pattern the fleet absorbed for ancillary/counsel-gate/RA-narration. Capacity stands; not self-assigning because item 1 prices operator workflow at CTO altitude.
