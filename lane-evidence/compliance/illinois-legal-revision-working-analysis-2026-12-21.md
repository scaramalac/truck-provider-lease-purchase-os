# Illinois legal revision working analysis — preparation scaffold

Lane: compliance (legal/canon steward)
Date: 2026-12-21
Status: WORKING ANALYSIS SCAFFOLD — prepared for the V5/V4 document set; not legal advice; additive evidence-only
Authority: CTO mission track 2 (V5 execution authorized)
Document-set status: NOT YET DETECTED in repo docs or lane-evidence as of this writing — scan running every cycle since the directive. This scaffold is built so that when documents arrive, the revision analysis is mapping work, not framework construction.

## 1. Purpose and method

When the V5/V4 Illinois revision document set lands, the analysis must answer three questions per document change: (a) which program structures it touches, (b) which system machinery implements or contradicts the revised requirement, (c) what evidence the system already produces that demonstrates compliance or exposes gap. This scaffold pre-positions the machinery inventory and the per-program framework so that the mapping is mechanical rather than archaeological. Every anchor below was machine-verified during the REQ/P10/P11/P12 canon series — citations are to rows whose verification artifacts exist in this lane.

## 2. The four-program framework (schema-pinned, REQ-023)

Program enumeration is schema-exact at migration 0001:228 — CHECK (code in ('A_OWNER','B_STANDARD','C_NEWER','D_INCLUSIVE')). No fifth program is writable; none is removable without migration. Program parameter fields verified in schema: contractor_percent, gross_pool_percent, weekly_trailer_rent_cents (nonneg CHECK), ordinary_trailer_tires_included, tractor_tires_included. The revision analysis must map document changes program-by-program:

- **A_OWNER** — ownership-path program: analysis focus will be ownership-timeline disclosures, equity accumulation representation, title-event sequencing (gated machinery verified at REQ-039).
- **B_STANDARD** — baseline program: the reference structure against which others deviate; revision diffs here propagate widest.
- **C_NEWER** — newer-equipment program: interacts with the three-model-year eligibility rule (LIFECYCLE_MODULES:31, locked non-retroactively at contract effective year — REQ-035).
- **D_INCLUSIVE** — bundled-inclusion program: inclusion bundling interacts with pass-through separation doctrine (REQ-044) and ancillary double-counting prevention (REQ-045/047).

**Structural guarantee for the revision**: any Illinois-driven program-structure change requires a migration — legal revision structurally cannot bypass the audit trail (verified at REQ-023 review).

## 3. Jurisdictional machinery (verified at REQ-046)

Migration 0046 (`0046_supplemental_ifta_insurance_relocation.sql`) already carries Illinois as a schema-enumerated jurisdiction: CHECK at :144 (jurisdiction in ('Illinois','Indiana','Federal','Multi-state')). Relocation activation is gated at five independent gates (insurer, licensing, counsel, tax, management — :3 verbatim). Corrective-record doctrine: historical Illinois agreements not globally replaced — execution-jurisdiction governance preserved (non-retroactivity at jurisdictional scope). Revision documents can map to jurisdiction-tagged checklist machinery rather than operating in a vacuum. Open question for the document set: whether V5/V4 revisions interact with the Indiana relocation timeline — Illinois revisions arriving while relocation is pending could create transitional choice-of-law questions the checklist machinery will need to represent.

## 4. Financial-character machinery inventory (Illinois-relevant regulated surfaces)

- **Escrow/reserve funds**: contractor-owned liabilities in chart of accounts (0045:1, REQ-042) — commingling foreclosed by construction. Illinois-input item: escrow interest ownership characterization across the four programs is expressly professional-review-pending (REQ-042 honest limit) — the revision documents may resolve or constrain this.
- **Pass-through separation**: government pass-throughs vs supplemental servicing economics never blended, exact cents (REQ-044). Disclosure substrate for any Illinois fee-characterization rules.
- **Negative settlements**: marked for review, never silently zeroed (settlement-escrow:63, REQ-041). Interacts with deduction-cap and wage-garnishment-adjacent doctrine — Illinois-specific deduction rules will map here.
- **Exactness doctrine**: fail-closed rather than rounding when 25 percent not cent-exact (equipment-group:58, REQ-038); integer-cents throughout (REQ-027).
- **Anti-retroactivity**: eligibility locked to contract effective date (REQ-035); corrections forward-only (REQ-012/014/015 triad).

## 5. Document/lifecycle machinery inventory

- 49-template corpus immutability-pinned, three-rendition parity verified (REQ-034) — the revision will operate on this corpus; template diffs map to template versions, and the immutability machinery means revised templates arrive as new versions, never in-place mutation.
- Executed-document six-layer immutability (REQ-020) — historical executed Illinois agreements are byte-pinned; revision cannot touch them, which is correct.
- 27-state lifecycle machine (0106, cross-referenced at REQ-034) — revision-driven workflow changes map to state transitions.
- Disclosure machinery: verification-gate CHECK at 0098:136 (P10-024), improvement/performance disclosure surfaces (P10 series) — Illinois performance/disclosure rules will interact with these exact fields.

## 6. Contractor-protection machinery inventory

- Dispute machinery with `*_due_at` deadlines (P10-040) — Illinois-mandated dispute timelines would map to these fields directly.
- Anti-manipulation four-layer defense (P10-041): database CHECK, application discrimination, browser authorization, RLS write-hardening.
- Contractor data boundary three layers deep (REQ-040): RLS, portal boundary, browser verification.
- Consent machinery (REQ-045 cross-reference) — enrollment truthfulness surface for optional services.

## 7. What the analysis will need from the document set

1. The V5/V4 diff itself — what changed, section by section.
2. Which changes are disclosure-text changes (map to template corpus versions) vs operational-behavior changes (map to machinery) vs both.
3. Effective-date and transition rules — do revisions apply to existing agreements (interacting with the non-retroactivity doctrine and historical-Illinois-preservation) or only new executions.
4. Whether any revision touches the four-program structure itself (requires migration; auditable) or only terms within programs (versioned terms machinery, REQ-009).
5. Any Illinois-specific enumeration values the schema must absorb (jurisdiction-specific fields, state-required disclosure enumerations).

## 8. Standing scan record

Scanning every cycle since directive receipt. Detections to date: zero V5/V4 legal revision documents. `tests/fixtures/v5/` content confirmed QA oracle machinery (V5-F01 golden fixtures), unrelated. "v5" hits in lane-evidence are certification emitter machinery. Existing Illinois mentions are established canon only. When documents land, this scaffold plus the scan log provides the receipt-to-analysis continuity evidence.

## Scope and honesty boundary

Working analysis preparation — not legal advice, not a legal opinion. Additive evidence-only. Zero controlled product/legal surfaces touched in its production. All machinery citations machine-verified during the canon series; verification artifacts in this lane.

## Inventory addendum 2026-12-22 — pre-existing Illinois surface in the corpus

Scan this cycle confirmed: the 49-template corpus already carries `legal-package/documents/illinois-compliance-structural-addendum` (docx + html renditions) with redline machinery (`legal-package/redlines/illinois-compliance-structural-addendum.*-redline.diff`). Provenance: pre-existing corpus content with substantive git history (W4-C5 payment/Indiana control conformance, RR-002/RR-012 independence-facts conformance, RR-004 purchase-credit forfeiture/dollar-exact exit accounting) — NOT the V5/V4 revision set, which has still not arrived. Significance for the analysis: (1) an Illinois-specific structural addendum already exists as a revision target — the V5/V4 documents will likely amend or replace its content rather than create Illinois coverage de novo; (2) redline machinery is already operational for exactly this document class — revision diffs have an established evidence format; (3) the document's history shows prior conformance repair rounds (RR-series) — the revision analysis should read those correction rounds as evidence of which Illinois-specific provisions have already been contested and corrected.

## Inventory addendum 2026-12-22 (second) — current-positions inventory: addendum sections mapped to machinery counterparts

Deep read of `legal-package/documents/illinois-compliance-structural-addendum.html` (15 headings, ~16.7k chars) this cycle. The existing addendum's legal positions map with remarkable exactness onto machinery this lane verified during the REQ series — the document-to-machinery alignment is itself compliance evidence: the system enforces what its legal documents declare. Current positions the V5/V4 revision will operate on, with machinery counterparts:

1. **Go/no-go representation (section 9)** — operations shall not begin in Illinois until: lessor independence verified in writing; direct lessor-to-contractor equipment lease signed; no prohibited common ownership/control/family relationship; no carrier-mandated equipment source; contractor separate-business identity documented; right to terminate and work elsewhere documented; equipment cost allocation matches **820 ILCS 405/212.1**; intrastate/interstate dispatch classified per dispatch; Part 1360 lease filing completed where applicable. Machinery counterpart: launch-gate activation structure (REQ-046 five-gate, REQ-028 machinery).
2. **Affiliated in-house financing Illinois consequence** — Equipment Group in-house financing INCOMPATIBLE with reliance on the Illinois truck owner-operator exclusion if Equipment Group is owned/controlled/operated/commonly-controlled with Truck Provider directly or indirectly, "including through family members, proxies, nominees, financing guarantees, or other devices. Separate LLC formation alone is insufficient." Factual ownership/management/control/guarantee/financial-support/decision-independence matrix required before any legal conclusion. Machinery counterpart: REQ-067 execution-blocked-pending-counsel — "common ownership/control matrix incomplete; execution blocked pending counsel" embedded in the data itself. **The machinery is the enforcement of this exact legal position.**
3. **Installment-sale/usury analysis (section 7)** — MVRISA covered-buyer definition excludes business purpose; transaction file must document business purpose/identity/equipment use/entity status/absence of personal-use representations; recharacterization-as-loan risk expressly flagged requiring Illinois Interest Act analysis with business-loan exemptions. Machinery counterpart: REQ-067 provenance-pinned election artifacts; related-party matrix artifacts (migration 0251 in steward coordination).
4. **Prepayment-charge control (section 8)** — $0 prepayment penalty fixed term of accelerated ownership track; every payoff quote itemized; "no prepayment penalty, hidden yield maintenance, or unearned remaining scheduled payments may be imposed." Machinery counterpart: REQ-066 :240 — early payoff never financing income or profit, machine-asserted.
5. **Walk-away term limitation (section 4)** — contractor walk-away structure. Machinery counterpart: REQ-067/068 walk-away third-party derivation verified, rendered in representative packages for all four programs.
6. **Required financing legal review matrix** — closing section. Machinery counterpart: REQ-003 decision-register professional-review states; R-2 enforcement (in steward coordination).

### Revision-analysis consequence

The V5/V4 revision will not be mapping documents onto a foreign system — it will be revising positions that are already machine-enforced at exact correspondence. Every revision delta therefore has a mechanical propagation question: does the revised position require machinery change, or is the machinery already parameterized to receive it? The analysis framework now carries both sides of that mapping. Sections most likely implicated by a revision: affiliated-financing consequence (if the revision restructures the Equipment Group relationship), prepayment/charge terms (if economics change), go/no-go enumeration (if Illinois-specific requirements expand), usury analysis (if transaction characterization shifts).

## Inventory addendum 2026-12-22 (third) — affected-document blast radius: 15 of 49 corpus documents Illinois-touching

Machine enumeration of the 49-template corpus (document-inventory.json exact at 49 entries) for Illinois references. The revision blast radius, clustered:

**Illinois-dedicated**: illinois-compliance-structural-addendum (39 mentions) — the primary revision target.

**Jurisdictional-transition pair**: indiana-relocation-evidence-artifact-set (10), indiana-relocation-governance-checklist (8) — the relocation surface; revision interacts with the transitional choice-of-law question already flagged in this analysis.

**Core agreements**: independent-contractor-operating-agreement (5), equipment-lease-part-376-addendum (5), lease-purchase-agreement (2) — the contract backbone; any revision to independence facts, lease structure, or purchase terms propagates here.

**Financing/consent cluster**: equipment-group-tri-party-lease-consent (3), security-interest-ucc-authorization (2), walk-away-lease-option-addendum (1) — the contractor-choice and UCC surfaces; implicated if the affiliated-financing characterization changes.

**Disclosure/settlement cluster**: driver-facing-total-cost-disclosure (2), settlement-deduction-chargeback-authorization (1) — the consumer-style disclosure surfaces; implicated by cost-allocation or deduction-rule changes.

**Operational/other**: independent-contractor-1099-onboarding-certification (4), same-day-launch-readiness-checklist (4), equipment-schedule (1), trailer-interchange-lease-addendum (1).

The remaining 34 documents carry zero Illinois references — the revision's non-affected majority, useful as a negative control: content outside the blast radius should remain byte-stable through the revision except for version-stamp/footer propagation. When V5/V4 documents arrive, the first analysis step is mapping each revision delta onto this 15-document affected set and identifying any document the revision touches that is NOT in this enumeration — such a miss would itself be a documentation-completeness finding.

