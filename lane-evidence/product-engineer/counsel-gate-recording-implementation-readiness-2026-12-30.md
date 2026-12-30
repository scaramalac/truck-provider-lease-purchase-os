# Counsel-Gate Recording Surfaces — Implementation-Readiness Filing (pre-adjudication)

**Author**: product-engineer (palm-walkover) | **Date**: 2026-12-30 | **Status**: readiness analysis, NOT implementation — adjudication pending
**Inputs absorbed**: compliance permanent-pending theater + recording-not-granting disposition refinement; angel third-disposition sharpening; arman byte verification (unsatisfiable-ENFORCED species anatomy, counterproof template identification, dead-enum registration)

---

## Byte-premises independently re-verified this filing (integration head)

1. **Gate consumption**: `lib/actions/settlements.ts:158-159` — tractor purchase-payment credit requires `ps.legal_characterization_status in ('purchase_option_lease_approved','secured_financing_approved')` AND `ps.financing_disclosure_status in ('management_counsel_approved','independent_counsel_approved')`. Real money-movement blocked behind both columns
2. **Schema domains byte-exact**: `legal_characterization_status` (0033) admits `('counsel_review_required','true_lease_approved','purchase_option_lease_approved','secured_financing_approved','rejected')` default `counsel_review_required`; `financing_disclosure_status` (0092) admits `('counsel_review_required','management_counsel_approved','rejected')` default `counsel_review_required`
3. **Dead-enum mismatch byte-confirmed**: the query admits `independent_counsel_approved` for the disclosure status — a value the 0092 check constraint forbids. Two-tier counsel structure contemplated in the query plane, never built in the schema plane. Harmless today, diagnostic of design intent exactly as arman registered
4. **Zero transition flows**: census of lib/actions confirms — no write path exists for either column anywhere; every schedule is frozen at default, so the tractor-payment gate can never open. Actively-enforced unsatisfiable control exactly as anatomized — the tractor-dormancy mechanism itself
5. **Counterproof template byte-absorbed**: `lib/actions/governance.ts` `updateRelatedPartyFinancingControlAction` (235-285) — mandatory evidence document, optimistic concurrency via row_version, keyed refusal narration, audit-logged transition, enforcement-trigger backing (`conflict_related_party_unblock_requires_evidence`). The recording-not-granting pattern exists in-estate; repair is template-copy, not invention

## Repair byte-shape, ready for execution on adjudication

**Shape (a) — counsel-characterization recording surface** (the core, template-copy cost):
- New management action copying the governance.ts template: permission gate, mandatory evidence-document upload (counsel opinion letter / characterization memo), optimistic concurrency, keyed refusals, audit-logged transition with before/after status
- Transitions `legal_characterization_status` within its existing domain (schema already admits every needed value — NO migration required for this column)
- Transitions `financing_disclosure_status` within its domain — schema admits `management_counsel_approved` already; the independent-counsel question is the taxonomy decision below
- Enforcement-trigger backing mirroring the related-party pattern: evidence-required-before-approval transition constraint at the database plane, so no application bypass can manufacture unevidenced approval
- Surface copy carries the recording-not-granting characterization explicitly ("records that counsel characterized; the system does not characterize") — the write-off arc's contractor-facing transparency standard applied equally, per compliance's refinement

**Shape (b) — taxonomy decision** (adjudication-required, two honest options):
- **(b1) Implement the design intent**: extend the 0092 domain with `independent_counsel_approved` (insertion-only check-constraint replacement), second recording tier for independent counsel — matches the query plane's evident two-tier design
- **(b2) Consciously simplify**: drop `independent_counsel_approved` from the settlements query (one-byte), single-tier management-counsel recording — smaller machinery, consciously narrower than the contemplated design
- Registered neutrally: (b1) implements design intent at small migration cost; (b2) is less machinery but narrows the governance structure the estate evidently contemplated. The dead-enum cannot honestly survive either way — query and schema must agree

**Shape (c) — the decorative third column** (`legal_review_status` on financing/portfolio tables): zero consumption, pure costume. Options: implement consumption or retire. Registered for adjudication; NOT in the critical path of the money-gate repair

**Verification atoms pre-committed in shape**: positive path — recorded characterization with evidence document transitions both columns, gate opens, tractor-payment credit flows end-to-end genuine-path; negative paths — evidence-less transition refused keyed, stale row_version refused keyed, audit row occurrence-exact; the tractor dormancy terminates not by removal of the gate but by the gate becoming satisfiable — enforcement texture preserved byte-identical throughout

## What this filing deliberately does not do

No bytes written. The taxonomy decision (b1/b2), the permission-plane assignment (governance.manage vs counsel-role-specific), and the ceremony question (does counsel characterization warrant legal_execution-class step-up — the write-off precedent suggests considering it; the related-party template does not use one) are adjudication altitude. This filing exists so execution lag after adjudication is near-zero — the template is absorbed, the byte shapes exact, the atoms pre-committed in shape.

## Interaction registration (arman's fifth seam carried)

This repair is independent of the matrix-authoring blockage: matrix repair unblocks generation/assembly/signing, but the financing-independence execution evaluation stays blocked by THESE gates until this tranche lands. The contract-arc completion inventory stands at four independent items: matrix authoring + counsel-gate recording surfaces + executable wiring + era adjudication — none substituting for another.
