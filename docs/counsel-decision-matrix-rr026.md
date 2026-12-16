# RR-026 Counsel Decision Matrix

Status: consolidated counsel-review decision matrix  
Lane: ATLAS specification/docs  
Date: 2026-12-15  
Primary inputs: `legal-package/legal-document-assessments.json`; `build/legal-validation.json`; `lane-evidence/gino/counsel-package-c1-c7.md`; `lane-evidence/gino/equity-forfeiture-tension-analysis.md`; related Gino verification notes  
Boundary: engineering/compliance consolidation only. This is not legal advice, not attorney work product by itself, and not a substitute for review by licensed transportation, equipment-finance, employment, tax, insurance, and UCC counsel.

## 1. Executive use

Every document in the current legal package remains execution-blocked and counsel-review-required. The purpose of this matrix is to give counsel a single decision surface: what must be decided, which facts are required, which documents are affected, what decision options exist, and what implementation artifact must change after the decision.

Current machine validation facts from `build/legal-validation.json`:

- status: `pass_with_execution_blockers`;
- generated at: `2026-12-15T18:31:53.237Z`;
- legal-package inventory rows: 49 documents;
- management-decision rows: 185;
- all 49 rows are `execution_blocked=true`;
- all 49 rows are `counsel_review_required=true`;
- 166 explicit `BUSINESS INPUT REQUIRED` markers and 458 blank/transaction-field markers remain;
- validation errors: none; warnings: none;
- validation boundary: automated consistency and drafting-hygiene validation only, not attorney approval.

Assessment coverage caveat: `legal-package/legal-document-assessments.json` contains detailed assessments for TP-LP-001 through TP-LP-032 only (32 rows). TP-LP-033 through TP-LP-049 are present in the validated inventory but lack the same detailed assessment rows. That remains a clause-by-clause assessment gap, not evidence of safety. Section 4A now supplies a document-text-grounded counsel-question bridge for those 17 rows so the decision surface is complete, but counsel must still review the actual documents directly or the formal assessment input should be extended before execution.

## 2. Top-priority counsel agenda

### CDM-001 — TOP ITEM: FMCSA equity-capture / total purchase-credit forfeiture

**Priority:** P0-top. **Decision owner:** transportation/equipment-finance counsel plus owner. **Affected documents:** TP-LP-003, TP-LP-017, TP-LP-019, TP-LP-020, TP-LP-024, TP-LP-032, TP-LP-038, TP-LP-039, TP-LP-041; settlement and purchase-credit ledger machinery.

**Question presented:** Can the program enforce total forfeiture of all accrued purchase credits on walk-away, voluntary termination, or uncured default while also representing that ownership-track payments build a genuine path to ownership? If not, what mechanical reconciliation is required?

**Why this is first:** Gino's analysis identifies an inherent tension between binding owner decisions P0-1 (all payments count toward ownership) and P0-4 (all purchase credits are forfeited on early exit). Under conditional-sale characterization, payments may function as debt reduction rather than a conditional discount. A blanket forfeiture can collide with non-waivable UCC Article 9 surplus, notice, accounting, commercially-reasonable-disposition, and redemption rights; can be attacked as a penalty or double recovery; and resembles the equity-capture abuse pattern described in the FMCSA Truck Leasing Task Force January 2025 report. RR-061 ledger evidence makes the issue harder, not softer: forfeited credits resolve to financing-entity income, creating a visible revenue line associated with early exits.

**Decision options for counsel:**

1. retain total forfeiture with enhanced disclosure — highest-risk option;
2. require reconciliation of accrued credits against deficiency/surplus and actual damages;
3. adopt milestone vesting or pro-rata equity preservation;
4. subordinate forfeiture to the Article 9 disposition waterfall with explicit anti-double-recovery floor;
5. redesign commercial structure before any execution.

**Facts required:** exact transaction characterization; equipment valuation and depreciation assumptions; disposition process; payment/credit ledger semantics; whether credits are debt reduction, conditional rebate, or contractual equity; state of title; default/cure timeline; voluntary-exit mechanics; consumer/business-purpose analysis in Illinois and Indiana.

**Blocking effect:** no execution, no contractor-facing representation of ownership equity, no production purchase-credit forfeiture posting until counsel selects mechanics and the documents/ledger are conformed.

### CDM-002 — Worker-classification and Equipment Group independence fact verification

**Priority:** P0. **Affected documents:** TP-LP-001, TP-LP-026, TP-LP-027, TP-LP-028, TP-LP-035, TP-LP-040, TP-LP-048, TP-LP-049.

**Question presented:** What factual ownership, management, control, financing-support, guarantee, family/proxy/nominee, decision-independence, operational-separation, and economic-substance evidence must exist before any independence representation may be executed? May the representation be made at all on current facts? Does Indiana relocation alter the analysis or only add another forum?

**Why material:** the 820 ILCS 405/212.1 owner-operator analysis and independent-contractor tests depend on actual control, not labels. Common control can defeat the desired structure and create worker-classification, wage-deduction, tax, benefit, insurance, alter-ego, and disclosure exposure.

**Required counsel output:** written fact matrix, go/no-go decision, required evidence artifacts, prohibited representations, required disclosures, and conditions under which the tri-party/in-house structures may be offered.

### CDM-003 — Conditional-sale recharacterization, licensing, and financing-cost disclosure

**Priority:** P0. **Affected documents:** TP-LP-003, TP-LP-005, TP-LP-020, TP-LP-024, TP-LP-032, TP-LP-038, TP-LP-039, TP-LP-041.

**Questions presented:**

1. Is the ownership track a true lease, lease with purchase option, conditional sale, secured financing, retail installment transaction, or hybrid under Illinois and Indiana law?
2. Do sales-finance, retail-installment, commercial-financing disclosure, lender/lessor licensing, dealer/lessor licensing, usury, tax, title, or UCC regimes apply notwithstanding business-purpose framing?
3. Is APR-equivalent or finance-charge disclosure legally required or prudentially required?
4. What title, lien perfection, UCC filing, payoff, surplus, deficiency, redemption, and title-transfer mechanics follow from the chosen characterization?

**Required counsel output:** characterization opinion, licensing/disclosure matrix, required contract nomenclature, prohibited terminology, filing/perfection checklist, and numeric-disclosure format.

### CDM-004 — State-law default-machinery variance

**Priority:** P0. **Affected documents:** TP-LP-003, TP-LP-017, TP-LP-018, TP-LP-019, TP-LP-020, TP-LP-024, TP-LP-038, TP-LP-041.

**Question presented:** Are the implemented cure periods, notice contents, repossession limits, disposition standards, deficiency/surplus mechanics, redemption rights, and title-transfer deadlines valid in both Illinois and Indiana, and what happens if operations relocate or the transaction spans jurisdictions?

**Existing design reference:** Gino C-3 records 10/15-day cure concepts, peaceable repossession only, commercial reasonableness in disposition, and 30-day surplus return as design inputs. These cannot be assumed sufficient.

**Required counsel output:** state-by-state mandatory-notice table, minimum cure periods, repossession/disposition procedure, deficiency limits, surplus timing, choice-of-law/forum decision, and relocation amendment requirements.

### CDM-005 — Carrier-controlled dispute mechanics fairness

**Priority:** P0. **Affected documents:** TP-LP-007, TP-LP-012, TP-LP-016, TP-LP-019, TP-LP-023, TP-LP-029; settlement/dispute workflows.

**Question presented:** Is it enforceable and fair for the carrier to investigate, decide, and economically benefit from deductions/chargebacks subject to internal deadlines, freezes, creditbacks, and appeal, or is independent review/mediation/arbitration required?

**Required counsel output:** minimum procedural fairness mechanics, independent-review requirement if any, evidence-preservation duties, deadline/creditback rules, effects on settlement finality, and required contractor-facing explanation.

### CDM-006 — Reserve/escrow characterization and refund mechanics

**Priority:** P1 after P0 items. **Affected documents:** TP-LP-008, TP-LP-009, TP-LP-010, TP-LP-019, TP-LP-030, TP-LP-043; escrow/reserve accounting workflows.

**Questions presented:**

1. Are maintenance/tire reserves contractor-owned escrow-like funds under 49 CFR 376.12(d) regardless of label?
2. Are segregation, interest, accounting, permitted uses, vendor choice, refund, and 45-day undisputed-excess return mechanics sufficient?
3. Current canon says the program does not use a security escrow. Confirm whether TP-LP-010 should remain as a prohibited/not-used template, be removed, or be retained only for a future separately approved structure.
4. Are reserve deductions wages or otherwise restricted compensation deductions under state law when common control exists?

### CDM-007 — E-SIGN/UETA consent and anti-preselection

**Priority:** P1. **Affected documents/systems:** electronic-consent artifacts, signing workflows, TP-LP-011, TP-LP-022, TP-LP-036, TP-LP-040, TP-LP-048 and related portal flows.

**Questions presented:**

1. Are consent scope, withdrawal, paper-copy, hardware/software, and record-retention disclosures sufficient under E-SIGN/UETA?
2. Are affirmative-election-only artifacts adequate against manipulative enrollment, preselection, or forced-consent arguments?
3. What evidence must be preserved for consent, withdrawal, and version disclosure?

### CDM-008 — Receipt-only acknowledgment framework

**Priority:** P1. **Affected documents:** TP-LP-014, TP-LP-015, TP-LP-018, TP-LP-022, TP-LP-043, TP-LP-044, TP-LP-046 and related operational acknowledgments.

**Question presented:** Are training, inspection, claim, receipt, and condition signatures sufficiently framed as receipt/observation acknowledgments rather than admissions, waivers, or contract amendments, and are they adequate against later contract-formation-by-conduct arguments?

### CDM-009 — Transaction-specific facts and cross-document consistency

**Priority:** P0 execution blocker. **Affected documents:** all 49.

**Question presented:** Which bracketed fields are truly transaction-specific, which must be program constants, and who may complete them? How are facts validated consistently across documents before execution?

**Input facts:** legal validation currently counts 166 explicit business-input markers and 458 blank/transaction markers. The detailed assessments repeatedly require: complete legitimate transaction-specific facts before execution; do not invent them; validate every bracketed field as necessary, transaction-specific, and consistent across documents.

**Required counsel output:** field-completion authority matrix, prohibited filler practices, final consistency review procedure, and execution certification standard.

### CDM-010 — Final operative effect and version/hash approval

**Priority:** P0 execution blocker. **Affected documents:** all 49.

Every detailed assessment row repeats three universal requirements: verify operative legal effect under Illinois and federal law; verify consistency with transaction facts and business approvals; approve final version/hash before any execution. These are not formalities. Because generated HTML/DOCX/PDF renditions and machine workflow references are hash-sensitive, counsel must approve the exact executable version and hash, not merely a Word draft or conceptual text.

## 3. Recurring assessment requirements distilled

Across the 32 detailed assessment rows, the recurring counsel requirements are:

| Requirement | Rows | Matrix treatment |
|---|---:|---|
| Verify operative legal effect under Illinois and federal law | 32 | CDM-010 plus all topical rows |
| Verify consistency with transaction facts and business approvals | 32 | CDM-009/CDM-010 |
| Approve final version/hash before any execution | 32 | CDM-010 |
| Determine true lease versus conditional sale/secured financing | 5 | CDM-003 |
| Review UCC perfection/repossession/disposition/deficiency/title treatment | 5 | CDM-001/CDM-003/CDM-004 |
| Review financing-cost and payoff disclosures | 5 | CDM-003 |
| Perform clause-by-clause 49 CFR 376.11/376.12 review | 3 | CDM-006/CDM-009/CDM-010 |
| Verify escrow/reserve legal characterization, interest, segregation, accounting, and refund requirements | 3 | CDM-006 |
| Evaluate 820 ILCS 405/212.1 and independent-contractor tests using actual ownership/control facts | 3 | CDM-002 |

Recurring drafting/quality findings: no missing-provision or conflicting-provision entries are recorded in the assessment input; 17 rows flag open-textured terms requiring objective deadlines/standards where material; ambiguous terms include `subject to` (15 rows), `approximately` (7), `reasonable` (3), and `promptly` (2). These are drafting inputs for counsel, not automated proof of defect.

## 4. Document-level execution/counsel matrix

`Detailed assessment` means the row has a TP-LP-001..032 entry in `legal-document-assessments.json`. All rows remain blocked regardless of that column.

| Document | Type | BI markers | Blank fields | Detailed assessment | Execution blocked | Counsel required | Matrix linkage |
|---|---:|---:|---:|---|---|---|---|
| TP-LP-001 `independent-contractor-operating-agreement` | operative legal agreement | 3 | 4 | yes | true | true | CDM-002 |
| TP-LP-002 `equipment-lease-part-376-addendum` | operative legal agreement | 3 | 1 | yes | true | true | CDM-009/010 |
| TP-LP-003 `lease-purchase-agreement` | operative legal agreement | 9 | 6 | yes | true | true | CDM-001/003/004 |
| TP-LP-004 `walk-away-lease-option-addendum` | operative legal agreement | 7 | 5 | yes | true | true | CDM-009/010 |
| TP-LP-005 `equipment-schedule` | operative legal agreement schedule | 7 | 42 | yes | true | true | CDM-001/003/004 |
| TP-LP-032 `equipment-purchase-financial-disclosure` | contractor disclosure | 6 | 26 | yes | true | true | CDM-001/003/004 |
| TP-LP-006 `compensation-accessorial-addendum` | operative legal agreement | 3 | 1 | yes | true | true | CDM-009/010 |
| TP-LP-007 `settlement-deduction-chargeback-authorization` | operative legal agreement | 3 | 1 | yes | true | true | CDM-005 |
| TP-LP-008 `maintenance-reserve-agreement` | operative legal agreement | 3 | 1 | yes | true | true | CDM-006 |
| TP-LP-009 `tire-reserve-agreement` | operative legal agreement | 3 | 1 | yes | true | true | CDM-006 |
| TP-LP-010 `security-escrow-agreement` | operative legal agreement | 3 | 1 | yes | true | true | CDM-006 |
| TP-LP-011 `insurance-elections-certificates` | administrative form | 3 | 6 | yes | true | true | CDM-007/008 |
| TP-LP-012 `fuel-card-toll-advance-agreement` | operative legal agreement | 3 | 1 | yes | true | true | CDM-005 |
| TP-LP-013 `trailer-interchange-lease-addendum` | operative legal agreement | 6 | 5 | yes | true | true | CDM-009/010 |
| TP-LP-014 `equipment-delivery-condition-report` | administrative form | 3 | 12 | yes | true | true | CDM-008 |
| TP-LP-015 `flatbed-equipment-inventory` | administrative form | 3 | 19 | yes | true | true | CDM-008 |
| TP-LP-016 `cargo-property-damage-chargeback-packet` | administrative form | 3 | 29 | yes | true | true | CDM-005 |
| TP-LP-017 `walk-away-voluntary-termination-notice` | administrative form | 3 | 27 | yes | true | true | CDM-001/003/004 |
| TP-LP-018 `equipment-return-checklist` | administrative form | 3 | 30 | yes | true | true | CDM-001/003/004 |
| TP-LP-019 `final-settlement-statement` | administrative form | 3 | 45 | yes | true | true | CDM-001/003/004 |
| TP-LP-020 `title-transfer-bill-sale-lien-release` | administrative form | 6 | 34 | yes | true | true | CDM-001/003/004 |
| TP-LP-021 `driver-facing-total-cost-disclosure` | contractor disclosure | 4 | 9 | yes | true | true | CDM-009/010 |
| TP-LP-022 `business-training-acknowledgment` | contractor disclosure | 3 | 1 | yes | true | true | CDM-007/008 |
| TP-LP-023 `settlement-dispute-form` | administrative form | 3 | 12 | yes | true | true | CDM-005 |
| TP-LP-024 `security-interest-ucc-authorization` | operative legal agreement | 7 | 6 | yes | true | true | CDM-001/003/004 |
| TP-LP-025 `same-day-launch-readiness-checklist` | internal policy or checklist | 3 | 1 | yes | true | true | CDM-009/010 |
| TP-LP-026 `illinois-compliance-structural-addendum` | operative legal agreement | 3 | 1 | yes | true | true | CDM-002 |
| TP-LP-027 `independent-contractor-1099-onboarding-certification` | contractor disclosure | 3 | 1 | yes | true | true | CDM-002 |
| TP-LP-028 `equipment-group-tri-party-lease-consent` | operative legal agreement | 7 | 10 | yes | true | true | CDM-002 |
| TP-LP-029 `downtime-repair-market-hardship-policy` | operative legal agreement | 3 | 2 | yes | true | true | CDM-005 |
| TP-LP-030 `part-376-schedule-a-operating-cost-allocation` | operative legal agreement schedule | 3 | 1 | yes | true | true | CDM-006 |
| TP-LP-031 `trailer-program-selection-cost-disclosure` | contractor disclosure | 3 | 2 | yes | true | true | CDM-009/010 |
| TP-LP-033 `ifta-administration-service-addendum` | operative legal agreement | 2 | 2 | **coverage gap** | true | true | CDM-009/010 |
| TP-LP-034 `supplemental-insurance-participation-disclosure` | contractor disclosure | 2 | 0 | **coverage gap** | true | true | CDM-009/010 |
| TP-LP-035 `indiana-relocation-governance-checklist` | internal policy or checklist | 2 | 0 | **coverage gap** | true | true | CDM-002 |
| TP-LP-036 `optional-services-election-disclosure` | contractor disclosure | 2 | 4 | **coverage gap** | true | true | CDM-007/008 |
| TP-LP-037 `ancillary-tax-permit-maintenance-rental-terms` | operative legal agreement schedule | 2 | 0 | **coverage gap** | true | true | CDM-009/010 |
| TP-LP-038 `equipment-purchase-agreement` | operative legal agreement | 5 | 1 | **coverage gap** | true | true | CDM-001/003/004 |
| TP-LP-039 `equipment-financing-cost-payment-disclosure` | contractor disclosure | 5 | 1 | **coverage gap** | true | true | CDM-001/003/004 |
| TP-LP-040 `contractor-equipment-financing-election-acknowledgment` | contractor disclosure | 4 | 7 | **coverage gap** | true | true | CDM-002 |
| TP-LP-041 `equipment-default-cure-repossession-disposition-procedure` | operative legal agreement schedule | 5 | 1 | **coverage gap** | true | true | CDM-001/003/004 |
| TP-LP-042 `startup-deferral-confirmation` | administrative form | 1 | 13 | **coverage gap** | true | true | CDM-009/010 |
| TP-LP-043 `preventive-maintenance-schedule` | operative legal agreement schedule | 1 | 16 | **coverage gap** | true | true | CDM-006 |
| TP-LP-044 `thirty-day-inspection-form` | administrative form | 1 | 14 | **coverage gap** | true | true | CDM-008 |
| TP-LP-045 `gfs-service-documentation` | internal policy or checklist | 1 | 6 | **coverage gap** | true | true | CDM-009/010 |
| TP-LP-046 `trailer-inspection-report` | administrative form | 1 | 20 | **coverage gap** | true | true | CDM-008 |
| TP-LP-047 `indiana-relocation-evidence-artifact-set` | internal policy or checklist | 1 | 0 | **coverage gap** | true | true | CDM-009/010 |
| TP-LP-048 `related-party-disclosure-attachment` | contractor disclosure | 2 | 13 | **coverage gap** | true | true | CDM-002 |
| TP-LP-049 `internal-control-inventory` | internal policy or checklist | 1 | 17 | **coverage gap** | true | true | CDM-002 |

## 4A. TP-LP-033..049 counsel-question coverage bridge

This section closes the decision-surface gap for the 17 inventory rows that lack detailed rows in `legal-document-assessments.json`. It is grounded in the current controlled HTML text in `legal-package/documents/` and the manifest dependency graph. It is not a substitute for a clause-by-clause legal assessment and does not lower any execution blocker.

| Document | Document-text-grounded counsel questions |
|---|---|
| TP-LP-033 IFTA Administration Service Addendum | Is the service truly voluntary and non-retaliatory in operation? What filing authority, review-copy, source-record cutoff, contractor-responsibility, penalty/interest allocation, deduction authorization, cancellation, refund, record-retention, and government-vs-administration itemization rules are required before any tax/registration service or charge is activated? |
| TP-LP-034 Supplemental Insurance Participation and Cost Disclosure | Which coverages are optional versus lawfully required? What producer licensing, insurer authorization, commission/referral compensation, premium-tax/fee, cancellation/proration/refund, claim-contact, policy-control, anti-coercion, and settlement-deduction reconciliation rules apply before enrollment or compensation activation? |
| TP-LP-035 Indiana Relocation Governance Checklist | The document is expressly NOT USED because Illinois is permanent under the owner decision. Counsel should confirm the inert-control treatment, prohibition on accidental activation, preservation of historical Illinois facts, and exact reissue/approval process if a future owner decision ever reopens relocation. |
| TP-LP-036 Optional Services Election, Pricing and Cancellation Disclosure | Are per-service affirmative yes/no elections, no-preselection controls, pricing-version/hash references, recipient-entity disclosure, cancellation/withdrawal mechanics, non-retaliation, pass-through/profit separation, no-double-charging, refund/proration, and E-SIGN evidence sufficient to make ancillary elections enforceable and non-manipulative? |
| TP-LP-037 Ancillary Tax, Permit, Maintenance and Equipment Rental Terms Schedule | Are the ancillary terms subordinate to mandatory law and controlling leases? Are jurisdiction applicability, filing-calendar accuracy, government/pass-through/admin separation, permit markup disclosure, maintenance vendor choice, no duplicate charging, equipment-rental cost shifting limits, provider compensation licensing, cancellation/refund, and activation approvals legally sufficient? |
| TP-LP-038 Equipment Purchase Agreement | Does the document accurately characterize the lease-to-own conditional-sale path? Can all payments count toward ownership while all accrued purchase credits are forfeited on early exit? Are auction acquisition cost, resale margin, market valuation, payment allocation, financing charge, payoff, title/lien, payment-continuation, related-party, licensing, tax, and disclosure mechanics lawful and internally consistent? This row feeds directly into CDM-001/CDM-003/CDM-004. |
| TP-LP-039 Equipment Financing Cost and Payment Schedule Disclosure | Are mandatory selling-price, financed-balance, payment-count, term, deferral, balloon/residual, total-payment, total-financing-charge, APR-equivalent, allocation-method, outstanding-balance, zero-prepayment-penalty, payoff-quote, anti-hidden-yield, related-party, and contractor-choice disclosures sufficient under the final characterization counsel selects? |
| TP-LP-040 Contractor Equipment Financing Election and Related-Party Acknowledgment | Is exactly-one-option election machinery enforceable and evidence-grade? Are the no-preselection, no-coercion, no-program-conditioning, genuine-alternative, related-party attachment/hash, execution-copy, and carrier-exit payment-continuation controls sufficient? What facts must be verified before Equipment Group LLC may even be offered? |
| TP-LP-041 Equipment Default, Cure, Repossession and Disposition Procedure | Are the fixed default events, exclusion of carrier termination/mileage failure as default, notice delivery/deemed receipt, minimum cure periods, reinstatement, peaceful repossession, personal-property handling, inventory/condition evidence, Article 9 disposition notice, commercial reasonableness, proceeds waterfall, 30-day surplus, deficiency limits, redemption, litigation hold, and reserve/escrow funding prohibitions compliant in every relevant state? How must they reconcile with CDM-001 purchase-credit forfeiture? |
| TP-LP-042 Startup-Deferral Confirmation | Is the two-payment deferral properly characterized as deferred rather than waived, with no interest/fee, schedule-end addition, correct ledger labeling, financing-provider execution, delivery-before-effectiveness, hash pinning, cross-reference consistency, and receipt-only contractor signature? Does it affect finance-charge/APR-equivalent and payoff disclosures? |
| TP-LP-043 Preventive-Maintenance Schedule | Are PM intervals and federally required periodic-inspection fields complete? Are maintenance-account use, services included in lease payment, vendor choice, no compulsory GFS use, no markup, no sweep authorization, and receipt-only signature treatment consistent with 49 CFR 376.12 reserve/escrow and cost-allocation rules? |
| TP-LP-044 30-Day Inspection Form | Is the at-least-every-30-days GFS compliance-review evidence sufficient and accurate? Does the form avoid repair authorization, cost commitment, compulsory-vendor exclusivity, hidden markup, and waiver/admission effects while delivering a contractor copy and preserving evidence-grade timestamp/hash? |
| TP-LP-045 GFS Service Documentation | Is the internal-only vendor-arrangement record sufficiently separated from contractor obligations? Are shop address, inspection-cost allocation, vendor documented rate/no-markup, optional/preferred status, no compulsory-vendor exclusivity, and no repair authorization/cost commitment controls adequate? Are any related-party or steering disclosures required? |
| TP-LP-046 Trailer Inspection Report | Is the dual-labeled receipt-and-condition-agreement signature enforceable without becoming a waiver or admission? Are possession-transfer, condition-baseline, pre-existing-damage, return-comparison, no-automatic-deduction, no ownership/equity implication, and separate itemized deduction controls sufficient? |
| TP-LP-047 Indiana Relocation Evidence Artifact Set | Like TP-LP-035, every artifact is expressly NOT USED. Counsel should confirm that inert labels may remain in the controlled package without implying a pending relocation, and define the reissue/approval evidence required before any future artifact may be populated or relied on. |
| TP-LP-048 Related-Party Disclosure Attachment | Are the required ownership, management, control, financing-support, guarantee, family/proxy/nominee, decision-independence, source, and verification-date rows complete enough for contractor-facing disclosure? Is UNKNOWN truly execution-blocking? Are fact-neutral, no-independence-assertion, exact-version/hash, delivery-before-execution, and receipt-only controls sufficient? |
| TP-LP-049 Internal Control Inventory | Is the internal-only control inventory complete, current, custodied, quarterly/event-driven updated, version/hash controlled, and correctly separated from the contractor-facing TP-LP-048 extract? Are evidence-source, open-counsel-question, prior-version retention, access/confidentiality, and counsel-matrix feed controls sufficient? |

Immediate use: counsel need not wait for a regenerated assessment JSON to begin reviewing these rows. However, before final execution approval, either extend `legal-document-assessments.json` with detailed rows for TP-LP-033..049 or obtain document-specific counsel signoff that references the exact controlled version/hash of each row.

## 5. Decision record template

Counsel should return one row per decision, not a general narrative only:

| Field | Required content |
|---|---|
| decision_id | CDM-### or new counsel-assigned id |
| decision | approve / reject / revise / conditional / more facts required |
| legal conclusion | concise operative conclusion and authority relied on |
| required contract change | exact document/section-level amendment |
| required machine change | workflow, ledger, validation, evidence, or UI change |
| required facts/evidence | ownership/control facts, transaction facts, licensing facts, state facts, consent evidence |
| affected documents | TP-LP ids and versions/hashes |
| implementation owner | role accountable for conforming change |
| execution gate lifted? | yes/no and exact scope |
| expiration/review trigger | relocation, structure change, law change, counsel re-review date |
| approval reference | signed memo/email/file hash or other durable evidence |

## 6. Required implementation loop after counsel decisions

1. Record counsel decision in the management decision workbook or successor controlled register.
2. Amend authoritative legal data, not only generated renditions.
3. Regenerate document renditions and validate HTML/DOCX/PDF parity.
4. Update workflow rules, settlement/escrow/purchase-credit machinery, validation pins, and contractor-facing text to match the legal decision.
5. Re-run legal validation, unit/e2e tests, secret scan, Gate-C scan, and release-candidate audit.
6. Obtain counsel approval of the final executable version/hash before operational use.
7. Preserve the decision evidence, implementation commit, validation artifact, and approved document hashes together.

## 7. Immediate counsel packet recommendation

Send counsel this matrix, the legal package, the validation artifact, and Gino's equity-forfeiture analysis as one packet. Ask for the P0 items in this order: CDM-001, CDM-002, CDM-003, CDM-004, CDM-005, CDM-009, CDM-010. Do not execute any contractor document, activate financing, collect deductions/reserves, post purchase-credit forfeiture, or represent production readiness until those decisions are returned and implemented.
