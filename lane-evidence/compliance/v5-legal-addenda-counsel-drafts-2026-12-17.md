# V5 Legal Addenda — Counsel Drafts in Controlled Legal Workflow Format

**Lane:** Compliance / legal-canon steward  
**Prepared:** 2026-12-17T02:55Z  
**Status:** DRAFTS FOR COUNSEL — NOT FOR SIGNATURE — NOT CUSTOMER TERMS — NOT MARKETPLACE ACTIVATION — NOT LEGAL APPROVAL.  
**Confidentiality boundary:** exact confidential commercial pricing, revenue-share, roadmap and customer-specific values are intentionally left as bracketed schedule inputs rather than copied from the private V5 planning set into this public-repository evidence artifact. Counsel/document owner can populate them inside the approved private workflow.  
**Identifier control:** TP-LP-042 through TP-LP-049 are already occupied in the actual legal package. These drafts therefore use temporary non-colliding `TP-V5-*` identifiers pending authoritative document-ID assignment.

---

# Draft 1 — Customer Automation Authorization Schedule

## Document control

- **Proposed document ID:** TP-V5-AUTO-001
- **Proposed slug:** `customer-automation-authorization-schedule`
- **Proposed version:** `0.1.0-counsel-draft-2026-12-17`
- **Status:** DRAFT FOR COUNSEL — NOT FOR SIGNATURE
- **Document type:** customer schedule / authorization control
- **Execution scope:** commercial SaaS automation authorization schedule; no transport contract, employment agreement, financing agreement, or regulated-service agreement
- **Parties:** Customer legal entity and HaulStrata/provider legal entity, each to be completed
- **Effective date:** BLOCKING INPUT
- **Counsel-review status:** COUNSEL REVIEW REQUIRED
- **Execution approval:** blocked until signed master subscription/order, DPA, connector authorizations, recipe registry/version verification and customer-specific approvals exist

## Purpose and precedence

This Schedule authorizes only the specifically listed automation recipes, connectors, operation types, data scope, recipients, limits, autonomy modes and expiry periods stated in Schedule A. It does not authorize any other access, automation, write-back, external action, data use or regulated service. If this Schedule conflicts with the master subscription agreement, order form, data processing agreement, policy or applicable law, counsel must determine precedence before activation.

## Draft operative provisions for counsel adaptation

### 1. Customer designation and administrator authority

Customer [legal entity] designates [authorized administrator name/title/email] as its initial automation administrator. Customer represents that the administrator has authority to configure and approve only the permissions expressly listed in this Schedule. Provider may require evidence of administrator authority and may suspend automation if authority is uncertain or revoked.

### 2. Schedule A controlled authorization table

Each automation authorization must be separately row-completed with at least:

| Required field | Required content |
|---|---|
| recipe ID/version | exact registered recipe identifier and version |
| approved connector/system | exact provider/system/environment |
| operation type | read, notify, draft, recommend, prepare, or specifically authorized write |
| data scope | exact entities, assets, people, documents, accounts, date ranges and fields |
| recipient/destination | exact recipient, endpoint, queue or system |
| autonomy mode | L0 observe / L1 notify / L2 recommend or draft / L3 approve-and-execute / L4 specifically preauthorized low-risk execution |
| transaction/spending limit | exact amount, count, frequency, budget or other limit |
| approval requirement | actor, role, segregation/dual approval requirement, expiry |
| source snapshot | authoritative source record/version/time required before action |
| effective/expiry time | exact activation and expiration |
| rollback/reconciliation method | approved compensation, manual reconciliation, or no-reversal restriction |
| status | enabled, paused, revoked, expired, or blocked |

Blank, ambiguous, stale, overbroad or mismatched rows are disabled.

### 3. Exact-approval requirement

Customer approval must be affirmative and bound to the exact proposed action payload or payload digest, source snapshot, recipient/destination, amount or count where relevant, expiry, actor, recipe version, policy version and connector. A material change requires new approval. Subscription purchase, marketplace installation, entitlement, or use of the software does not itself authorize access or action.

### 4. Prohibited automation

No automation may, without a separately signed and legally approved authorization:

- make, initiate, redirect, reverse or settle a payment;
- post payroll, contractor settlement, ledger or accounting entries;
- move escrow or reserve funds;
- execute, amend, terminate or repudiate a contract;
- transfer title, perfect/release a lien, repossess or dispose of equipment;
- determine worker classification or make an employment decision;
- override safety, hours-of-service, ELD, inspection or compliance controls;
- create or alter ELD records;
- change insurance, lending, factoring, tax, permit or legal obligations;
- write to external financial, payroll, TMS, safety or government systems except through a specifically approved low-risk adapter row.

If counsel determines any listed category can be automated in narrow circumstances, that authorization must be separately documented with exact limits and controls. This Schedule does not supply it by implication.

### 5. Customer control and operational responsibility

Customer retains control of operational, employment, safety, financial, legal and contractual decisions. Provider supplies software-assisted evidence, recommendations, drafts or bounded execution only within the authorized row. Provider does not guarantee financial improvement, savings, compliance outcomes or error-free source data. Projections are not verified outcomes.

### 6. Revocation, pause and kill switch

Customer may revoke, pause or lower autonomy at any time. Provider shall stop queued or future executions subject to safe reconciliation of in-flight effects. Provider shall maintain organization-level and recipe-level kill switches, credential revocation, and blocked-in-flight reconciliation procedures. Revocation does not erase evidence of prior actions.

### 7. Evidence, receipts and audit

Provider shall preserve redacted action inputs/outputs, recipe/policy/approval versions, source evidence, actor, timestamps, attempts, receipts, business-effect identifiers, idempotency keys and reconciliation status. Credentials and secrets must not appear in logs, prompts, receipts or customer-visible evidence.

### 8. Unknown or failed external results

An unknown external result must be queried against the authoritative source where supported or marked for manual reconciliation. Blind retries are prohibited. One verified external business effect must have one stable effect ID; internal checks, failed calls and retries are not separate business effects.

### 9. Regulated or professional services

This Schedule is not an agreement for legal, tax, accounting, payroll, insurance, lending, factoring, safety-management or other regulated/professional services. Any such service requires a separate agreement with a qualified provider.

### 10. Signature block — intentionally blank in this proposal

Customer authorized signatory: [____]  
Provider authorized signatory: [____]  
Date/effective time: [____]  
Counsel approval/version reference: [____]

---

# Draft 2 — Usage and Marketplace Order Schedule

## Document control

- **Proposed document ID:** TP-V5-ORDER-001
- **Proposed slug:** `usage-marketplace-order-schedule`
- **Proposed version:** `0.1.0-counsel-draft-2026-12-17`
- **Status:** DRAFT FOR COUNSEL — NOT FOR SIGNATURE
- **Document type:** customer order/usage schedule
- **Execution scope:** commercial SaaS subscription, usage and marketplace order schedule
- **Parties:** Customer legal entity and HaulStrata/provider legal entity, each to be completed
- **Effective date:** BLOCKING INPUT
- **Counsel-review status:** COUNSEL REVIEW REQUIRED
- **Execution approval:** blocked until order pricing, entitlement, metering, tax, refund, cancellation, marketplace and automation-authorization terms are approved

## Purpose

This Schedule records the customer-selected plan, active-unit scope, recipe entitlements, usage allowance, optional add-ons/bundles, fees, billing period, approved spending cap, metering rules, cancellation and dispute process. It does not authorize automation actions; those require TP-V5-AUTO-001 or its approved successor.

## Draft operative provisions for counsel adaptation

### 1. Order table

| Field | Customer-specific blocking input |
|---|---|
| customer legal entity | [____] |
| provider/seller legal entity | [____] |
| selected plan | [____] |
| included active power units | [____] |
| included recipe IDs/versions | [____] |
| optional add-on recipe IDs/versions | [____] |
| bundle IDs/versions | [____] |
| monthly/periodic fees | [____] |
| included successful external action allowance | [____] |
| additional usage price/cap | [____] |
| billing period and invoice date | [____] |
| customer-approved additional spending cap | [____] |
| marketplace seller/publisher rows | [____] |
| tax, refund and payment-cost treatment | [____] |
| effective date, renewal and cancellation dates | [____] |

Exact confidential pricing and packaging values must be populated only from the approved private pricing source at the time of order.

### 2. Active power-unit counting

Count each distinct active power unit once per agreed measurement period using unique asset identifiers and effective dates, regardless of operating model. Trailers or other assets are excluded unless expressly contracted. The order must state grace, true-up, correction and dispute treatment. Missing or ambiguous asset identity cannot be silently filled with zero or estimated usage.

### 3. Successful external action metering

Unless counsel approves different definitive language, one billable successful external action means one independently verified external business effect under one stable effect ID. Do not count internal analytics, internal alerts, dry runs, authorization checks, failed calls, retries, verification reads, duplicate replays or system recovery operations as separate successful external actions. If an external result is unknown, it is not a verified successful external action until reconciled.

### 4. Entitlement is not authorization

A plan, marketplace purchase, entitlement or invoice makes a recipe technically available only where implemented and verified. It does not grant legal authorization, system credentials, data access, external write permission, professional-service authority or approval to bypass customer roles and legal gates. Mandatory safety and critical compliance controls must not be removed merely because a subscription or optional add-on is cancelled or downgraded.

### 5. Usage budget, warnings and pause

Before activation, disclose included allowance, additional-use price, billing period, hard budget cap, warning thresholds, refund/credit treatment and dispute process. Provide soft warnings before the cap and pause nonessential billable actions at the cap. Essential safety alerts remain available. No hidden charges or surprise usage billing.

### 6. Marketplace add-ons, bundles and overlap prevention

Each add-on/bundle row must identify exact recipe/version, publisher/seller, minimum plan, fee, included use, support responsibility and cancellation treatment. No duplicate billing for overlapping add-ons or bundles. Third-party costs must be expressly disclosed before activation.

### 7. Downgrade, cancellation, export and history

A downgrade or cancellation stops new paid actions only after notice and safe draining/reconciliation of existing work. Customer retains agreed access to history and export rights. Cancellation does not erase evidence of prior verified effects or authorize deletion where retention is legally required.

### 8. No guaranteed outcomes

Fees purchase software availability and metered capabilities, not guaranteed savings, revenue recovery, compliance outcomes or business results. Verified outcomes must be separately evidenced.

### 9. Signature block — intentionally blank in this proposal

Customer authorized signatory: [____]  
Provider authorized signatory: [____]  
Billing/start date: [____]  
Counsel approval/version reference: [____]

---

# Draft 3 — Third-Party Publisher Agreement Term Sheet

## Document control

- **Proposed document ID:** TP-V5-PUB-001
- **Proposed slug:** `third-party-publisher-agreement-term-sheet`
- **Proposed version:** `0.1.0-counsel-draft-2026-12-17`
- **Status:** DRAFT TERM SHEET FOR COUNSEL — NONBINDING EXCEPT ANY CONFIDENTIALITY/IP PROVISIONS COUNSEL DESIGNATES — NOT A DISTRIBUTION AGREEMENT
- **Document type:** marketplace publisher term sheet
- **Execution scope:** commercial marketplace review/distribution framework
- **Parties:** Publisher legal entity and HaulStrata/provider legal entity, each to be completed
- **Effective date:** BLOCKING INPUT
- **Counsel-review status:** COUNSEL REVIEW REQUIRED
- **Execution approval:** blocked until security review, data review, provider-capability tests, legal review, accounting/tax review and definitive agreement exist

## Draft term-sheet provisions for counsel adaptation

### 1. Parties, recipe and version

Publisher [legal entity] submits recipe [ID/name/version/source artifact hash] for review. Any approved distribution is limited to the reviewed version and approved dependencies, connectors, data scope and deployment model. Material changes require re-review before distribution.

### 2. Rights and ownership

Publisher represents that it owns or has sufficient rights to the submitted code, content, dependencies, data, trademarks and documentation. Publisher retains pre-existing IP except as licensed. HaulStrata retains platform IP. Definitive agreement must define license scope, feedback, derivatives, publication/distribution rights, takedown and survival.

### 3. Security and data minimization

No arbitrary code execution, unreviewed network destination, hidden dependency, undisclosed subprocessor, access to customer secrets, cross-tenant access, or data sharing beyond customer-authorized scope. Publisher must follow secure-development, vulnerability disclosure, logging minimization, incident notice, credential-handling and data-deletion/portability requirements.

### 4. Review, testing and ongoing monitoring

Before listing, the recipe must pass security review, data-minimization review, provider-capability tests, version review, negative/positive replay tests, quota/rate-limit tests and rollback tests. Ongoing monitoring, re-review, suspension and delisting rights must be defined.

### 5. Support and incident obligations

Publisher must identify support contacts, response times, update obligations, deprecation notice, incident notice, customer communication responsibility and cooperation duties. Security or data incidents require immediate notice and coordinated remediation.

### 6. Revenue and accounting terms — bracketed confidential inputs

Proposed eligible-fee share: publisher [__]% / HaulStrata [__]% of defined eligible collected fees, subject to definitive agreement and accounting/legal review. The definitive agreement must state whether amounts are gross or net, treatment of taxes, refunds, chargebacks, payment costs, discounts, credits, reseller/marketplace fees, timing, reporting, audit rights, currency, invoicing and disputes. Do not represent marketplace gross merchandise value as HaulStrata revenue without principal-agent/accounting review.

### 7. Seller of record, tax and refunds

Identify seller of record, merchant/payment responsibilities, tax collection/remittance, refund liability, invoice/receipt content, customer support responsibility and dispute process. These are blocking inputs, not assumptions.

### 8. Referral and professional services boundary

Service providers separately contract and bill customers. Any preferred discount, referral arrangement, affiliate relationship or compensation must be disclosed. Initial referral fee is a blocking commercial input rather than an implied term. No publisher or service provider may offer lending, insurance brokering, factoring, legal, payroll, tax or other regulated service through the marketplace unless separately licensed/approved and contracted.

### 9. No paid ranking or intelligence influence

Affiliation, payment, referral fees or marketplace status must not influence intelligence scores, recommendations, risk ratings or operational alerts. Sponsored or affiliated placement, if ever permitted, must be clearly labeled and separated from outcome/risk scoring.

### 10. Rollback, suspension and delisting

HaulStrata must be able to suspend or delist a recipe for security, legal, data, quality, customer harm, nonpayment of required refunds, support failure or breach. Customer history/export and safe in-flight reconciliation must be preserved. Publisher must provide rollback and migration assistance as defined.

### 11. Confidentiality, privacy and public statements

Definitive agreement must define confidential information, permitted disclosure, privacy/data-processing obligations, security incidents, publicity, use of names/marks and required approvals. No customer data may be used for training, benchmarking or marketing without appropriate authority.

### 12. Liability, indemnity, insurance and governing law

Counsel must define representations/warranties, IP/security/data indemnities, liability caps/carveouts, insurance requirements, termination, survival, dispute resolution and governing law. No term sheet placeholder should be treated as agreement on those points.

### 13. Nonbinding nature

Except for any provisions counsel expressly designates as binding in a signed definitive agreement, this term sheet is a negotiation draft only and creates no distribution, license, payment, exclusivity, service-level or customer authorization.

---

# Cross-addendum counsel decision matrix required before use

| Decision | Required owner/evidence |
|---|---|
| exact seller/provider legal entities and governing law | counsel + management |
| exact commercial pricing/revenue-share/referral terms | management + accounting + counsel, populated privately |
| customer automation prohibited-write list and any narrow exceptions | counsel + security + product + customer success |
| exact autonomy definitions and evidence payload requirements | product + security + counsel |
| marketplace seller-of-record/tax/refund model | accounting + tax adviser + counsel |
| privacy/DPA/subprocessor/incident obligations | privacy/security counsel |
| approval/signature workflow and effective dating | legal document owner |
| customer-facing plain-language disclosures | counsel + product |
| validation probes for metering, duplicate billing, revoked approval, wrong tenant, unknown external result and cancellation | product-engineer + QA + compliance |

These drafts are not operative until populated, reviewed, versioned, approved and integrated into the authoritative legal workflow.
