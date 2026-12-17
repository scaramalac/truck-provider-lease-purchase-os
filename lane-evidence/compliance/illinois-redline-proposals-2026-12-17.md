# Illinois 41-Slug Redline Proposals — Controlled Legal Workflow Drafts

**Lane:** Compliance / legal-canon steward  
**Prepared:** 2026-12-17T02:45Z  
**Status:** PROPOSAL ONLY — NOT FOR SIGNATURE — NOT SOURCE MODIFICATION — NOT LEGAL APPROVAL.  
**Use:** counsel/document-owner redline preparation after canon-compliance repair. These are clause-level proposed redlines and drafting instructions, not regenerated documents.  
**Blocking constraint:** do not apply these proposals to `legal-package/documents-data.json` and do not regenerate HTML/DOCX/PDF until product-engineer's C-1/C-2/C-2A/H0 repair lands and Compliance probes flip.

## Controlled document format used here

Each document block uses this controlled format:

- **Document control:** current document ID/slug/version and proposal class.
- **Applicability revision:** who/what the revised form may apply to.
- **Canon defect dependencies:** C-1/C-2/C-2A/H0 impact.
- **Redline operations:** `RETAIN`, `DELETE`, `REPLACE`, or `INSERT` instructions keyed to existing section topics.
- **Blocking inputs:** facts/evidence/approvals that must exist before execution-oriented use.
- **Post-repair acceptance:** machine verification expected after product repair and eventual controlled regeneration.

Current actual versions are the `1.2.5-in-house-financing-architecture-review-pending-counsel-2026-12-11` family unless a document block says otherwise. Target versions are intentionally not assigned; version assignment belongs to the controlled legal workflow owner after counsel accepts a redline set.

## Shared clause library for counsel adaptation

The following clauses are proposal language for repeated use. They are not final legal text.

### CL-1 — Program-specific scope and worker-status boundary

> This form applies only to the specifically identified approved program, equipment, contracting parties, jurisdiction, and effective period stated in its completed schedule. It does not establish legal worker status and does not apply to an employee. Eligibility and actual working facts must be independently reviewed under applicable law before use. No optional service, deduction, financing, equipment obligation, or cost allocation is incorporated unless authorized by the signed effective-dated agreement and applicable law. Employee wages, reimbursements, deductions, benefits, and withholding are administered separately under applicable employment law. No provision waives a nonwaivable statutory right.

### CL-2 — Effective-dated version and no retroactive amendment

> This version applies only to transactions or events occurring on or after its stated effective date and only to the parties and program identified in it. It does not amend, reinterpret, or replace any previously signed or generated artifact. A change to program, worker classification, equipment structure, compensation method, jurisdiction, financing provider, or material legal fact requires review of whether a new version or signed amendment is required before use.

### CL-3 — Affirmative optional-service election

> No optional product, service, rental, insurance, tax or permit administration, fuel/toll/advance service, maintenance program, or other ancillary charge is elected or chargeable unless the contractor personally made an affirmative yes/no election for that specific service after receiving the exact applicable pricing and cancellation terms. The election record must identify the service, exact pricing-version identifier and content hash, contractor action, date/time, cancellation and refund mechanics, and evidence reference. A blank, pre-marked, default, bundled, management-entered, or inferred election is invalid.

### CL-4 — Related-party and independence evidence boundary

> No representation of equipment-lessor, lender, financing-provider, or affiliate independence may be made unless the transaction-specific ownership, management, control, financing-support, guarantee, family/proxy/nominee, and decision-independence matrix is complete, evidence-backed, hash-bound to this transaction, and approved within the required counsel review scope. Separate LLC formation alone is not evidence of independence. Unknown facts block execution-oriented use.

### CL-5 — W-2 separation

> If the worker is or may be an employee, compensation, timekeeping, overtime, minimum-wage, expense reimbursement, deduction, final-pay, benefits, tax withholding, workers' compensation, and dispute handling must be routed through the approved employment and payroll documents and processes. This contractor/owner-operator form is not a wage deduction authorization, pay plan, employment offer, or classification waiver.

### CL-6 — Canonical accelerated-ownership economics

> For the approved accelerated-ownership program, the contractor-facing cash price must equal documented vehicle purchase cost plus documented pre-sale reconditioning cost plus a separately itemized markup of exactly twenty-five percent of that documented acquisition-cost basis. The transaction must disclose the evidence source/date/reference for each component. Stated finance charge, residual, balloon, and purchase-option amount are zero. The exact integer-cent payment schedule must fully amortize the cash price with no remainder. The first two weekly payments are deferred, not waived, and are added to the end of the schedule. No contradictory financing charge, rate, residual, or purchase-option amount may appear.

### CL-7 — Walk-away no-purchase-right separation

> A walk-away lease does not create ownership, equity, purchase credit, a purchase right, a residual obligation, a balloon obligation, a financing charge, or a total-cost-to-own representation. Any separate purchase-option arrangement must be a separate fully disclosed, exact, signed, versioned schedule approved for that transaction; absent such a schedule, no purchase economics may appear.

### CL-8 — Narrow Illinois UI-exclusion scope

> The Illinois truck owner-operator analysis under 820 ILCS 405/212.1 is limited to unemployment-insurance law and only when every required fact is proven. It does not determine federal tax, wage-and-hour, workers' compensation, safety, contract, or other state-law status. No Indiana formation, relocation, label, or separate entity structure may be used to bypass Illinois or federal obligations.

### CL-9 — Evidence before activation, without wage/payment forfeiture

> If classification, equipment ownership, financing, insurance, authority, jurisdiction, tax, or required approval facts are unresolved, new activation subject to those facts is blocked. Blocking new activation does not waive or permit withholding of compensation, wages, refunds, or other amounts already legally due.

## Wave 1 — classification and operating spine

### 01 — TP-LP-027 `independent-contractor-1099-onboarding-certification`

**Applicability revision:** eligible reviewed contractors only; never a universal driver/worker certification.  
**Canon defect dependencies:** C-1 direct; C-2 indirect; C-2A direct; H0 direct.

Redline operations:

1. **REPLACE** section 1 universal intent with: observed tax reporting, reviewed legal classification, payer, worker relationship, equipment/control, jurisdiction, reviewer, authority, evidence and effective date must be separately recorded. Include CL-1 and CL-5.
2. **INSERT** a classification-status enum concept in plain language: unresolved / approved for a stated scope / disapproved / approval expired. Do not use database jargon in the contract text.
3. **RETAIN** the warning that labels and signatures do not determine classification.
4. **REPLACE** any implication that Form 1099-NEC establishes status with: Form 1099-NEC is a reporting consequence only after classification review.
5. **INSERT** CL-8 and CL-9.
6. **INSERT** an employee/observed-1099 routing paragraph: company-truck or nonqualifying observed 1099 arrangements open a review case and cannot use this certification as authorization.

Blocking inputs: actual worker/payer/entities, equipment title/lease/lien facts, control/investment/profit-loss facts, jurisdictions, evidence references, reviewer identity/date/authority, scope and expiry.  
Post-repair acceptance: observed company-truck 1099 and independent-OO-under-review fixtures block activation; eligible contractor fixture can use the certification only with complete evidence.

### 02 — TP-LP-001 `independent-contractor-operating-agreement`

**Applicability revision:** approved LP or eligible owner-operator contractor transactions only; not employees; managed OO requires its own approved master/schedule.  
**Canon defect dependencies:** C-1 direct; C-2 indirect; C-2A direct; H0 direct.

Redline operations:

1. **INSERT** CL-1 and CL-2 at the parties/scope boundary.
2. **RETAIN** the existing no-forced-dispatch, Part 376, records, audit, settlement and nonwaiver protections for eligible contractor scope.
3. **REPLACE** section 4 with a program-incorporation clause that preserves legacy LP trailer options exactly for existing LP scope, but makes compensation governed by the effective-dated program schedule rather than a universal embedded rate statement.
4. **INSERT** a managed-OO boundary: illustrative/configurable percentages are not operative unless stated in a signed approved schedule.
5. **INSERT** CL-5 and CL-9.
6. **RETAIN** section 15 Illinois independence direction, but **REPLACE** assertion-based independence with matrix/evidence language from CL-4.
7. **REPLACE** blank initial term and dispute terms with explicit pre-signing material blockers; no silent fallback.

Blocking inputs: classification approval, exact program/version, contractor/carrier identity, initial term, dispute forum terms, equipment structure evidence.  
Post-repair acceptance: legacy LP fixture still receives the agreement; W-2 fixture does not; unapproved managed-OO fixture blocks.

### 03 — TP-LP-026 `illinois-compliance-structural-addendum`

**Applicability revision:** Illinois operations/governing-law scoped schedules for LP, eligible OO, employee route, and observed/unverified arrangements through distinct sub-schedules.  
**Canon defect dependencies:** C-1 direct; C-2 direct; C-2A direct; H0 direct.

Redline operations:

1. **RETAIN** narrow 212.1 analysis, independent-equipment warnings, and Indiana warning.
2. **INSERT** CL-8 prominently near section 1.
3. **REPLACE** any owner-verified but unbound matrix reference with explicit hash-bound transaction matrix artifact reference and CL-4.
4. **INSERT** separate sub-schedules: LP contractor route, managed-OO route, W-2 employee route, observed/unverified 1099 blocked route.
5. **INSERT** Illinois intrastate/interstate classification evidence fields and effective dates.
6. **INSERT** wage/payroll routing and nonwaiver language from CL-5/CL-9.
7. **REPLACE** go/no-go blanks with explicit blocking inputs and scope-limited approvals; approval of one program/fact set must not be represented as global approval.

Blocking inputs: 212.1 matrix, counsel/tax review, intrastate status, equipment source, worker classification, tax/title/UCC facts.  
Post-repair acceptance: affiliated-lessor/unknown-matrix fixture blocks; Indiana workaround cannot unblock Illinois.

### 04 — TP-LP-002 `equipment-lease-part-376-addendum`

**Applicability revision:** LP and eligible OO carrier-equipment leases only when actual equipment/party facts exist; employee equipment use uses separate receipt/policy documents.  
**Canon defect dependencies:** C-1 direct; C-2 indirect; C-2A direct; H0 direct.

Redline operations:

1. **INSERT** CL-1/CL-2 scope language without weakening mandatory Part 376 protections.
2. **REPLACE** party/equipment/duration blanks with explicit authoritative references to the equipment schedule and financing-election artifact.
3. **INSERT** actual owner/lessor/lienholder identity and role separation; no carrier authority rental or transfer.
4. **RETAIN** statutory payment timing, rated freight documentation, chargeback evidence, escrow, insurance and termination receipt protections.
5. **INSERT** employee-boundary clause from CL-5.
6. **INSERT** CL-4 for lessor independence where Illinois reliance or affiliate facts exist.

Blocking inputs: exact equipment, owner/lessor/carrier identities, lease dates/term, receipts, compensation/cost allocations, jurisdiction and program version.  
Post-repair acceptance: lease cannot generate before equipment election/matrix facts exist; employee equipment receipt is not this lease.

### 05 — TP-LP-006 `compensation-accessorial-addendum`

**Applicability revision:** legacy LP compensation schedule plus separately approved managed-OO schedule; no W-2 pay plan.  
**Canon defect dependencies:** C-1 indirect; C-2 direct; C-2A direct; H0 indirect.

Redline operations:

1. **RETAIN** exact legacy LP four-option 77/70 economic terms for existing LP scope.
2. **INSERT** scope clause: those options are trailer/program configurations, not worker classifications.
3. **INSERT** effective-dated managed-OO compensation schedule reference; illustrative 85–90% is not an approved term unless separately selected and signed.
4. **INSERT** CL-5: W-2 percentage/CPM/hourly/salary compensation is payroll wages and governed by employment/payroll documents.
5. **REPLACE** startup truck-payment deferral references with exact canonical economics reference: first two payments deferred, not waived, added to schedule end, no interest/fee, exact payment count unaffected.
6. **INSERT** double-charge and evidence-backed pass-through protections tied to exact optional-service elections.

Blocking inputs: program/version, exact revenue base, accessorial evidence rules, approved OO percentage if any, equipment economics hash.  
Post-repair acceptance: four legacy LP fixtures remain stable; managed-OO/W-2 fixtures use separate schedules or block.

### 06 — TP-LP-031 `trailer-program-selection-cost-disclosure`

**Applicability revision:** LP legacy trailer selection and separately approved OO rental/discount elections only.  
**Canon defect dependencies:** C-1 direct; C-2 indirect; C-2A direct; H0 indirect.

Redline operations:

1. **RETAIN** legacy four-option comparison for LP scope.
2. **INSERT** no-preselection and affirmative-election language modeled on CL-3.
3. **INSERT** optional OO rental/discount schedule boundary: separate provider, exact service, cancellation, ownership/control disclosure, no forced use.
4. **INSERT** duplicate-charge prohibition against inclusive trailer/tire coverage.
5. **INSERT** CL-5: employee equipment use does not use this contractor cost disclosure.

Blocking inputs: exact selection, effective date, provider, included/excluded service table, version/hash evidence.  
Post-repair acceptance: no default checked option; changing selection requires superseding affirmative election.

### 07 — TP-LP-030 `part-376-schedule-a-operating-cost-allocation`

**Applicability revision:** program-specific completed Schedule A for LP/eligible OO equipment leases; employee cost allocation internal only.  
**Canon defect dependencies:** C-1 direct; C-2 indirect; C-2A direct; H0 indirect.

Redline operations:

1. **RETAIN** mandatory completion warning and no-double-charge controls.
2. **REPLACE** hard-coded percentage presentation with reference to the exact effective-dated compensation schedule while preserving legacy LP values inside that schedule.
3. **INSERT** a completion matrix: each revenue/cost row must state responsible party, evidence, calculation, included-versus-separate status and effective date.
4. **INSERT** optional-service election version/hash references where a cost is contractor-chargeable.
5. **INSERT** CL-5; internal employee cost allocation is not a contractor deduction schedule.

Blocking inputs: completed allocations, program version, evidence references, optional-service election hashes.  
Post-repair acceptance: incomplete allocation hard-fails generation; employee cost allocation never appears as contractor deduction.

## Wave 2 — equipment financing, ownership, and related-party artifacts

### 08 — TP-LP-040 `contractor-equipment-financing-election-acknowledgment`

**Applicability revision:** approved contractor equipment-financing transactions only; exactly one voluntary structure.  
**Canon defect dependencies:** C-1 direct; C-2 indirect; C-2A direct; H0 direct.

Redline operations:

1. **REPLACE** unchecked option rows with a controlled election table requiring exactly one affirmative contractor mark and two visible non-elections.
2. **INSERT** owner/provider/Equipment Group legal name/address fields bound to the selected structure; unselected structures remain visibly unselected.
3. **INSERT** artifact identity/version/content hash, contractor action evidence, date/time, request key or equivalent durable evidence reference, and supersession lineage.
4. **INSERT** compensation-neutrality language: compensation/program terms are not conditioned on which lawful financing structure is selected.
5. **INSERT** CL-4 and explicit TP-LP-048 artifact hash reference.
6. **INSERT** no-management-substitution rule: management preparation is not contractor election.

Blocking inputs: exactly one affirmative contractor action, identities/addresses, evidence reference, artifact hash/version, matrix hash/version.  
Post-repair acceptance: no-selection, multiple-selection, management-only selection, hash tamper, or mismatched equipment/contractor fails generation/signing.

### 09 — TP-LP-028 `equipment-group-tri-party-lease-consent`

**Applicability revision:** approved related-party financing only after factual matrix and counsel approval.  
**Canon defect dependencies:** C-1 direct; C-2 direct; C-2A direct; H0 direct.

Redline operations:

1. **RETAIN** structural chain, no freight leverage, default separation and payment-routing protections.
2. **REPLACE** independence representation with conditional evidence-backed language; where common ownership/control exists, state affiliation truthfully rather than independence.
3. **INSERT** CL-4 and exact matrix artifact ID/version/hash fields.
4. **INSERT** exact financing-election artifact ID/version/hash cross-reference.
5. **INSERT** Equipment Group in-house incompatibility warning for Illinois 212.1 reliance where common control exists.
6. **INSERT** carrier-exit equipment payment continuation instructions as facts, not as leverage over freight/settlement.

Blocking inputs: complete matrix, counsel approval, exact election artifact, provider/Equipment Group identities, exit/payment routing facts.  
Post-repair acceptance: Equipment Group cannot render as independent merely because separate LLC; incomplete matrix blocks use.

### 10 — TP-LP-005 `equipment-schedule`

**Applicability revision:** equipment transactions with actual title/lessee/lienholder and approved program/election evidence.  
**Canon defect dependencies:** C-1 indirect; C-2 direct; C-2A direct; H0 direct.

Redline operations:

1. **REPLACE** economics blanks with canonical object references: documented vehicle purchase cost, reconditioning cost, acquisition-cost basis, exact 25% markup, cash price, down payment, weekly payment, payment count and fixed two-week deferral.
2. **INSERT** CL-6 for accelerated ownership.
3. **INSERT** branch rule: walk-away schedules use walk-away terms only and must omit purchase economics under CL-7.
4. **INSERT** title/lessee/lienholder/security-party identity matrix cross-reference.
5. **REPLACE** any variable deferral or approximate month-to-week derivation with exact week count.

Blocking inputs: acquisition evidence, valuation evidence, canonical economics hash, financing election, equipment identity.  
Post-repair acceptance: F-ACC exact `$54,080 + $13,520 = $67,600`, `104 × $650`, zero residual/finance charge; nonexact arithmetic fails.

### 11 — TP-LP-032 `equipment-purchase-financial-disclosure`

**Applicability revision:** LP or optional approved purchase/financing only; never automatic for managed OO or employee.  
**Canon defect dependencies:** C-1 direct; C-2 direct; C-2A direct; H0 direct.

Redline operations:

1. **RETAIN** requirement to disclose acquisition cost, reconditioning and exactly 25% markup.
2. **INSERT** CL-6 exact arithmetic/evidence fields.
3. **REPLACE** all financing-cost/rate/residual placeholders with canonical zero values for the fixed program, or block if a different counsel-approved structure exists.
4. **INSERT** actual purchase election artifact/hash reference.
5. **INSERT** valuation/evidence source/date/reference requirements.

Blocking inputs: purchase election, acquisition/reconditioning evidence, valuation, exact schedule, provider/matrix references.  
Post-repair acceptance: deleting acquisition facts hard-fails; `$45,000/$22,601/$1` legacy defect inputs fail.

### 12 — TP-LP-003 `lease-purchase-agreement`

**Applicability revision:** accelerated LP only after exactly-one election and canonical economics validation.  
**Canon defect dependencies:** C-1 direct; C-2 direct; C-2A direct; H0 direct.

Redline operations:

1. **RETAIN** contractor-protective payment ledger, early payoff, walk-away, defined default, mitigation and title-transfer controls.
2. **INSERT** CL-6 and replace variable/editable economics with canonical object references.
3. **INSERT** mutual-exclusion clause: accelerated ownership and walk-away cannot both be operative for the same equipment at the same time.
4. **REPLACE** first-N or approximate deferral phrasing with fixed first-two-week deferral added to end.
5. **INSERT** related-party/election artifact references and CL-4.
6. **INSERT** no hidden finance charge/embedded return contradiction control.

Blocking inputs: accelerated election, canonical economics hash, provider/matrix facts, title/security facts, counsel characterization.  
Post-repair acceptance: canonical accelerated fixture passes; walk-away fixture does not generate this agreement.

### 13 — TP-LP-004 `walk-away-lease-option-addendum`

**Applicability revision:** approved walk-away lease branch only.  
**Canon defect dependencies:** C-1 direct; C-2 direct; C-2A direct; H0 direct.

Redline operations:

1. **INSERT** CL-7 as controlling economics language.
2. **REPLACE** optional purchase-option language with strict separation: absent a complete separately signed exact purchase-option schedule, no purchase right/economics exist.
3. **INSERT** mutual-exclusion cross-reference to TP-LP-003/040.
4. **REPLACE** lease-term placeholder with jurisdiction/program-specific exact term; Illinois canonical fixture maximum three years unless counsel approves otherwise.
5. **INSERT** fixed first-two-payment deferral if applicable to the walk-away program, with no interest/fee/waiver ambiguity.
6. **INSERT** equipment lessor identity/matrix evidence reference.

Blocking inputs: walk-away election, weekly payment, maximum term/end date, lessor identity/matrix facts.  
Post-repair acceptance: F-WALK renders no purchase economics and cannot coexist with accelerated ownership.

### 14 — TP-LP-038 `equipment-purchase-agreement`

**Applicability revision:** actual approved purchase only.  
**Canon defect dependencies:** C-1 direct; C-2 direct; C-2A direct; H0 direct.

Redline operations:

1. **INSERT** CL-1/CL-2 and actual-purchase-election gate.
2. **INSERT** CL-6 where the purchase is part of the canonical accelerated program; otherwise block pending separate counsel-approved economics.
3. **INSERT** no default routing for managed OO/company driver.
4. **INSERT** exact payoff/title/lien completion cross-references.

Blocking inputs: affirmative purchase election, exact price/evidence/payment facts, provider/matrix facts, counsel approval.  
Post-repair acceptance: no purchase agreement appears for managed OO/W-2 without explicit approved purchase artifact.

### 15 — TP-LP-039 `equipment-financing-cost-payment-disclosure`

**Applicability revision:** approved equipment financing only.  
**Canon defect dependencies:** C-1 direct; C-2 direct; C-2A direct; H0 direct.

Redline operations:

1. **INSERT** exact canonical schedule reference/hash.
2. **REPLACE** generic interest/fee/balloon placeholders with exact zero/charge-free fixed-program facts or explicit counsel-approved alternatives.
3. **INSERT** related-party and contractor-choice disclosure linked to TP-LP-040/048 artifact hashes.
4. **INSERT** prepayment/early payoff exact arithmetic and no remainder requirement.

Blocking inputs: exact financing schedule, characterization review, election/matrix hashes.  
Post-repair acceptance: cross-document mismatch in any cent/date/count/hash fails.

### 16 — TP-LP-024 `security-interest-ucc-authorization`

**Applicability revision:** verified secured equipment financing only.  
**Canon defect dependencies:** C-1 direct; C-2 direct; C-2A direct; H0 direct.

Redline operations:

1. **INSERT** no-blanket-lien scope limitation.
2. **REPLACE** collateral/debtor/secured-party blanks with exact election/matrix/provider facts.
3. **INSERT** release-upon-verified-payoff and walk-away accounting linkage.
4. **INSERT** counsel-approved authority/perfection review requirement.

Blocking inputs: debtor/secured-party authority, collateral, filing facts, financing artifact hash, release conditions.  
Post-repair acceptance: no UCC artifact without verified financing election/matrix; release occurs only after exact zero payoff or required accounting.

### 17 — TP-LP-041 `equipment-default-cure-repossession-disposition-procedure`

**Applicability revision:** approved financing only, after counsel review.  
**Canon defect dependencies:** C-1 direct; C-2 direct; C-2A direct; H0 direct.

Redline operations:

1. **RETAIN** execution blocker and prohibited funding/evidence-preservation controls.
2. **INSERT** exact default/cure amounts sourced from canonical payment ledger, not manually entered approximations.
3. **INSERT** notice/cure/disposition/reddemption facts as blocking inputs.
4. **INSERT** related-party control/conflict review reference.
5. **INSERT** no automatic repossession and no freight/settlement leverage outside reviewed process.

Blocking inputs: counsel-approved default definitions, exact ledger, notices, disposition method, provider/control evidence.  
Post-repair acceptance: incorrect payoff/default arithmetic or incomplete matrix blocks execution-oriented use.

### 18 — TP-LP-020 `title-transfer-bill-sale-lien-release`

**Applicability revision:** actual completed approved payoff/asset transfer only.  
**Canon defect dependencies:** C-1 direct; C-2 direct; C-2A direct; H0 direct.

Redline operations:

1. **INSERT** authoritative payoff-completion event requirement.
2. **INSERT** exact final-zero balance and no residual/purchase-option remainder requirement for canonical program.
3. **INSERT** secured-party/lienholder identity from verified matrix/provider facts.
4. **INSERT** government filing/title delivery facts as completion inputs.

Blocking inputs: final payment confirmation, exact zero balance, title/lien authority, provider identity.  
Post-repair acceptance: no title artifact before payoff event; nonzero remainder blocks completion.

## Wave 3 — deductions, reserves, insurance, and optional services

### 19 — TP-LP-007 `settlement-deduction-chargeback-authorization`

**Applicability revision:** LP/eligible OO contractor settlements only; employee deductions separate.  
**Canon defect dependencies:** C-1 direct; C-2 direct; C-2A direct; H0 indirect.

Redline operations: replace deduction categories with exact artifact/election references; insert CL-3/CL-5; require canonical equipment schedule hash for truck-payment deductions; retain protected-floor and evidence-backed chargeback controls; prohibit duplicate/unauthorized deductions.  
Blocking inputs: signed elections, exact schedule hashes, evidence references, employee-status boundary.  
Post-repair acceptance: no ancillary/equipment deduction without correct lineage and arithmetic.

### 20 — TP-LP-021 `driver-facing-total-cost-disclosure`

**Applicability revision:** program-specific LP/OO disclosure; employee pay disclosure separate.  
**Canon defect dependencies:** C-1 indirect; C-2 direct; C-2A direct; H0 direct.

Redline operations: insert CL-6/CL-7 as applicable; require actual program-specific included/excluded cost table; prohibit guaranteed earnings; label scenarios dated/non-promissory; disclose related-party financing truthfully.  
Blocking inputs: canonical economics, elections, actual program costs, scenario assumptions.  
Post-repair acceptance: no contradictory legacy default economics; managed OO/W-2 do not receive LP cost presentation.

### 21 — TP-LP-036 `optional-services-election-disclosure`

**Applicability revision:** voluntary contractor ancillary elections only.  
**Canon defect dependencies:** C-1 direct; C-2A direct.

Redline operations: make affirmative yes/no rows personally marked; require exact pricing-version ID/hash/cancellation/refund terms; prohibit blank/pre-marked/default/bundled rows; insert independent vendor choice and no-retaliation/non-conditioning language.  
Blocking inputs: signed rows, exact version hashes, consent evidence, cancellation/proration facts.  
Post-repair acceptance: management checkbox alone never generates an optional-service artifact or charge.

### 22 — TP-LP-008 `maintenance-reserve-agreement`

**Applicability revision:** standard canonical LP/OO maintenance reserve unless a versioned optional variant is lawfully elected; never employee payroll reserve.  
**Canon defect dependencies:** C-1 direct; C-2 indirect; C-2A direct.

Redline operations: state standard $0.12/total-mile program as the default canonical program only where applicable; if optional variant is used, require signed TP-LP-036 exact election; retain total-mile/ELD/hubodometer/reconciliation/ownership/refund/interest protections; insert CL-5.  
Blocking inputs: program variant, mileage source, escrow accounting, election evidence where optional.  
Post-repair acceptance: canonical package includes TP-LP-008; optional unrecorded variant produces no charge.

### 23 — TP-LP-009 `tire-reserve-agreement`

**Applicability revision:** applicable covered-equipment transactions; not a management checkbox.  
**Canon defect dependencies:** C-1 direct; C-2 indirect; C-2A direct.

Redline operations: state always-on $0.018/total-mile requirement where program applies; prohibit duplicate tire charge except documented exclusions; retain ownership/use/refund/accounting protections.  
Blocking inputs: covered equipment/program facts, mileage source, accounting evidence.  
Post-repair acceptance: canonical accelerated package includes TP-LP-009 and no elective boolean can remove it.

### 24 — TP-LP-010 `security-escrow-agreement`

**Applicability revision:** currently nonoperative/reference-only unless counsel approves a distinct lawful security escrow program.  
**Canon defect dependencies:** C-1 direct; C-2 indirect; C-2A direct.

Redline operations: add conspicuous nonoperative/reference-only control; prohibit deduction authorization or signature/operative use in canonical package; if future activation is approved, require specified uses/accounting/interest/return timing and exact version.  
Blocking inputs: counsel activation decision and complete escrow facts before any operative use.  
Post-repair acceptance: canonical generation does not create operative/signature TP-LP-010.

### 25 — TP-LP-011 `insurance-elections-certificates`

**Applicability revision:** LP/OO insurance facts and voluntary elections with certificates; W-2 fleet coverage separate.  
**Canon defect dependencies:** C-1 direct; C-2 indirect; C-2A direct.

Redline operations: require insurer, named insured, policy number, coverage, limits, deductibles, dates, loss payee, exact contractor/carrier costs, cancellation and independent coverage rights; no modeling amount as premium; use CL-3/CL-5.  
Blocking inputs: complete policy/cost/election facts and certificates.  
Post-repair acceptance: no insurance charge without exact signed lineage and complete facts.

### 26 — TP-LP-034 `supplemental-insurance-participation-disclosure`

**Applicability revision:** elected supplemental insurance only.  
**Canon defect dependencies:** C-1 direct; C-2A direct.

Redline operations: require voluntary exact election, licensing/provider review, cost/compensation disclosure, cancellation/proration/refund and claim documentation; prohibit auto-enrollment and double charging.  
Blocking inputs: coverage/provider/policy/cost/election evidence.  
Post-repair acceptance: no artifact/charge without exact-version signed election.

### 27 — TP-LP-012 `fuel-card-toll-advance-agreement`

**Applicability revision:** elected fuel/toll/advance services only; employee reimbursement separate.  
**Canon defect dependencies:** C-1 direct; C-2A direct.

Redline operations: require affirmative election, actual advance/reconciliation evidence, exact fees/discounts/pass-through treatment, repayment timing and cancellation; insert CL-5.  
Blocking inputs: election evidence, provider/fees, transaction reconciliation source.  
Post-repair acceptance: fuel slug cannot be manufactured from management checkbox.

### 28 — TP-LP-013 `trailer-interchange-lease-addendum`

**Applicability revision:** optional trailer rental/interchange where elected and lawful.  
**Canon defect dependencies:** C-1 direct; C-2 indirect; C-2A direct; H0 indirect.

Redline operations: separate optional rental contract from carrier equipment lease; identify provider/ownership/control/affiliate relationship; disclose rent/included items/tires/damage/return/cancellation; prohibit forced rental and duplicate inclusive charges.  
Blocking inputs: trailer/provider/term/rent/election facts.  
Post-repair acceptance: optional rental absent exact election does not generate or charge.

### 29 — TP-LP-033 `ifta-administration-service-addendum`

**Applicability revision:** elected IFTA administration only.  
**Canon defect dependencies:** C-1 direct; C-2A direct.

Redline operations: disclose exact jurisdiction, filing authority, government pass-through, service fee, evidence/reconciliation, cancellation/refund and error correction; use CL-3.  
Blocking inputs: election, jurisdiction, fee/pass-through facts, filing authority.  
Post-repair acceptance: no IFTA service artifact/charge without signed exact election.

### 30 — TP-LP-037 `ancillary-tax-permit-maintenance-rental-terms`

**Applicability revision:** only elected ancillary services; fleet/internal costs separate.  
**Canon defect dependencies:** C-1 direct; C-2 indirect; C-2A direct; H0 indirect.

Redline operations: require service-by-service exact election references; disclose public/government pass-through separately from provider fees; identify affiliate shop/rental entity relationships and alternatives; cancellation/refund/record/dispute controls.  
Blocking inputs: service elections, provider entities, government amounts, affiliate disclosures.  
Post-repair acceptance: umbrella schedule does not activate any service by itself.

## Wave 4 — lifecycle/event artifacts

### 31 — TP-LP-014 `equipment-delivery-condition-report`

**Applicability revision:** any assigned equipment after actual delivery/assignment event; role-aware.  
**Canon defect dependencies:** C-1 direct; C-2 indirect; C-2A direct; H0 indirect.

Redline operations: separate contractor LP/OO delivery receipt from employee equipment receipt; require photos/condition/odometer/accessories/source facts; no automatic liability/deduction.  
Blocking inputs: authoritative delivery event and equipment facts.  
Post-repair acceptance: no artifact before event.

### 32 — TP-LP-015 `flatbed-equipment-inventory`

**Applicability revision:** relevant assigned flatbed/equipment inventory after source event.  
**Canon defect dependencies:** C-1 direct; C-2A direct.

Redline operations: identify owner/assignment/source/effective dates; imported inventory remains evidence, not a new operational system; no automatic replacement liability.  
Blocking inputs: delivery/inventory event and itemized source data.  
Post-repair acceptance: initial package does not fabricate inventory form.

### 33 — TP-LP-016 `cargo-property-damage-chargeback-packet`

**Applicability revision:** LP/OO authorized damage claim process only; employees routed to incident/process review.  
**Canon defect dependencies:** C-1 direct; C-2A direct.

Redline operations: require prior written itemization, evidence, responsibility analysis, contractor response and final notice before any deduction; insert CL-5.  
Blocking inputs: authoritative claim event, evidence packet, deduction authority.  
Post-repair acceptance: no packet/deduction without event/evidence.

### 34 — TP-LP-017 `walk-away-voluntary-termination-notice`

**Applicability revision:** LP/OO walk-away or voluntary exit event as applicable.  
**Canon defect dependencies:** C-1 direct; C-2 direct; C-2A direct; H0 direct.

Redline operations: separate carrier-service termination from equipment obligation; state exact amounts/evidence; preserve cure/exit/statutory rights; equipment financing continuation instructions must come from verified provider artifact; employee separation separate.  
Blocking inputs: exit event, equipment/provider facts, exact balances, return logistics.  
Post-repair acceptance: no automatic penalty/withholding; exact financing continuation is artifact-backed.

### 35 — TP-LP-018 `equipment-return-checklist`

**Applicability revision:** LP/OO lessor return or company equipment return through correct role-specific route.  
**Canon defect dependencies:** C-1 direct; C-2 indirect; C-2A direct; H0 indirect.

Redline operations: separate lessor return versus employee return; joint inspection and ordinary-wear evidence required; no automatic withholding or deduction.  
Blocking inputs: return event, equipment/provider roles, inspection evidence.  
Post-repair acceptance: employee return cannot use contractor deduction process.

### 36 — TP-LP-019 `final-settlement-statement`

**Applicability revision:** LP/OO contractor final settlement; employee final wages through payroll.  
**Canon defect dependencies:** C-1 direct; C-2 direct; C-2A direct; H0 direct.

Redline operations: require exact compensation/deduction/reserve/escrow/payoff accounting; equipment financing payoff/direct-payment reconciliation; undisputed amounts not delayed; insert CL-5/CL-9.  
Blocking inputs: final settlement event and exact ledger balances.  
Post-repair acceptance: canonical payoff ends exactly at zero; employee final wages absent.

### 37 — TP-LP-023 `settlement-dispute-form`

**Applicability revision:** LP/OO contractor settlement disputes; employee payroll dispute separate.  
**Canon defect dependencies:** C-1 direct; C-2 indirect; C-2A direct.

Redline operations: preserve no-waiver/no-retaliation; require evidence and review deadline; route employee payroll disputes separately; no waiver of government complaint rights.  
Blocking inputs: dispute event, settlement line, evidence, reviewer/deadline.  
Post-repair acceptance: dispute form cannot waive statutory/payment rights.

## Wave 5 — acknowledgments, internal policy, and verification controls

### 38 — TP-LP-022 `business-training-acknowledgment`

**Applicability revision:** optional LP/OO business training where applicable; mandatory safety training handled separately by law/policy.  
**Canon defect dependencies:** C-1 indirect; C-2 indirect; C-2A direct.

Redline operations: state training is not classification evidence, earnings promise or waiver; use actual program/cost assumptions; employee training separate.  
Blocking inputs: audience/program/training completion facts.  
Post-repair acceptance: form cannot be used to prove independent-contractor status.

### 39 — TP-LP-029 `downtime-repair-market-hardship-policy`

**Applicability revision:** internal LP/OO policy only with approved program terms; employee downtime/pay separate.  
**Canon defect dependencies:** C-1 indirect; C-2 indirect; C-2A indirect; H0 indirect.

Redline operations: preserve lawful deferral/disclosure/protected-floor concepts; require exact program/version applicability; prohibit hardship policy from altering canonical payment arithmetic or employee wages.  
Blocking inputs: program/version, deferral rules, payroll review where relevant.  
Post-repair acceptance: internal policy cannot override exact contract/payment facts.

### 40 — TP-LP-025 `same-day-launch-readiness-checklist`

**Applicability revision:** internal program-specific activation gate.  
**Canon defect dependencies:** C-1 indirect; C-2 indirect; C-2A indirect; H0 direct.

Redline operations: replace static document list with dependency-driven matrix; require classification, program/version, equipment financing election, related-party matrix, insurer, tax, authority, jurisdiction, exact contract version, unresolved-field clearance and counsel approvals; block only affected activation; insert CL-9.  
Blocking inputs: all cross-document facts/approvals/hashes.  
Post-repair acceptance: incomplete matrix/election/economics block affected activation; checklist cannot fabricate approval.

### 41 — TP-LP-035 `indiana-relocation-governance-checklist`

**Applicability revision:** scenario-only internal governance checklist; not Illinois launch authority.  
**Canon defect dependencies:** C-1 indirect; C-2 indirect; C-2A indirect; H0 direct.

Redline operations: retain non-delegable responsibility and historical preservation; state Indiana formation/relocation does not bypass Illinois/federal obligations; require substance, insurance, registration, tax, contractor-protection and related-party evidence.  
Blocking inputs: actual operational facts, jurisdiction review, counsel/tax approvals.  
Post-repair acceptance: Indiana scenario cannot cure Illinois 212.1 or H0 independence defects.

## Cross-cutting redline completion requirements

Before any proposal is applied to source, the document owner must create a counsel decision matrix containing at least: source section, proposed operation, exact legal issue, facts required, authorities to verify, affected programs/jurisdictions, approval owner, effective date, regression fixture, and whether the change is textual only or requires product applicability/data changes. A textual edit that requires missing product facts is not implementation-complete.

No proposal above authorizes:

- changing signed/historical artifacts;
- treating observed 1099 arrangements as validated classification;
- activating managed-OO pricing;
- treating illustrative 85–90% compensation as approved;
- executing Equipment Group/in-house financing;
- rendering independence without evidence;
- generating or signing any document;
- weakening synthetic/nonexecution controls.
