# Contractor Data Privacy and Retention Specification

Status: ATLAS specification/docs draft
Date: 2026-12-16
Jurisdiction context: Illinois-centered operations (carrier HQ context); multi-state variance flagged for counsel.
Boundary: **this specification authorizes nothing.** It is a planning document for how contractor personal data must be governed if the platform ever operates on real data. It does not authorize production use, real contractor enrollment, or collection of any real personal data. It is not legal advice; every item flagged **[COUNSEL]** requires licensed-attorney disposition before reliance.

## 1. Purpose and doctrine

This specification inventories contractor personal data in the implemented schema, assigns retention windows per data class, defines deletion/correction workflows compatible with the platform's append-only financial-fact doctrine, states contractor access rights, frames breach-notification obligations, and resolves the interaction with audit-chain immutability.

Foundational doctrines carried from the existing system:

1. **Reversal-not-delete for financial facts.** Settlement statements, journal entries, reserve/escrow transactions, purchase payments, and posting batches are financial facts. They are never deleted or mutated; corrections reverse and re-post. Privacy operations must respect this — financial fact rows are corrected, annotated, or access-restricted, never erased.
2. **Append-only evidence.** Audit events and signature-webhook intake/processing evidence are append-only until approved retention expiry (pattern established in `0122_signature_webhook_quarantine_retention.sql`).
3. **Synthetic boundary.** Every operational table carries `synthetic boolean not null default true`; no real personal data may exist anywhere until launch gates are independently verified (see `docs/phase19-extreme-qa-plan.md` section 7).
4. **Retention-aware by design.** The documents table already carries `retention_class` (`0001_foundation.sql`); governance controls already include `record_retention` and `litigation_hold` control types (`0050`). This specification turns those hooks into a complete data-class model.

## 2. PII inventory by table/domain

Direct identifiers are marked **[D]**; indirect/quasi-identifiers **[Q]**; sensitive financial/personal content **[S]**. This inventory is schema-grounded at integration tip verification time; any migration adding personal-data columns must update this table in the same commit — treat that as a machine-checkable governance requirement **[COUNSEL: whether contractual privacy representations obligate inventory maintenance]**.

### 2.1 Identity and contact domain

| Table | Columns | Class | Notes |
|---|---|---|---|
| `contractors` | `legal_name` [D], `doing_business_as` [D], `email` [D], `phone` [D] | identity/contact | sole-proprietor contractors: legal_name is personal name |
| `users` (contractor-linked via `contractor_users`) | `email` [D], `full_name` [D] | identity/contact | shared table with management users |
| `contractor_applications` | `business_entity_type`, `dot_number` [Q], `mc_number` [Q], `years_experience`, `safety_rating`, `financial_disclosure` jsonb [S] | application/screening | financial_disclosure may contain banking, credit, asset detail — highest-sensitivity operational content |
| `auth_login_attempts` | `email` [D], `ip_address` [Q] | security telemetry | throttling metadata; existing doctrine: management may inspect non-secret metadata only |
| `auth_sessions` / MFA tables | user linkage, session metadata, `mfa_secret_package` ciphertext | security credential | ciphertext is absolutely banned from readback (Gate-C doctrine); never subject to access or export |

### 2.2 Compliance and qualification domain

| Table | Columns | Class | Notes |
|---|---|---|---|
| `contractor_compliance_records` | `record_type` (insurance/registration/operating_authority/financial_disclosure/tax_form/safety_qualification), `identifier` [Q/D — license, policy, tax identifiers], `coverage_amount_cents`, evidence linkage | compliance | tax_form type implies SSN/EIN presence in evidence documents **[S]** |
| `contractor_onboarding_tasks` | task payloads | operational | may reference personal facts in notes |
| `contractor_lifecycle_events` | event payloads | operational | termination/suspension facts are reputationally sensitive [Q] |
| document objects (evidence documents) | uploaded evidence files: licenses, insurance certificates, tax forms, medical/safety qualification documents | document content | **[S]** — tax forms carry SSN/EIN; safety qualification may carry medical-adjacent information **[COUNSEL: confirm whether DOT medical certificate data triggers heightened handling]** |

### 2.3 Financial and settlement domain

| Table | Columns | Class | Notes |
|---|---|---|---|
| settlement statements/lines | contractor linkage, compensation, deductions | financial fact | personal insofar as income data is personal financial information **[S]** |
| reserve/escrow transactions | contractor-owned balances | financial fact | contractor property interest — never deletable |
| purchase schedules/payments/credits | contractor linkage, payment history | financial fact | credit-adjacent repayment history **[S]** |
| `contractor_disputes` | dispute narratives | sensitive narrative | free-text may contain health, family, financial-hardship disclosures **[S]** — treat as highest-risk free-text domain |

### 2.4 Legal-workflow and consent domain

| Table | Columns | Class | Notes |
|---|---|---|---|
| signature envelopes/recipients | `recipient_email` [D], signer identity, IP/device metadata captured by provider | execution evidence | consent/evidence chain — retention tied to legal enforceability |
| legal workflow consent records | `consent_type` including `privacy_information_collection`, `screening_authorization` | consent evidence | these rows are themselves the legal basis evidence for processing — never deletable while processing relies on them **[COUNSEL]** |
| signature webhook intake/processing | raw provider payloads | evidence | append-only until approved quarantine retention expiry (0122 pattern); payloads may embed signer PII |

### 2.5 Operations and telematics domain

| Table | Columns | Class | Notes |
|---|---|---|---|
| freight/settlement source records | contractor-linked trip detail | operational | location-adjacent movement history [Q] |
| ELD/GPS integration projections (when live) | vehicle position, duty status | telematics | continuous location of a person-operated vehicle is functionally personal location data **[COUNSEL: Illinois and multi-state treatment of employee/contractor location tracking; disclosure and consent requirements]** |
| `performance_drivers` / KPI projections | performance scoring | evaluative | profiling-adjacent — inputs to adverse decisions must be reviewable **[COUNSEL]** |

### 2.6 Biometric data — explicit non-collection statement

**The system collects no biometric data.** No fingerprints, voiceprints, facial geometry, retina scans, or biometric identifiers exist in the schema, and none may be added without a full counsel-reviewed privacy impact assessment. This is a deliberate BIPA-adjacent design posture: the Illinois Biometric Information Privacy Act imposes severe statutory damages per violation, and the correct engineering response is total non-collection. **[COUNSEL: confirm that document photographs of licenses/ID cards uploaded as compliance evidence do not themselves constitute biometric identifiers or biometric information under BIPA — facial images as such are generally excluded, but counsel must confirm; confirm whether any future identity-verification vendor's processes would bring biometric processing into scope]**

## 3. Retention windows per data class

Windows are design targets, not legal conclusions. Every window is flagged **[COUNSEL]** for confirmation against Illinois law, FMCSA/DOT recordkeeping requirements, IRS requirements, UCC/lending regulations, and the statute-of-limitations landscape of each operating state. Windows run from the triggering event noted.

| Data class | Retention window | Trigger | Basis rationale | Deletion mechanism |
|---|---|---|---|---|
| Financial fact records (settlements, journals, reserves, purchase payments) | **7 years minimum** | final settlement/termination closeout | tax/statute-of-limitations/contract-enforcement horizon **[COUNSEL]** | none during window — reversal-not-delete; after window: cryptographic erasure or row destruction with audit-chain annotation (section 5) |
| Tax-form evidence documents (W-9 class) | **7 years** | tax year of last payment | IRS information-return requirements **[COUNSEL]** | document-object destruction after window with retention certificate |
| Audit chain rows | **7 years minimum after last chain activity for the organization** | organizational closeout | audit chain is the integrity proof for all financial facts — must outlive them **[COUNSEL]** | none — see section 5; chain rows contain no content payloads beyond hashes and metadata references |
| Signature/envelope execution evidence | **duration of contract + statute-of-limitations tail (target 7 years post-termination)** | contract termination | enforceability evidence **[COUNSEL]** | destruction with certificate after window |
| Signature webhook quarantine evidence | per `retention_expires_at` approval (existing 0122 mechanism) | quarantine decision | already implemented pattern | existing append-only-until-expiry then purge mechanism |
| Application/screening data — rejected/withdrawn applicants | **1 year** (design target) | decision/withdrawal date | adverse-action recordkeeping norms; defense window **[COUNSEL: Illinois Human Rights Act / federal adverse-action (FCRA if consumer reports ever used) requirements]** | full row destruction after window (no financial facts exist for non-contractors) |
| Application/screening data — accepted contractors | life of relationship + 7 years | termination closeout | merges into contractor record retention | as per financial facts |
| Session/auth telemetry (`auth_login_attempts`, session metadata) | **13 months** (design target) | event date | security-investigation horizon without indefinite surveillance | rolling purge job — telemetry is not financial fact **[COUNSEL: confirm no preservation obligation trigger]** |
| Dispute records and narratives | life of relationship + 7 years | dispute resolution | litigation defense; fairness review evidence | reversal-not-delete; post-window destruction with certificate |
| Telematics/location projections (when live) | **rolling 90 days raw; derived aggregates 7 years** (design target) | event date | minimization principle — raw location is the highest-volume privacy exposure **[COUNSEL]** | rolling purge of raw projections |
| Contractor portal access logs | 13 months | event date | security telemetry | rolling purge |
| Litigation-hold materials | duration of hold + counsel-directed tail | hold release | legal obligation | hold release requires counsel sign-off; destruction certificate mandatory |

### 3.1 Retention governance requirements

1. Every row class above must carry or derive a machine-readable retention class; the existing `retention_class` hook on documents must extend to the domains in this table **[implementation-lane action when authorized]**.
2. Deletion jobs must themselves be audit-logged: what was destroyed, under which window, by which job identity, with a destruction certificate hash anchored in the audit chain.
3. No retention purge may run against data under litigation hold; hold state must be checked per-organization per-matter before any purge batch.
4. Backup retention interacts: purged data persists in backups until backup rotation expires. The backup architecture (`docs/phase13-production-infrastructure-spec.md`) must document per-tier rotation so that purge completion is provable end-to-end **[COUNSEL: whether backup-lag retention is acceptable under applicable deletion obligations]**.

## 4. Contractor access rights

Minimum rights the platform must operationally support for a contractor over their own data (subject to identity verification through the contractor portal):

1. **Access:** read their own settlements, lines, deduction bases, reserve/escrow balances and transactions, purchase schedules/payments/credits, executed documents, dispute records, and compliance record statuses. Most of this is already the contractor-portal design center; this specification makes it a rights obligation, not a feature.
2. **Copy/export:** receive a complete portable copy of their personal data in a structured readable format on request, within a defined SLA (design target 30 days) **[COUNSEL: whether Illinois law or contract creates format/timing obligations; FMCSA truth-in-leasing regulations 49 CFR 376.12 touch settlement-document access and must be mapped]**.
3. **Correction:** submit correction requests. Correction of financial facts executes through reversal/correction workflow, preserving the original; correction of identity/contact data executes as governed updates with audit events. The contractor must never be told a correction "erased" a financial fact — the honest description is reversal-and-reissue.
4. **Dispute/complaint:** the dispute runbook (`docs/runbooks/dispute-handling.md`) is the operational path; privacy rights include non-retaliation for exercising them.
5. **Deletion:** right to request deletion of data not required for legal/financial retention, with honest explanation of what cannot be deleted and why (financial facts, audit chain, consent evidence). Partial deletion with documented residuals is the correct outcome model **[COUNSEL: Illinois does not currently have a general consumer-data deletion right applicable here, but multi-state expansion and contractual representations may create one — counsel must map before any deletion-right representation is made in contractor-facing documents]**.
6. **Consent withdrawal:** electronic-consent withdrawal is already a legal-workflow consent type; withdrawal operational consequences (paper fallback, service impact) must be documented in contractor-facing language **[COUNSEL: ESIGN Act consent-withdrawal requirements]**.

## 5. Interaction with audit-chain immutability

The audit chain is append-only and hash-linked; deleting or rewriting rows breaks the chain and is detected by verification (`scripts/verify-audit-chain.ts`). Privacy operations must therefore obey:

1. **Audit rows are never deleted or mutated for privacy reasons.** Audit rows are designed to carry metadata and hashes, not content payloads; this is a deliberate minimization architecture. Any implementation that places personal content into audit payload fields defeats this design and is a defect **[implementation-lane verification action: confirm no current audit-write path embeds raw PII beyond identifiers]**.
2. **Subject-data deletion happens in subject tables**, not the chain. The chain retains the fact that a deletion event occurred (entity type, id reference, timestamp, actor) — which is itself minimal metadata, not content.
3. **Re-identification risk assessment:** chain rows reference entity UUIDs. After subject-table deletion, orphaned UUIDs are non-identifiable random references — acceptable. Chain metadata must never carry names/emails in payload fields **[verification action: grep audit-write paths for name/email interpolation]**.
4. **Right-of-access responses** may include audit events about the contractor where those events are themselves personal data (e.g., portal activity), subject to redaction of other parties' data.
5. **Retention expiry of the chain itself** occurs only at organizational closeout after the longest dependent financial-fact window; chain destruction is total (genesis-to-tip) rather than selective, preserving internal consistency, and requires a destruction certificate anchored externally per the external-anchoring control in `docs/phase19-extreme-qa-plan.md` section 5.1.

## 6. Breach-notification obligations framework

Framework, not legal conclusion — every element **[COUNSEL]**:

1. **Trigger definition:** unauthorized acquisition of computerized data that compromises security/confidentiality/integrity of personal information. Illinois PIPA (815 ILCS 530) covers first name/initial + last name combined with SSN, driver's license/state ID, financial account with access code, medical/health-insurance information, or unique biometric data, plus online-account credentials. The platform's highest-risk assets under this definition: tax-form evidence (SSN/EIN), financial-disclosure application content, identity/contact combinations.
2. **Notification timeline:** Illinois PIPA requires notification in the most expedient time possible without unreasonable delay; design target: internal escalation within 24 hours of confirmed breach, counsel engagement immediately, notification decision within 72 hours of confirmation. **[COUNSEL: exact statutory obligations, multi-state matrix if contractors reside outside Illinois, AG-notification thresholds (Illinois requires AG notice for breaches affecting 500+ Illinois residents)]**
3. **Roles:** security operations owner detects/triages per `docs/runbooks/incident-response.md`; executive sponsor owns the notify/no-notify decision with counsel; contractor communications owner drafts notification content; no individual operator may unilaterally notify or suppress.
4. **Evidence preservation:** breach investigation must preserve audit-chain state, access logs (before telemetry purge windows matter — this is why telemetry retention is 13 months, not 30 days), and integration-event evidence.
5. **Contractor-facing commitments:** any breach-notification representation in contractor agreements must match actual statutory obligations and operational capability **[COUNSEL — representation accuracy is a UDAP exposure if overstated]**.
6. **Vendor/intergration dimension:** e-signature providers, TMS/ELD/fuel integrations, and hosting infrastructure may themselves be breach sources or notification obligations holders; vendor contracts must allocate breach-notification duties (interaction with `docs/integration-vendor-evaluation-template.md` contract-terms criteria).

## 7. Data minimization and collection governance

1. No personal-data field may be added to the schema without a purpose statement in the migration comment and an update to section 2 of this specification in the same commit **[machine-checkable governance requirement — implementation lane]**.
2. Free-text fields (dispute narratives, decision notes) are the highest inadvertent-PII risk; UI guidance must discourage entry of unnecessary personal detail, and scrub scans (`docs/scrub-inventory-scanner-spec.md`) extend to database exports in any evidence pipeline.
3. Synthetic-data doctrine continues: real personal data in any synthetic environment is itself a reportable control failure per incident-response doctrine.

## 8. Counsel-review flag index

Every **[COUNSEL]** item in one place, for consolidation into the RR-026-matrix workflow:

| # | Item | Section |
|---|---|---|
| PRIV-1 | Whether contractual privacy representations obligate inventory maintenance and update cadence | 2 |
| PRIV-2 | Whether DOT medical certificate data in compliance evidence triggers heightened handling | 2.2 |
| PRIV-3 | Illinois/multi-state treatment of contractor location tracking; disclosure/consent requirements for telematics | 2.5 |
| PRIV-4 | BIPA posture: license-photo exclusion confirmation; identity-verification vendor biometric scope | 2.6 |
| PRIV-5 | Retention-window confirmation per data class against Illinois, FMCSA/DOT, IRS, UCC/lending, and statute-of-limitations landscape | 3 |
| PRIV-6 | Applicant-data retention under Illinois Human Rights Act / FCRA adverse-action requirements | 3 |
| PRIV-7 | Backup-lag retention acceptability under deletion obligations | 3.1 |
| PRIV-8 | Contractor access/copy rights format and timing obligations; 49 CFR 376.12 truth-in-leasing mapping | 4 |
| PRIV-9 | Deletion-right representations in contractor-facing documents | 4 |
| PRIV-10 | ESIGN consent-withdrawal operational requirements | 4 |
| PRIV-11 | Consent records as processing legal-basis evidence — retention interlock | 2.4 |
| PRIV-12 | Breach-notification statutory matrix, AG thresholds, timing; contract-representation accuracy | 6 |

## 9. Non-authorization restatement

This specification defines privacy governance requirements for a system that remains synthetic. Nothing here authorizes collection of real personal data, operation of deletion/purge jobs against real data, or any representation to contractors. Even complete implementation of this specification produces only inputs to the governance gates in `docs/phase19-extreme-qa-plan.md` section 7 — never a substitute for counsel disposition or management go/no-go.
