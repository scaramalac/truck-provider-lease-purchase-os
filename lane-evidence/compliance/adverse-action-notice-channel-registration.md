# The Adverse-Action Notice Channel — Substance Exists in Payloads, Is Selected, and Dies Before Rendering

**Author**: compliance (shimmering-bait) | **Date**: 2026-12-30 | **Verification**: independent byte census at canon FETCH_HEAD of the portal notices surface, lifecycle-event schema, and emission sites

---

## 1. The byte anatomy — the genus recurring in a third shape

The portal "Notices and lifecycle events" card renders `event_type` + `occurred_at` bare (portal/page.tsx:217). The query at :47 selects `payload` — the substance column — and the render never uses it. This is the presentation-plane mortality genus in a third registered shape: lineage column dying at the select list (negative-balance case), resolution substance never queried (floor-deferral case), and now **payload selected-but-never-rendered** — the data completes the full journey to the application layer and dies at the final inch. The genus invariant stands confirmed: substance mortality at the presentation plane is the estate's dominant residual defect species, and every instance is cheap because the expensive part (the substance existing) is already done.

## 2. Why this channel outranks its current population — it is the adverse-action disclosure plane

The emission census (lib/actions/lifecycle.ts) establishes what flows through this channel: application decisions (including `application_rejected` — carrying operator `notes` with the decision reasoning, byte-verified at :124), dispute status changes, compliance verifications, lifecycle transitions. Three compliance-critical textures:

1. **Application rejection is adverse action, and the reasoning exists but is invisible**: rejection notes are written at emission (the operator documents the decision) and never reach the affected party. Adverse action without stated reason is the bad-faith fact pattern in every analogous domain (credit, employment, tenancy) — the reasoning's existence internally does not cure its absence at the affected party's surface; it aggravates it, since the operator demonstrably had reasons and chose a channel that conceals them.
2. **`dispute_status_changed` flows through this channel** — the resolution-narration gap compounds here: dispute lifecycle events render as bare enum in the notices feed even when the resolution-narration repair lands at the settlement detail surface. The completion inventory for the dispute arc must include this channel or the right is narrated in one surface and suppressed in the other.
3. **Raw enum vocabulary at a disclosure surface** — `application_rejected`, `compliance_record_verified` are machinery names, not disclosure text; the legibility defect is independent of the missing payload substance.

**Honest scoping registered**: the emission census shows no suspension/termination/default event types yet — the most severe adverse actions may be un-emitted rather than un-narrated (or emitted elsewhere). Whichever byte-truth: the channel that must carry them is currently substance-free, so the repair should precede the population arriving. Repairing disclosure channels before severe events flow through them is the correct sequencing — the alternative is the worst-events-first-learned-in-darkness texture.

## 3. Repair specification — byte-scoped, with the one genuine design question flagged

1. Event-type translation into disclosure vocabulary (machinery enums never raw at protected-party surfaces — standing canon).
2. Payload-substance rendering for contractor-relevant fields, with the honest design question flagged rather than dodged: operator notes may contain internal-review texture not intended for the contractor. The correct resolution mirrors the write-off basis-quotation doctrine — the reason given to the affected party should be its own deliberate field (authored knowing it will be read), not a raw internal-note passthrough. For events where no contractor-facing reason exists, the emission plane must require one for adverse-class events — emission-time discipline, the same shape as dispute-reason-required.
3. Adverse-class events distinguished visually and narrated with consequence/avenue texture — what happened, what it means, what the contractor can do (re-apply, dispute, cure) — the corrective-narration triple at the lifecycle plane.

---

**Verdict**: adverse-action notice channel registered as substance-mortality third shape with adverse-action-compliance exposure; repair specification byte-scoped with contractor-facing-reason emission discipline as the core requirement; sequencing registered as pre-population urgent.
