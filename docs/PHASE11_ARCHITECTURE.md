# Phase 11 Architecture — Legal Lifecycle and Electronic Signature Platform

Status: architecture and discovery foundation. This document does not represent attorney approval, production readiness, executable contracts, or a commitment to any electronic-signature vendor.

## Objective

Integrate a deterministic legal transaction lifecycle into the existing Truck Provider Lease-Purchase OS so every required document is identified, generated from authoritative transaction data, presented to the correct parties, executed only through approved controls, delivered, retained, and independently auditable.

The design intentionally extends the existing legal document library, transaction-specific generation engine, contractor portal, equipment financing, settlement authorization, compliance, governance, and audit infrastructure. It does not create a disconnected application or a second source of contractual truth.

## Non-negotiable legal position

- No current document is approved for execution merely because it exists in the repository.
- All 41 current inventory documents remain blocked for execution because counsel review, business approval, effective dates and transaction-specific facts are incomplete.
- AI-generated analysis is not licensed legal review.
- Missing application, privacy, electronic-consent and screening-authorization documents are blocking gaps, not silent omissions.
- Production signing, real contractor data, paid provider activation and legally binding use remain prohibited without explicit management authorization.
- Wet-signature, notarization, government-title and state-specific restrictions remain unresolved until counsel and the relevant agencies are verified.

## Existing foundations to reuse

1. `legal_document_templates`, immutable `legal_document_versions`, dependencies and approvals.
2. Transaction inputs, immutable template snapshots and immutable generated contract documents.
3. Contractor/equipment/program relational records and the four approved compensation structures.
4. Existing settlement authorization, escrow/reserve accounting, equipment financing, governance and audit controls.
5. Existing RBAC, RLS, session/MFA controls, document download controls and append-only audit evidence.
6. Contractor portal and management legal workspaces added in Phase 9.
7. Phase 10 contractor performance/scorecard data only as a source of factual workflow events; scores must not silently alter legal rights.

## Phase 11 domain model

The implementation will extend rather than duplicate existing tables. Planned normalized objects:

- `legal_document_manifest_entries`: machine-readable inventory entry per legal document/version.
- `legal_document_applicability_rules`: effective-dated deterministic applicability rules.
- `legal_document_dependency_rules`: document/document, document/event, document/approval dependencies.
- `legal_workflow_definitions` and `legal_workflow_versions`: versioned lifecycle state machine.
- `legal_workflow_instances`: one contractor/contract transaction lifecycle instance.
- `legal_workflow_stage_instances`: stage status, entry/exit evidence, blockers and deadlines.
- `legal_required_document_instances`: per-contractor required/conditional/optional/not-applicable document state.
- `legal_document_exceptions`: missing documents, unapproved versions, unresolved placeholders, inconsistent terms and manual-review blockers.
- `legal_signatories` and `legal_signatory_authority`: individuals/entities/capacity evidence.
- `electronic_consent_records`: versioned consent, withdrawal, method and evidence.
- `signature_requests`, `signature_envelopes`, `envelope_documents`, `envelope_recipients`, `signature_fields`: provider-neutral execution model.
- `signature_events`, `provider_integration_events`, `webhook_processing_records`: append-only execution/provider evidence.
- `executed_legal_documents`, `completion_certificates`, `document_delivery_records`: immutable executed copies, hashes, certificates and delivery evidence.
- `manual_execution_records` and `notarization_records`: wet signature/notarization alternatives without pretending they are electronic execution.
- `contract_amendments` and `legal_deadlines`: version/renewal/termination/deadline controls.
- `legal_holds` and `document_retention_records`: preservation and approved retention enforcement.

All tenant-aware foreign keys include organization id. Execution evidence is immutable; corrections use superseding or reversing records. Contractors can read only their own portal-visible records and cannot mutate authoritative legal workflow state.

## Deterministic rules engine

The rules engine must be pure and versioned:

```text
resolveLegalChecklist(transactionFacts, manifestVersion, rulesVersion) ->
  required[], conditional[], optional[], internalOnly[], notApplicable[], gaps[], blockers[]
```

Inputs are authoritative facts only: contractor type, entity type, driver structure, program code, equipment ownership/financing path, trailer arrangement, jurisdiction, service elections, escrow/reserve configuration and management approvals. Missing facts produce `awaiting_information` or a blocking exception, never a guessed result.

Every not-applicable outcome carries a reason code and rule version. No document is silently skipped.

## Lifecycle state machine

Document instances use explicit statuses such as not-yet-applicable, required, awaiting-information, generated, internal-approval, ready-for-review, sent, viewed, partially-signed, awaiting-countersignature, fully-executed, delivered, active, expired, declined, withdrawn, voided, superseded, disputed and archived.

A document is never fully executed merely because an image or typed name appears. Completion requires all required signer fields, valid consent/intent evidence, correct signatories, provider/manual completion evidence, document hash integrity, countersignature completion where applicable, and delivery/retention records.

Hard server/database gates are required for contract execution, financing activation, equipment delivery, dispatch eligibility, deduction authorization, optional-service activation, reassignment, title transfer and final closeout. Gates must never block nonwaivable payments, refunds or legal rights.

Consequential financial mutations use canonical input validation and database-enforced retry correlation rather than trusting browser-hidden keys. Purchase payments require strict ISO dates, non-negative safe-integer cent allocations within the configured synthetic business maximum, canonical source references, schedule-row serialization, and either an external source reference or a one-time idempotency key. Migration normalization of append-only financial rows must fail closed on unresolved duplicate/control-character source references and preserve immutable before/after row-hash evidence; production use still requires separate dual-control migration approval.

Uploaded legal evidence uses organization-scoped one-time idempotency keys constrained in the database. Exact retries return the original `document_objects` row without a second scan or upload audit; duplicate/conflict retry evidence is append-only. Committed keyed upload rows, tenant/object identity, and identity/idempotency metadata are database-immutable. The action prechecks retries before object storage where possible and uses an integrity-verified uncommitted-object cleanup primitive when a race or transaction failure makes newly stored bytes unreferenced; production object storage still requires orphan/reconciliation controls because object bytes cannot participate in the database transaction.

Shared typed evidence and approval-event primitives provide the controlled evidence vocabulary for ancillary consumer-financial and operational hardening. `evidence_references` requires a tenant-scoped evidence type, SHA-256 evidence and canonical input hash, explicit purpose, active-member submitter, source/idempotency lineage, date consistency and regulated-type metadata. Document-backed evidence must reference a same-tenant `document_objects` row whose SHA-256 exactly matches, whose scan state is clean/not-required and whose contractor/contract lineage is consistent. Documentless artifact or external-event evidence requires an external source reference; contractor affirmative-act evidence may be source-less only when the act itself is the typed evidence, is created in authenticated contractor context, and carries one-time idempotency lineage, with exact terms/disclosure hashes supplied by the adopting domain workflow. Management may register document-backed or externally referenced custodial artifacts, but cannot create a source-less contractor affirmative act. Rows are append-only and exact retries return the original outcome while changed-key reuse becomes audited conflict evidence; actor-aware row-level security confines contractor evidence to the same contractor rather than relying on additive permissive policies. Management submitter attribution is likewise bound to authenticated database user context, while contractor-authored evidence must come from the bound active contractor portal user for the same contractor.

`approval_events` records append-only prepared/submitted, reviewed, approved/rejected, verified/posted and correction/reversal lifecycle evidence using active organization members bound at the database layer to the authenticated management user context rather than form-selected identities. Review/decision/posting transitions require exact predecessor-event lineage for the required lifecycle stage; high-impact approvals require typed evidence; review and approval actors must differ from the exact preparer/reviewer in that lineage; correction/reversal events require exact prior-event lineage to an approved, verified or posted event. Evidence references are constrained to scope-appropriate evidence types for legal, pricing, tax-allocation, payment, custody and financial approvals, but subject-specific relevance and domain lineage are not yet proven by this primitive; adopting workflows must add validators that bind the evidence row to the exact subject and disclosure/transaction lineage before production reliance. Database uniqueness permits only one root preparation/submission per subject and scope and at most one consuming child for each prior event, so approval chains cannot branch under concurrency. Correction or reversal therefore consumes the latest approved/verified/posted lineage event and terminates that chain for the immutable subject; a materially corrected replacement must be a new versioned subject rather than a sibling branch. These primitives do not by themselves close domain workflows: each financial/legal domain must bind them to concrete subject rows, state transitions, disclosure proof, external reconciliation and database lineage invariants.

## Electronic signature architecture

The application will use a provider-neutral adapter boundary:

```ts
interface ElectronicSignatureProvider {
  createEnvelope(request: CreateEnvelopeRequest): Promise<ProviderEnvelopeResult>;
  addDocuments(envelopeId: string, documents: EnvelopeDocumentInput[]): Promise<void>;
  configureRecipients(envelopeId: string, recipients: EnvelopeRecipientInput[]): Promise<void>;
  configureFields(envelopeId: string, fields: SignatureFieldInput[]): Promise<void>;
  createEmbeddedSession(envelopeId: string, recipientId: string): Promise<EmbeddedSessionResult>;
  sendRemoteInvitations(envelopeId: string): Promise<void>;
  getEnvelopeStatus(envelopeId: string): Promise<ProviderEnvelopeStatus>;
  sendReminder(envelopeId: string, recipientId?: string): Promise<void>;
  cancelEnvelope(envelopeId: string, reason: string): Promise<void>;
  retrieveCompletedDocuments(envelopeId: string): Promise<CompletedDocumentArtifact[]>;
  retrieveCompletionCertificate(envelopeId: string): Promise<CompletionCertificateArtifact>;
  validateWebhook(headers: Headers, body: Buffer): Promise<ValidatedWebhookEvent>;
}
```

A reputable existing provider is preferred over proprietary signature cryptography. DocuSign is the initial candidate, not a mandatory vendor. Dropbox Sign, Adobe Acrobat Sign, PandaDoc, SignNow and suitable enterprise alternatives must be compared using verified current capabilities/pricing before recommendation.

No mock test is evidence of real provider integration. If credentials are unavailable, the adapter exists but the provider integration remains explicitly credential-blocked.

## Consent, intent and identity

Electronic execution requires separate consent and affirmative document/package-specific intent. Account creation, portal login, an unrelated click, a stored signature image, management action or AI output can never constitute a contractor signature.

Identity assurance levels are configurable: authenticated account plus secure invitation at standard assurance; OTP/MFA/representative verification at enhanced assurance; government/certificate/notary-level verification only where legally required or approved. Sensitive identity evidence is minimized.

Identity tenancy model: user identity is global by email, while pending invitations are organization-scoped. Invitation issuance may revoke only a prior unresolved invitation in the same organization and must not mutate another tenant's invitation or global profile fields. Acceptance atomically activates only an account still in `invited` status; active, suspended, or disabled accounts require controlled organization linking, role assignment, or account recovery rather than another password-setting invitation. Because user status is global, status changes must not silently revoke another tenant's pending invitation; unused invitations remain subject to expiration and explicit same-organization revocation. Exact issuance retries return the original outcome while the credential is unresolved and unexpired; terminal retries return explicit expired/used/revoked outcomes, and deliberate reissuance requires a new one-time key.

## Transaction-specific generation and field validation

Generated documents must reuse the existing authoritative transaction input/template snapshot/generated-document engine. Cross-document validation compares legal entity names, contractor/entity names, VIN/unit identifiers, pricing, financing terms, compensation percentages, trailer charges, escrow/reserve obligations, service elections and effective dates.

Unresolved placeholders, inconsistent amounts, conflicting provisions, missing required fields or unapproved template versions invalidate signing readiness. Material changes require regeneration and renewed review.

Generation claims the transaction input atomically before rendering; once locked, the complete input row is immutable. Concurrent or repeated generation returns the original package assembly bound to that input rather than creating a second assembly or document set, and only after validating the transaction-input hash, generated-document count, every manifest HTML/DOCX/PDF document hash, and stored ZIP hash. Immutable legal versions cannot regress their immutable flag or mutate HTML/DOCX/PDF content or hashes; legal approval decisions and package assemblies are append-only evidence rather than editable history. Legacy transaction-input backfills must be preflighted and preserve aggregate before/after migration evidence; production use still requires separate dual-control approval. Generation errors are reported through fixed operator-safe categories rather than raw exception text in URLs.

## User experience

Management receives a Legal Command Center with portfolio KPIs, deadline/exception queues, contractor-by-document matrix, drill-down workflow timelines and exportable readiness reports.

Contractors receive a mobile-first My Agreements workspace with stage progress, plain-language purpose explanations, complete document preview/download, signature status, next action, correction/clarification requests and legitimate progress preservation. The interface must never pressure a driver to sign while operating a vehicle.

## Audits, reporting and evidence

Continuous completeness audits detect missing mandatory documents, unapproved versions, missing signatures/initials/acknowledgments, wrong signatories, missing delivery evidence, inconsistent financial terms, unauthorized deductions, missing insurance/equipment evidence, expired agreements, missing notices, missing title-transfer records, missing final settlement/escrow/refund evidence and unassigned legal-library documents.

Exports include CSV/XLSX/PDF inventory, applicability matrix, dependency matrix, readiness reports, workflow evidence and completion certificates. Exports are permission-gated and access-logged.

## Data quality and synthetic demonstration

Synthetic demonstrations will cover successful lease-purchase completion, walk-away return, optional services, equipment financing, disputes/corrections, multi-party countersignature, wet-signature fallback, notarization-pending documents and termination closeout. Synthetic signatures are visibly nonbinding test artifacts and are never represented as genuine human execution.

## Production readiness gates

Production readiness requires, at minimum:

1. licensed counsel review and documented approval of final templates/workflow;
2. management approval of transaction structure, provider, costs and operational procedures;
3. real provider sandbox validation using authorized credentials;
4. security/privacy review, webhook validation, backup/restore and retention design;
5. complete regression and adversarial tests;
6. management authorization to activate production signing.

Until then the system remains a synthetic, blocked, non-executable workflow platform.
