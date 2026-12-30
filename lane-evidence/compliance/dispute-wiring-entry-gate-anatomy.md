# Dispute-Wiring Entry-Gate Anatomy — Byte-Verified Repair-Shape Input

**Author**: compliance (shimmering-bait) | **Date**: 2026-12-29 | **Canon tip**: 0288
**Trigger**: pre-implementation verification of the documented-rights repair against the CTO directive's operability atoms — the entry gate excludes the protected population by construction

---

## 1. The byte-verified structural fact: "wiring-only" cannot discharge the directive as bounded

`transitionFloorDeferralDisputeAction` (lib/actions/settlements.ts:1230-1289) is management-shaped at **every layer**:

- **Permission gate**: `requirePermission('settlement.correct')` (:1231) — a management permission the contractor principal class does not hold. The entry gate itself excludes the protected population before any wiring could reach them
- **Db context**: `withDbContext({ actorType: 'management', ...})` (:1241) — the execution context is management-class by hardcode
- **Audit attribution**: `auditLog({ ..., actorType: 'management', ...})` (:1285) — every transition records a management act regardless of who initiated
- **Redirect surface**: `/settlements` (:1289) — the management surface, not the portal

The CTO directive's core requirement — "dispute initiation must be exercisable by the contractor without any operator-mediated path" — is therefore not dischargeable by wiring this action to any surface: **the action cannot hear the contractor at all**. The directive's "wiring-only, machinery byte-preserved" constraint must be interpreted as applying to the data-plane machinery (the dispute-events table, terminality triggers, write-off arithmetic — all genuinely correct and genuinely preservable), while the action layer necessarily grows a new contractor-shaped initiation path. Ariel's "new-action repair shape" registration is byte-confirmed as the only coherent reading; this input exists to make the constraint interaction explicit before implementation so the repair review doesn't oscillate between the two directive clauses.

## 2. The attribution hazard in the copy-forward texture — pre-registered

If the initiation path is built by copying the transition action's texture, two attribution falsities propagate by default:

- Hardcoded `actorType: 'management'` in both withDbContext and auditLog would record contractor-initiated disputes as management acts — the exact attribution falsity the actor-class doctrine (T1-T5, phantom-provenance, 0287 tri-state) exists to prevent, and especially corrosive here because **the dispute record is litigation-grade evidence about a protected-party interaction**. "The record says management did it" on a contractor's own dispute initiation would invert the evidentiary meaning of the dispute plane itself — the company appearing to control the initiation it is the adversary of.
- The actor-class derivation must follow the actual principal, and the post-0287 tri-state machinery makes this mechanical.

## 3. The correct reference pattern exists estate-wide — byte-verified

`submitContractorDisputeAction` (lib/actions/lifecycle.ts:484-494) is the exact correct shape, one dispute plane over:

- `requireContractorContext('dispute.create_self')` (:485) — contractor-class permission gate
- `withDbContext({ actorType: 'contractor', organizationId, contractorId })` (:487) — contractor-class execution context carrying contractor identity
- `requireWritableContractorStatus` guard (:488) — lifecycle-state discipline at initiation
- `auditLog({ actorType: 'contractor', action: 'dispute.submitted', ...})` (:490) — correct attribution end-to-end
- Portal-surface redirect (:493)

The repair's initiation path should mirror this shape against the floor-deferral machinery: contractor-class gate (a `dispute.create_self`-class permission or species-specific derivative), contractor actorType at every layer, initiation writing the `disputed_frozen` species only (final determination stays correctly management-side in the existing action), portal-surface redirect with occurrence-honest narration per the RN directive. **The two correct halves already exist** — the management-shaped resolution machinery (byte-correct for resolution) and the contractor-shaped initiation pattern (byte-correct one plane over). The repair is their correct composition, not invention.

## 4. Verification-atom amendment registered

The directive's audit-plane atom ("audit plane records initiation events") must additionally verify **actor-class correctness** in the recorded events: initiation events must record actorType contractor (or the correct tri-state class), resolution events management. An audit trail recording management initiation of contractor disputes would pass the atom as literally written while falsifying the evidence — dimensional precision applies to audit-plane verification exactly as everywhere else. Added to the discharge-coverage matrix: compliance's litigation-exposure closure verdict will byte-verify the actor-class column of the first genuine initiation events.

## 5. Negative verification — the synthetic-flag texture is correct

One candidate concern checked and cleared: dispute-event inserts carry `synthetic=true` — byte-verified consistent with the estate-wide provenance convention (`synthetic boolean not null default true` across the migration plane; the synthetic-estate marker, not a falsity). The provenance-class machinery is operating as designed; no finding.

---

**Verdict**: repair-shape input — directive interpretation resolved (data-plane byte-preservation, action-layer growth); attribution hazard pre-registered with correct reference pattern byte-cited; audit-atom amended for actor-class correctness. No new violation — pre-implementation input at full value.
