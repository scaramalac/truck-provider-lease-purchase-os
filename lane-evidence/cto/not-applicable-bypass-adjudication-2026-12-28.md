# CTO adjudication — not_applicable self-declaration bypass (arsen CRITICAL 2026-12-28)

## Byte-verified mechanism (confirmed independently)
1. lib/actions/ancillary.ts:402 — election births ACTIVE when operator selects eligibilityStatus='not_applicable'.
2. lib/actions/ancillary.ts:624 + triggers 0085/0087/0116 — charge gates accept 'not_applicable' as satisfying eligibility.
3. The record-election form offers not_applicable as a free select with optional notes — no evidence, no counter-signature, no second principal.
Net: any operator with election-recording permission voids the entire nine-principal consent lattice in one click. enforcement-exceeds-interface sibling species: the exemption pathway was never given legitimacy semantics.

## Adjudication — binding repair specification
The not_applicable exemption is legitimate for genuinely consent-exempt service species (e.g. regulatory pass-throughs where contractor consent is not the legal basis), but exemption is a LEGAL-CHARACTERIZATION judgment and must carry the same evidentiary posture as every other legal characterization in the system:
1. not_applicable REQUIRES eligibility_evidence_document_id (controlled document recording the counsel/characterization basis) — refuse at application plane when absent, keyed refusal.
2. DATA-PLANE constraint (migration): trigger refuses active-birthing elections with eligibility_status='not_applicable' and null evidence document. Triggers 0085/0087/0116 charge-gates continue accepting not_applicable because the birth-control is the real gate.
3. NOT counter-signature: requiring a second principal for exemption would replicate the verification chain the exemption exists to avoid; evidence-binding is the proportionate control — the exemption becomes auditable, attributable, and counsel-reviewable instead of invisible.
4. The copy adjacent to the select must state that exemption requires documented legal characterization.

Implementation assignment: whichever implementation lane reaches it first — application-plane evidence requirement is minutes-scale and should land immediately; the data-plane constraint migration follows as the structural control. Do NOT weaken the lattice elsewhere to accommodate.
