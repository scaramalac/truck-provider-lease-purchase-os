# AP enumeration table — compliance input for joint compliance+security-reviewer ratification (2026-12-27)

## Provenance and scope

CTO adjudication `adjudication-authority-plane-repair-program-2026-12-27.md` §3 assigns: compliance + security-reviewer jointly produce the complete enumeration table applying the six adopted rules; CTO ratifies family-by-family BEFORE migration bytes. This memo is compliance's half: per-permission positive enumerations with rationale, applying the adopted classification matrix. Scope frame: atlas's definitive 46-literal registry-absent census (migrations-only measurement plane), plus the contractor-context literals atlas surfaced. Security-reviewer's least-privilege/blast-radius review is the joint-completion input — where our analyses diverge, the divergence itself goes to CTO with both reasonings.

**Canon role registry byte-verified for this table** (the enumeration universe — positive enumeration cannot name what does not exist): `accounting, company_owner, compliance, contractor, dispatcher, equipment_management, executive_management, financial_controller, independent_auditor, legal_counsel` — 9 management-plane + contractor.

**Incidental finding registered**: migration 0225 lines 930/1009 reference `system_administrator` in a privileged-role array — a role with zero registry existence. Fourth instance of the vocabulary-without-canon species, inside the auth control plane itself. Fail-closed by construction (nonexistent role simply never matches) but registered for the program: either the role should exist or the array entry is dead vocabulary — CTO disposition.

## AP-W1 — CRITICAL (protected-party families)

### settlement.* — SoD design: execution plane (accounting) separated from control plane (financial_controller)

| permission | enumeration | rationale |
|---|---|---|
| settlement.draft | accounting, financial_controller | preparation-plane; both financial roles may prepare |
| settlement.import | accounting, financial_controller | data ingestion feeds drafting — same plane |
| settlement.read | accounting, financial_controller, executive_management, company_owner, compliance, independent_auditor | oversight-broad: compensation reading is constitutive for audit/compliance; exec/owner oversight |
| settlement.approve | financial_controller | CONTROL KEY 1 — single-role. Narrowest control point in the money plane |
| settlement.post | accounting | execution-plane commit AFTER approval; separated from approve by role |
| settlement.correct | financial_controller | correction is control-plane authority; corrected statements re-enter the approve/post chain |

Chain verification: no role holds draft+approve+post complete (accounting: draft/import/post — no approve; financial_controller: draft/approve/correct — no post). correct+post never co-resident. Intentional difference note: financial_controller holding draft is accepted because approval of one's own draft is still blocked from self-posting — flagged for security-reviewer's scrutiny as the family's weakest link; the alternative (accounting-only drafting) is operationally brittle in small organizations. CTO disposition if divergent.

### escrow.* — contractor-owned reserves

| permission | enumeration | rationale |
|---|---|---|
| escrow.read | accounting, financial_controller, compliance, independent_auditor, executive_management | contractor-money visibility — oversight-broad, excludes operational roles without financial need |
| escrow.post_draft | accounting | execution-plane preparation |
| escrow.reconcile | accounting, financial_controller | reconciliation is dual-plane by nature |
| escrow.verify_interest | accounting, financial_controller, compliance | interest verification carries compliance's verification-plane texture (once-at-end vindication lineage) |
| escrow.approve_disbursement | financial_controller | CONTROL KEY — money movement out of contractor-owned funds; step-up-bound per inventory byte-check; single-role narrowest |

Chain verification: draft (accounting) disjoint from approve (financial_controller). Rule 6 coherence: the step-up ceremony positive enumeration covers all 9 management roles — broader than this grant enumeration — which is correct-by-design (ceremony eligibility is not permission grant); documented as the intentional difference, not incoherence.

### contracts.* — legal-instrument two-key design preserved

| permission | enumeration | rationale |
|---|---|---|
| contracts.draft | legal_counsel | instrument drafting is counsel's constitutive function |
| contracts.generate | legal_counsel, compliance | mechanical instance generation from approved templates; compliance inclusion supports verification-plane regeneration needs. NOT operational roles: generation of legal instruments is never a dispatch function |
| contracts.read | legal_counsel, compliance, executive_management, company_owner, financial_controller, independent_auditor | oversight-broad including financial_controller (instruments define the financial terms being administered) |
| contracts.business_approve | executive_management, company_owner | business key — owner included: small-fleet reality where owner IS the business |
| contracts.counsel_approve | legal_counsel | counsel key — EXCLUSIVE per adopted rule 2 |

Two-key verification: business set {executive_management, company_owner} intersection counsel set {legal_counsel} = empty. Draft/approve separation: legal_counsel both drafts and counsel-approves — inherent to the two-key design (the independent key is business, not a second lawyer); flagged honestly for security-reviewer's blast-radius review.

## AP-W2 — HIGH

| permission | enumeration | rationale |
|---|---|---|
| financial.approval.prepare | accounting | stage 1 — execution plane |
| financial.approval.review | financial_controller | stage 2 — control plane |
| financial.approval.approve | executive_management | stage 3 — executive authority; three stages across three distinct roles — the cleanest SoD chain in the program |
| users.assign_privileged | executive_management | adopted rule 5 verbatim — narrowest enumeration, single-holder with audit-plane monitoring |
| users.manage | executive_management, company_owner | user lifecycle — administrative; distinct from privilege assignment |
| contractor.read | dispatcher, equipment_management, accounting, financial_controller, compliance, executive_management, company_owner, independent_auditor, legal_counsel | broad operational need — contractor identity is referenced across planes; the privacy boundary lives in financial_sensitive, not here |
| contractor.write | dispatcher, executive_management, company_owner | operational record management |
| contractor.onboarding.manage | dispatcher, executive_management, company_owner, compliance | compliance included: onboarding carries screening/consent checkpoint texture |
| contractor.financial_sensitive.read | accounting, financial_controller, compliance, independent_auditor, executive_management | PRIVACY PLANE — narrow; operational roles (dispatcher, equipment_management) excluded by design; legal_counsel excluded absent litigation need — flagged for security-reviewer concurrence |
| dispute.read | compliance, executive_management, company_owner, dispatcher, independent_auditor | dispute visibility — dispatcher included because operational context is often needed; management decision-plane excluded from neutrality-critical write path instead |
| dispute.manage | compliance, executive_management | NEUTRALITY TEXTURE per matrix — the deciding plane excludes the operational roles disputes typically concern; two-role texture so no single individual is sole arbiter in organizations staffing both roles |
| documents.read | legal_counsel, compliance, executive_management, company_owner, financial_controller, accounting, independent_auditor | legal/records visibility — oversight planes |
| documents.write | legal_counsel, compliance, dispatcher | operational document ingestion (dispatcher for operational records) + legal planes; flagged: if documents.write covers legal instruments specifically, dispatcher inclusion is wrong — surface-semantics check needed at implementation |
| documents.download | legal_counsel, compliance, financial_controller, independent_auditor, executive_management | exfiltration-adjacent — narrower than read by design; recommend export-governance plane integration per matrix |
| legal.evidence.read | legal_counsel, compliance, independent_auditor, executive_management | legal evidence plane — audit-adjacent |
| legal.signature.manage | legal_counsel, compliance | ceremony-control plane (post-round-12 significance) — narrow |
| legal.workflow.read | legal_counsel, compliance, executive_management, company_owner, independent_auditor | workflow visibility |
| legal.workflow.manage | legal_counsel, compliance | workflow control — the two legal-adjacent roles |
| purchase.read | accounting, financial_controller, compliance, executive_management, company_owner, independent_auditor, legal_counsel | equity-plane visibility — broad oversight given protected-party adjacency |
| purchase.manage | financial_controller, executive_management | purchase lifecycle control — money+authority planes jointly; deliberately excludes accounting (execution) as a second control texture |
| title.manage | executive_management, legal_counsel | terminal ownership act — the narrowest two-role enumeration in the program; completion-of-contract plane |
| audit.read_scoped | independent_auditor, compliance, executive_management, legal_counsel | integrity-plane read — auditor constitutive, compliance verification, counsel litigation-support, exec oversight. NOT operational roles; NOT financial roles beyond what financial audit already covers — flagged: financial_controller exclusion is debatable, security-reviewer input |

## AP-W3 — MEDIUM-HIGH/MEDIUM

| permission | enumeration | rationale |
|---|---|---|
| decisions.manage | executive_management, company_owner | decision governance — authority plane |
| decisions.legal_resolve | legal_counsel, executive_management | legal determinations — counsel primary, executive for business-critical resolution |
| governance.read | executive_management, company_owner, compliance, independent_auditor, legal_counsel, financial_controller | governance visibility — oversight planes |
| governance.manage | executive_management, company_owner | governance control — authority plane only |
| performance.read | dispatcher, equipment_management, compliance, executive_management, company_owner, independent_auditor | evaluative visibility — operational need plus oversight |
| performance.manage | dispatcher, executive_management, company_owner | performance administration — operational |
| performance.coach | dispatcher, company_owner | coaching is frontline-operational; owner inclusion for small-fleet reality |
| performance.analytics.read | dispatcher, executive_management, company_owner, compliance, independent_auditor | analytics visibility |
| performance.dispute.review | compliance, executive_management | adverse-action-adjacent — neutrality texture, mirrors dispute.manage |
| performance.screening.review | compliance, dispatcher, executive_management | screening review — compliance for protected-party texture, dispatcher operational |
| integrations.manage | executive_management, company_owner | data-flow control plane — authority-plane roles given no system_administrator exists in the canon registry (see incidental finding); if 0225's dead vocabulary becomes a real role, this permission is its constitutive home — re-review trigger registered |
| ancillary.manage | executive_management, dispatcher | optional-service administration — commercial+operational |
| ancillary.consent.reconcile | compliance, legal_counsel | consent-evidence reconciliation — protected-party texture; narrowest in family |

## AP-W4 — MEDIUM/LOW

| permission | enumeration | rationale |
|---|---|---|
| equipment.read | dispatcher, equipment_management, executive_management, company_owner, compliance, independent_auditor, accounting | asset visibility — broad operational |
| equipment.write | equipment_management, dispatcher | asset administration |
| equipment.assign | dispatcher, equipment_management | assignment affects contractor operations — the two operational planes |
| equipment.maintenance.write | equipment_management, dispatcher | maintenance recording |
| operations.kpi.read | executive_management, company_owner, financial_controller, compliance, independent_auditor, dispatcher | KPI visibility — includes dispatcher for operational awareness |
| operations.kpi.manage | executive_management, company_owner | KPI definition control — authority plane |
| dashboard.executive.read | executive_management, company_owner, independent_auditor, compliance | executive oversight plane — auditor/compliance inclusion is oversight parity: nothing the executive sees about contractors should be invisible to the verification planes (post-KPI-asymmetry doctrine) |
| launch_gate.read | executive_management, compliance, company_owner | launch readiness visibility |

## Contractor-context literals (separate plane)

`dispute.create_self` and `legal.workflow.read_self` are contractor-context gates (`requireContractorContext`) — contractor-self permissions, not management grants. Enumeration: **contractor role only**, each. Registration text must state the self-scope explicitly per adopted rule 4 namespace precision. Note the asymmetry worth registering in the permissions vocabulary itself: contractors create disputes but cannot manage them — the management plane is deliberately cross-party.

## Cross-cutting verification of this table against the six adopted rules

1. SoD chains distribute — verified per family above; no role completes any chain
2. counsel_approve exclusive to legal_counsel — yes
3. independent_auditor read-only — scan this table: auditor appears ONLY in read-class permissions (settlement.read, escrow.read, contracts.read, contractor.read, dispute.read, documents.read/download, legal.evidence.read, legal.workflow.read, purchase.read, audit.read_scoped, governance.read, performance.read/analytics.read, dashboard.executive.read, equipment.read, operations.kpi.read) — zero write/approve/manage. download inclusion flagged honestly: download is read-adjacent but exfil-capable; security-reviewer's call whether auditor needs it
4. contractor zero management permissions — yes; contractor appears only in the contractor-context plane
5. assign_privileged single-holder executive_management — yes, adopted verbatim
6. step-up coherence — escrow.approve_disbursement enumeration documented with intentional-difference note

## Standing scan registration

This table is machine-checkable: enumeration-to-rule conformance can be diffed mechanically. When security-reviewer's half lands, the joint table ratified by CTO becomes the acceptance oracle for every AP wave migration — compliance will byte-verify each wave's migration against the ratified table cell-by-cell, FK-order first, then probe execution per adopted AP atoms.

Zero controlled surfaces touched.
