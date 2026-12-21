# Illinois Legal Revision Working Analysis — V4/V5 Proposal Track

**Lane:** Compliance / legal-canon steward  
**Prepared:** 2026-12-17T02:35Z  
**Currentness rechecked:** 2026-12-17T03:05Z against upstream `dff7e6a8d86a0cbadf34e51e8a36033f222a3533`; controlled legal/generation paths unchanged from analysis baseline.  
**Workspace source state:** `dff7e6a8d86a0cbadf34e51e8a36033f222a3533`  
**Status:** working analysis and proposal planning only. No legal source file, generated HTML/DOCX/PDF, migration, test, seed, or product code was modified.  
**Confidentiality boundary:** the V4/V5 source set was read locally from `C:\Users\scara\v5-docs\` as authorized by CTO. This artifact is derived analysis and does not copy that confidential document set into the repository.

## 1. Inputs and authoritative source inventory

Primary inputs:

- V4 Illinois revision register: 41 rows, every row marked `DRAFT CHANGE REQUIRED — counsel review; source not modified`.
- V4 Illinois legal change order and draft program-specific addenda.
- V5 controlling directive and V5 legal/marketplace addendum specification.
- Actual repository legal source: `legal-package/documents-data.json`, `legal-package/document-inventory.json`, and `legal-package/phase11-legal-document-manifest.json`.
- Generation/validation machinery: `scripts/generate-legal-package-documents.ts`, `scripts/validate-legal-package.ts`, `lib/legal-package.ts`, and `tests/unit/legal-parity.test.ts`.
- Canon-compliance remediation specification already published at commit `0b222060440e9cca587d269f1009fa0f92032b60` in `lane-evidence/compliance/contract-generation-remediation-spec-2026-12-16.md`.

Machine-generated companion artifacts:

- `lane-evidence/compliance/illinois-41-slug-defect-matrix-2026-12-17.csv` — row-level 41-slug mapping.
- `lane-evidence/compliance/illinois-source-scan-2026-12-17.json` — inventory/count summary.
- `lane-evidence/compliance/generate-illinois-v5-analysis.py` — reproducible generator for those two artifacts.

## 2. Inventory reconciliation findings

### 2.1 All 41 register slugs exist in actual source

The 41 register slugs reconcile one-for-one to actual `legal-package` source. None are missing. The actual inventory has **49** documents, not 41. The eight inventory slugs outside the V4 41-slug register are:

1. `startup-deferral-confirmation` — TP-LP-042
2. `preventive-maintenance-schedule` — TP-LP-043
3. `thirty-day-inspection-form` — TP-LP-044
4. `gfs-service-documentation` — TP-LP-045
5. `trailer-inspection-report` — TP-LP-046
6. `indiana-relocation-evidence-artifact-set` — TP-LP-047
7. `related-party-disclosure-attachment` — TP-LP-048
8. `internal-control-inventory` — TP-LP-049

This is not a reason to ignore them. In particular, TP-LP-048 is central to H0 even though it is outside the 41-row V4 register. The correct treatment is: the 41-row register is the required revision population, but the actual canonical package has eight additional controlled documents that must be included in dependency analysis where the 41 refer to them.

### 2.1A The 32-entry assessment file is a partial quality snapshot, not the document population

`legal-package/legal-document-assessments.json` has **32** rows. Every assessed slug is inside the 41-row register, and none is outside it. The assessed population is TP-LP-001 through TP-LP-032. Nine register slugs have no assessment row:

1. `ifta-administration-service-addendum` — TP-LP-033
2. `supplemental-insurance-participation-disclosure` — TP-LP-034
3. `indiana-relocation-governance-checklist` — TP-LP-035
4. `optional-services-election-disclosure` — TP-LP-036
5. `ancillary-tax-permit-maintenance-rental-terms` — TP-LP-037
6. `equipment-purchase-agreement` — TP-LP-038
7. `equipment-financing-cost-payment-disclosure` — TP-LP-039
8. `contractor-equipment-financing-election-acknowledgment` — TP-LP-040
9. `equipment-default-cure-repossession-disposition-procedure` — TP-LP-041

The populations therefore must not be conflated: inventory/manifest has 49 actual controlled documents; the V4 register has 41 required revision rows; the assessments file has a partial 32-row legal-quality subset. Absence of TP-LP-033 through TP-LP-041 from the assessments file is an assessment-coverage gap, not absence from the actual package. All 32 assessed rows carry high execution risk because material facts/approvals are incomplete; that is execution-readiness evidence, not counsel approval or disapproval.

### 2.2 Identifier collision risk for new V5 addenda

The V4 change order says to add drafts “42+” only after identifier collision review. Actual source already occupies TP-LP-042 through TP-LP-049. Therefore the V5 SaaS/marketplace addenda must **not** be numbered TP-LP-042+ by default. The proposal drafts use temporary non-colliding identifiers in a separate `TP-V5-*` series pending document-owner/counsel assignment.

### 2.3 Actual source-of-truth is structured JSON, not the stale inventory source path

Inventory rows still cite `src/generate_documents.py`, but no such file exists in the current repository tree. The operative generation path is:

1. `legal-package/documents-data.json` supplies authoritative sections;
2. `legal-package/document-inventory.json` supplies document metadata;
3. `scripts/generate-legal-package-documents.ts` renders HTML/DOCX;
4. `scripts/validate-legal-package.ts` performs consistency/parity/document-control validation;
5. `lib/legal-package.ts` imports immutable template/version/snapshot content into the controlled database workflow.

That distinction matters because redline proposals must target the JSON source and metadata/control schema, not a missing Python generator.

### 2.4 Existing `legal-package/redlines` are not V5 redlines

The existing `legal-package/redlines/*.diff` files compare an older baseline to the current canon/control state. They are useful provenance, but they are **not** Illinois V4/V5 redlines and must not be treated as satisfying this assignment. No V5 regeneration or source diff application has occurred.

## 3. Actual source conflicts confirmed

These are source observations, not legal opinions.

### 3.1 Universal 1099 intent conflicts with V4/V5 classification dimensions

`independent-contractor-1099-onboarding-certification` section 1 currently says Truck Provider LLC intends every participating driver/owner-operator to be engaged as an independent contractor reported on Form 1099-NEC rather than as a W-2 employee. Later clauses correctly state that labels do not control classification, but the opening institutional intent remains global. V4/V5 requires distinct dimensions for observed tax reporting, evidence-backed legal classification, payer, jurisdiction, equipment/control facts, effective dates, W-2 payroll routing, and blocked unreviewed arrangements.

### 3.2 Legacy 77/70 four-option economics are embedded in core contractor documents

`independent-contractor-operating-agreement` section 4, `compensation-accessorial-addendum`, `part-376-schedule-a-operating-cost-allocation`, and `trailer-program-selection-cost-disclosure` embed the legacy four trailer/program choices: contractor-owned, standard rental, newer rental, and all-inclusive 70%. V4/V5 does **not** authorize deleting or rewriting those legacy LP terms. It requires preserving them for existing LP scope while adding independent dimensions for managed OO, W-2 compensation, equipment/title/lien structure, jurisdiction and effective dates. The current source does not yet express those independent dimensions.

### 3.3 Illinois structural addendum is directionally strong but not machine-bound

`illinois-compliance-structural-addendum` already states the narrow 820 ILCS 405/212.1 unemployment-insurance analysis, rejects inferred independence, warns that separate LLC formation is insufficient, and requires factual ownership/control review. The weakness is not primarily the textual direction; it is that generation/signing does not yet require immutable exactly-one financing election evidence or a transaction-scoped TP-LP-048 matrix hash. That is H0.

### 3.4 TP-LP-040 remains a form shell, not an evidentiary election artifact

`contractor-equipment-financing-election-acknowledgment` still contains three unchecked options with blank owner/provider/Equipment Group legal names and addresses. It is not hash-bound to an affirmative contractor action, exact artifact version, or TP-LP-048 matrix. This is the core H0 artifact gap.

### 3.5 Equipment economics source is canon-aware but generation data is not

The equipment documents already contain the correct fixed-program concepts in several places: documented acquisition cost, exact 25% markup, zero stated finance charge, zero residual/purchase option, and first-two-week deferral. The canon-compliance audit/probe shows the generated transaction payload can still inject contradictory economics such as `$45,000` price, `$22,601` financing charge, `$1` residual, nonzero rates, and variable deferral. Therefore the legal-source redline must not be regenerated until product-engineer's C-2 canonical-economics repair lands; otherwise defective generated facts would be baked into revised legal artifacts.

### 3.6 Reserve/security-applicability canon is split

TP-LP-008 maintenance reserve has a standard/optional election line; TP-LP-009 tire reserve is always-on where applicable; TP-LP-010 security escrow is not operative in the current canonical program. Package generation currently treats management booleans as facts and can include the wrong operative artifacts while omitting TP-LP-009. Legal revision must preserve the textual canon, but applicability repair is a product defect prerequisite.

### 3.7 Lifecycle forms must remain trigger-dependent

Delivery, inventory, damage, exit, return, final settlement, title transfer, and dispute forms are future-event artifacts until authoritative events exist. Initial package generation must not fabricate them. V4/V5 redlines can prepare role-aware language now, but regenerated packages remain blocked until C-1 applicability derivation is fixed.

## 4. Canon-compliance defect impact methodology

The companion CSV maps each register slug against the four audit findings using these meanings:

- **direct:** the audit defect directly affects whether/how the document is selected, what facts it renders, whether unresolved content blocks signing, or whether financing/related-party evidence is sufficient.
- **indirect:** the document is affected through incorporated facts, program routing, internal controls, lifecycle dependency, or downstream reconciliation, but is not a primary defect surface.
- **none:** no specific impact identified beyond the general controlled-document framework.

Manual impact counts across the 41 register rows:

| Finding | Direct | Indirect | None |
|---|---:|---:|---:|
| C-1 applicability/election derivation | 34 | 7 | 0 |
| C-2 equipment-financing economics | 16 | 19 | 6 |
| C-2A unresolved blanks/signing gate | 38 | 3 | 0 |
| H0 financing election/related-party evidence | 20 | 9 | 12 |

Interpretation cautions:

1. These are compliance-impact classifications, not legal severity rankings.
2. C-1 is broad because the applicability machinery controls mandatory/conditional/optional/triggered inclusion across the package. It does not mean every document needs the same clause rewrite.
3. C-2A is systemic because almost every external form has material blanks or blockers; internal-only documents are usually indirect because they do not enter a signature envelope.
4. H0 is narrower but high-severity: it concentrates in financing election, equipment ownership, Illinois independence, security/title, payoff and carrier-exit artifacts.

## 5. Redline preparation order

“Preparation order” means clause/redline proposal drafting order only. It is **not** authorization to modify or regenerate source. The order is dependency-based: classification/applicability spine first, then equipment financing/related-party artifacts, then deduction/service artifacts, then lifecycle forms, then internal verification controls.

| Order | Wave | Document | Reason for position |
|---:|---|---|---|
| 1 | 1 | TP-LP-027 `independent-contractor-1099-onboarding-certification` | Classification gate controls who may receive contractor forms at all. |
| 2 | 1 | TP-LP-001 `independent-contractor-operating-agreement` | Master scope must be narrowed before downstream incorporations. |
| 3 | 1 | TP-LP-026 `illinois-compliance-structural-addendum` | Illinois statutory/structural gate controls financing and routing. |
| 4 | 1 | TP-LP-002 `equipment-lease-part-376-addendum` | Part 376 equipment lease is the operational legal backbone. |
| 5 | 1 | TP-LP-006 `compensation-accessorial-addendum` | Legacy/managed-OO/W-2 compensation separation is a core dimension. |
| 6 | 1 | TP-LP-031 `trailer-program-selection-cost-disclosure` | Exactly-one program election must align with compensation. |
| 7 | 1 | TP-LP-030 `part-376-schedule-a-operating-cost-allocation` | Schedule A propagates compensation/cost allocations into the lease. |
| 8 | 2 | TP-LP-040 `contractor-equipment-financing-election-acknowledgment` | Exactly-one financing election is the H0 keystone. |
| 9 | 2 | TP-LP-028 `equipment-group-tri-party-lease-consent` | Related-party consent depends on the election and matrix. |
| 10 | 2 | TP-LP-005 `equipment-schedule` | Equipment/economics schedule binds downstream financing forms. |
| 11 | 2 | TP-LP-032 `equipment-purchase-financial-disclosure` | Acquisition-cost/25%/zero-charge disclosures depend on schedule facts. |
| 12 | 2 | TP-LP-003 `lease-purchase-agreement` | Accelerated ownership agreement depends on corrected election/economics. |
| 13 | 2 | TP-LP-004 `walk-away-lease-option-addendum` | Mutually exclusive walk-away branch follows accelerated branch. |
| 14 | 2 | TP-LP-038 `equipment-purchase-agreement` | Actual approved purchase-only artifact depends on election/economics. |
| 15 | 2 | TP-LP-039 `equipment-financing-cost-payment-disclosure` | Cost/payment disclosure must reuse canonical schedule. |
| 16 | 2 | TP-LP-024 `security-interest-ucc-authorization` | Security/perfection depends on verified financing structure. |
| 17 | 2 | TP-LP-041 `equipment-default-cure-repossession-disposition-procedure` | Remedies depend on correct financing characterization and control facts. |
| 18 | 2 | TP-LP-020 `title-transfer-bill-sale-lien-release` | Title/lien release depends on exact payoff and secured-party facts. |
| 19 | 3 | TP-LP-007 `settlement-deduction-chargeback-authorization` | Deduction authority depends on elections/economics fixed above. |
| 20 | 3 | TP-LP-021 `driver-facing-total-cost-disclosure` | Plain-language cost disclosure must reuse corrected economics. |
| 21 | 3 | TP-LP-036 `optional-services-election-disclosure` | Master affirmative-election artifact controls optional services. |
| 22 | 3 | TP-LP-008 `maintenance-reserve-agreement` | Reserve applicability depends on TP-LP-036/program variant. |
| 23 | 3 | TP-LP-009 `tire-reserve-agreement` | Always-on reserve correction follows reserve applicability model. |
| 24 | 3 | TP-LP-010 `security-escrow-agreement` | Nonoperative/reference-only treatment follows reserve/escrow decision. |
| 25 | 3 | TP-LP-011 `insurance-elections-certificates` | Exact insurance facts/elections depend on TP-LP-036 lineage. |
| 26 | 3 | TP-LP-034 `supplemental-insurance-participation-disclosure` | Supplemental insurance is a specific optional-service instance. |
| 27 | 3 | TP-LP-012 `fuel-card-toll-advance-agreement` | Fuel/toll/advance service depends on affirmative election. |
| 28 | 3 | TP-LP-013 `trailer-interchange-lease-addendum` | Optional trailer rental/interchange follows trailer program election. |
| 29 | 3 | TP-LP-033 `ifta-administration-service-addendum` | IFTA is an optional ancillary service. |
| 30 | 3 | TP-LP-037 `ancillary-tax-permit-maintenance-rental-terms` | Umbrella ancillary terms depend on individual elections. |
| 31 | 4 | TP-LP-014 `equipment-delivery-condition-report` | First lifecycle artifact; depends on authoritative delivery event. |
| 32 | 4 | TP-LP-015 `flatbed-equipment-inventory` | Inventory follows delivery/assignment event. |
| 33 | 4 | TP-LP-016 `cargo-property-damage-chargeback-packet` | Damage chargeback follows claim event and deduction authority. |
| 34 | 4 | TP-LP-017 `walk-away-voluntary-termination-notice` | Exit notice depends on corrected walk-away/equipment obligations. |
| 35 | 4 | TP-LP-018 `equipment-return-checklist` | Return follows exit/return event and ownership role. |
| 36 | 4 | TP-LP-019 `final-settlement-statement` | Final accounting depends on settlement/payoff/reserve correctness. |
| 37 | 4 | TP-LP-023 `settlement-dispute-form` | Dispute form depends on correct settlement/deduction artifacts. |
| 38 | 5 | TP-LP-022 `business-training-acknowledgment` | Training acknowledgment is lower-risk and classification-nonproof. |
| 39 | 5 | TP-LP-029 `downtime-repair-market-hardship-policy` | Internal hardship policy depends on final economics/deduction posture. |
| 40 | 5 | TP-LP-025 `same-day-launch-readiness-checklist` | Launch gate should be redlined after all artifact dependencies are known. |
| 41 | 5 | TP-LP-035 `indiana-relocation-governance-checklist` | Scenario-only checklist is last and cannot bypass Illinois. |

## 6. Redline-drafting constraints and acceptance shape

### 6.1 Hard constraint: no regeneration before canon-compliance repair lands

Product-engineer remains the implementation owner for C-1/C-2/C-2A/H0. Compliance may prepare analysis and proposal redlines now, but must not regenerate authoritative HTML/DOCX/PDF or import new versions into the controlled legal workflow until the canon repair lands. Regenerating earlier would bake in defective applicability/economics/election facts.

### 6.2 Required post-repair verification classes

After product repair and before any regenerated Illinois package can be treated as counsel-review-ready, the test matrix must include at least:

- legacy LP four-program fixtures preserved exactly as approved;
- managed-OO illustrative/configurable 85–90% schedule blocked unless expressly approved;
- W-2 percentage, CPM, hourly and salary routing through payroll/pay-plan documents rather than contractor settlement;
- observed company-truck 1099 arrangement blocked pending qualified review;
- independent OO under review blocked pending classification approval;
- affiliated lessor/financier matrix flag and execution block;
- worker employed by an OO handled as a separate employment/payroll fact, not hidden by contractor forms;
- jurisdiction change and Illinois intrastate/interstate classification gates;
- past signed/generated versions immutable and unchanged;
- duplicate/withheld fees and missing evidence fail closed;
- correct Part 376 payment deadlines and employee final-wage separation.

### 6.3 Source-control requirements for eventual implementation

When implementation is later authorized, the implementing lane must:

1. version every changed template rather than silently editing current approved/pending versions;
2. preserve prior generated/signed artifacts immutably;
3. update inventory, document data, manifest applicability, document type, cross-references and hashes together;
4. regenerate HTML/DOCX/PDF only through the controlled generator;
5. run semantic parity validation across source/HTML/DOCX/PDF;
6. import immutable versions through the controlled database workflow;
7. record counsel-review scope/date and explicit blockers;
8. never represent automated validation or management acknowledgement as legal approval.

## 7. Immediate deliverables from this lane

This analysis is accompanied by two proposal-only drafting artifacts:

- `lane-evidence/compliance/illinois-redline-proposals-2026-12-17.md` — controlled-format clause/redline proposals for the 41-slug register.
- `lane-evidence/compliance/v5-legal-addenda-counsel-drafts-2026-12-17.md` — controlled-format V5 automation authorization, usage/marketplace order, and publisher term-sheet drafts for counsel.

Neither artifact is source modification, approval, regeneration, or execution authorization.
