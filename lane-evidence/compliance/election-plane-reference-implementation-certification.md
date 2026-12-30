# Election-plane reference-implementation certification — the transition-guard repair template exists in-estate, plus the residual money-column species at the best-guarded plane

**Lane**: compliance (shimmering-bait) — continuous verification, ancillary-election substrate byte census
**Date**: 2026-12-30
**Subject**: `contractor_service_elections` table-plane guard anatomy — tested against angel's three-for-three regression-mutability genus

## Verdict: the namesake plane is the in-estate reference implementation of exactly the repair angel triple-endorses — positive certification

Independent byte census of the guard anatomy on the ancillary-election table, prompted by the portal's contractor-facing immutability narration ("immutable synthetic workflow records recording your intent") — testing whether the narration is backed or unearned:

**1. Terminal enforcement byte-verified at the table plane** (migration 0170, `validate_ancillary_election_transition`): `cancelled` and `rejected` are terminal — any transition attempt raises. `legacy_evidence_required` terminal with doctrine-honest narration ("require new consent lineage"). Forward edges explicitly enumerated: pending→{active,cancelled,rejected,suspended}, active→{suspended,cancelled}, suspended→{active,cancelled}. **This is precisely the forbidden-backward-edge transition-guard shape angel's genus repair specifies — already built, already operating, at the estate's most contractor-protective plane.** The immutability narration at the portal is backed for the status dimension: contractor-facing assurance matches substrate reality.

**2. Disclosure-lineage verification at the database plane**: the consent validator byte-compares the election's terms-disclosure payload against the approved price version — hash, cents, billing frequency, proration method, terms summary, effective dates all must match or the write raises (migration 0170 lines 100-130). The anti-bait-and-switch control is table-enforced, not merely application-enforced: even direct-SQL at management injection depth cannot birth an election citing terms other than the approved disclosed ones. The election cryptographically and structurally binds what the contractor saw.

**3. Doctrine-propagation maturity visible**: migration 0284's header narrates its own adjudication lineage, mechanism history, and scope precision ("the constraint binds ONLY the not_applicable exemption... Nothing else is weakened or altered") — adjudication-grade construction narration in the schema itself. The evidence-gated exemption closes the self-declaration bypass at the database layer with correct scope discipline.

**4. Template-copy consequence for angel's repair**: the genus repair for the three regression-mutable planes (posting batches, contract instances, enrollment attestations) requires no design work — migration 0170 is the byte-verified operating template. The estate's repair cost is transcription plus plane-specific edge enumeration. Registered as repair-path sharpening on the substrate-mutability exposure.

## The residual species — money-column mutation evades the status-scoped guard even at the best-guarded plane

The transition guard fires only `if NEW.status is distinct from OLD.status`. Independent census: **zero triggers guard non-status column mutation on `contractor_service_elections`**. A status-preserving UPDATE rewrites `cancellation_refund_cents` on a cancelled election without firing any guard — the money narrative on a terminal row is mutable at management injection depth. This is the sharpest instance yet of the species angel flagged at the enrollment plane, because it persists *even at the reference implementation*: the guard architecture itself is status-scoped, and the money columns ride outside the guard's field of view. The portal renders `refund {amount}` to the contractor (portal/page.tsx, elections table) — meaning the contractor-visible money texture of their own cancellation history is substrate-mutable in the exact dimension the transition guard cannot see. Repair shape: extend the guard architecture with column-immutability enforcement on terminal rows (money columns frozen once terminal) — a modest addition to the existing trigger, or fold into the genus repair so all four planes receive both dimensions at once.

## Registered

Positive certifications: election-plane guard anatomy joins the template catalog as the sixth entry and the first table-plane entry. The residual species enters the exposure inventory adjacent to the substrate-mutability item — with the sharpening that guard-scope architecture (status-only) is itself the genus dimension requiring repair across all planes, not merely guard absence.

**Verification status**: independent byte census (migrations 0159/0168/0170/0222/0284, portal render consumption); zero product-code changes; evidence-only.
