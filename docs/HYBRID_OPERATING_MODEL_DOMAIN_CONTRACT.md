# Hybrid Operating Model Domain Dimension Contract

**Status:** G1 design contract, v0.3 — architecture review draft hardened for compliance residuals HDC-R1 through HDC-R4 plus follow-on artifact/tri-state fact alignment.
**Date:** 2026-12-17 UTC
**Lane:** software-factory / domain architecture
**Binding posture:** design-only. This document authorizes no schema migration, production activation, contract execution, payroll or settlement posting, money movement, worker classification, employment decision, or live external adapter write.

## 0. Purpose and source posture

HaulStrata V5 requires one canonical domain model that can represent a mixed carrier population without collapsing legally and financially distinct facts into a single “contractor type.” This contract defines the canonical dimensions, logical entities, invariants, source-authority rules, and engine-facing interfaces for:

- lease-purchase (LP) arrangements;
- managed owner-operator arrangements;
- company-fleet arrangements;
- W-2 worker engagements;
- observed-1099 worker engagements, including high-risk company-truck observed-1099 arrangements.

The V5/V4 source documents are confidential host-local planning material and are not reproduced here. This document uses only the architecture-level consequences needed for implementation. Fixture values remain host-local and are referenced by fixture identifiers only. The v0.2 revision incorporated independent Compliance canon-review hardening around party relationship/control evidence, exact review-artifact hash binding, legal-readiness separation, and activation-gate vocabulary. This v0.3 revision further separates generic immutable artifact references from review-specific artifacts and makes related-party facts explicitly tri-state so evidenced absence is distinct from unknown.

Current repository constraints incorporated by reference:

- `docs/ARCHITECTURE.md` — existing modular monolith, tenant/RLS, audit, ledger, settlement, escrow, integration boundaries;
- `docs/SETTLEMENT_ESCROW.md` — restricted LP settlement/escrow accounting controls;
- `docs/LIFECYCLE_MODULES.md` — contractor, equipment, ownership, and portal lifecycle boundaries;
- `docs/future-strata-core-readiness-register.md` — separation doctrine and no-premature-abstraction rule;
- `lane-evidence/compliance/contract-generation-remediation-spec-2026-12-16.md` — C-1/C-2/C-2A/H-0 contract-generation canon;
- `lane-evidence/avatar/portal-surface-verification-and-g1-inventory.md` — portal coupling inventory.

## 1. Canonical interpretation

### 1.1 Operating model is not worker classification

The three operating-model families are:

1. `lease_purchase` — the preserved internal LP program family;
2. `managed_owner_operator` — owner-operator businesses managed under documented carrier/equipment arrangements;
3. `company_fleet` — carrier-controlled fleet work using employee payroll or another observed engagement arrangement. This is the machine value for the V5 “carrier fleet” concept; the user-facing label may remain “company fleet.”

`w2`, `observed_1099`, and `unknown` are **observed worker-relationship evidence states**, not operating models and not legal classification conclusions. They cut across the operating models. For example:

- an LP contractor business may use its own employee driver;
- a managed owner-operator may personally drive or engage additional drivers;
- a company-fleet worker may be observed as W-2;
- a company-truck worker may be observed as 1099, which is analytically visible but high-risk and blocked for new activation pending qualified review.

### 1.2 Dimensions are independent

The following dimensions must be stored and resolved independently. No dimension may be inferred solely from another:

| Dimension | Canonical meaning |
|---|---|
| Operating model | LP, managed owner-operator, or company-fleet business arrangement family |
| Worker relationship evidence | observed W-2, observed 1099, unknown, or not applicable at the worker-engagement level |
| Classification review | separate qualified-review status, scope, artifact, and expiry |
| Compensation method | percent of defined gross, CPM, hourly, salary, fixed load, hybrid, unknown, or not applicable |
| Compensation/pay channel | contractor settlement, payroll, other external channel, mixed/unresolved, or not applicable |
| Asset ownership/control | title owner, possession/control party, lessee, lienholder, lessor, and effective assignment |
| Party relationship/control | direct/indirect ownership chain, common control, management/operations influence, family/proxy/nominee, support/guarantee/dependence, and decision-independence evidence |
| Operating authority | carrier authority, contractor authority, third-party authority, unknown, or not applicable |
| Payer/employing or contracting entity | legal entity actually paying or engaging the worker/business |
| Jurisdiction | work jurisdiction and governing-law jurisdiction as separate facts |
| Time | effective/valid time, source event time, ingestion/observation time, correction lineage |

A tax form is evidence of what was observed or reported. It is never proof of legal classification. Compensation percentage is a pay-method fact, not a worker-status fact. Asset ownership is an equipment fact, not a worker-status fact. Party relationship/independence evidence is likewise a distinct evidence dimension: absence of evidence means `unknown`, never independent.

## 2. Non-negotiable canon

1. **Preserve LP exactly.** Existing legacy LP percentage-program configurations, signed terms, settlement/escrow/title controls, and historical fixture behavior are not rewritten by this contract.
2. **No global 1099 default.** Existing LP rows must not be blanket-backfilled as observed-1099 or classified contractor arrangements without row-level evidence.
3. **W-2 percentage pay is wages.** It must never be calculated, posted, labeled, or deducted through contractor settlement machinery.
4. **Observed 1099 is not authorization.** Company-truck observed-1099 arrangements may be imported/analyzed with explicit warning, but new activation is blocked pending qualified review.
5. **No automated classification or employment decision.** Classification review is a separate evidence artifact with scope, reviewer authority, date, and expiry.
6. **Managed owner-operator commercial terms remain configurable proposals** until separately approved. Design must not hard-code unapproved term rates as approved canon.
7. **No finance-engine fork.** Existing finance/settlement/escrow internals remain the authoritative restricted LP implementation. Hybrid analytics and payroll/labor-cost reconciliation use interfaces around them, never parallel ledger/posting engines.
8. **Historical reporting remains stable.** Effective-dated corrections create lineage; they do not rewrite signed or posted history.
9. **Missing data is unknown, not zero.** Financial completeness must fail closed when material compensation, payroll, settlement, fuel, or cost coverage is absent.
10. **Cross-tenant identity is never shared.** Identical external IDs in different tenants remain separate canonical records.

## 3. Canonical logical entities

These are logical contracts, not a mandate to rewrite existing tables. Physical implementation may adapt existing `contractors`, `performance_drivers`, `equipment_units`, `legal_entities`, and integration mapping tables where doing so preserves tenant-aware foreign keys and audit/RLS controls.

Shared reference shapes used below:

```ts
interface SourceObjectRef {
  sourceSystem: string;
  sourceObjectType: string;
  sourceObjectId: string;
  sourceRevision: string;
  payloadHash: string | null;
  sourceEventAt: string | null;
  ingestedAt: string;
}

interface VersionedTermsRef {
  termsArtifactId: string;
  termsVersion: string;
  termsHash: string;
  approvalStatus: string;
}

type ArtifactKind =
  | 'review_artifact'
  | 'signed_election'
  | 'template_artifact'
  | 'generated_document'
  | 'financing_election'
  | 'related_party_matrix'
  | 'approval_artifact'
  | 'gate_evidence'
  | 'other_artifact';

interface ImmutableArtifactRef {
  artifactId: string;
  artifactVersion: string;
  artifactHash: string;
  hashAlgorithm: 'sha256';
  canonicalSerialization: string;
  artifactKind: ArtifactKind;
  supersedesArtifactId: string | null;
  supersededByArtifactId: string | null;
  sourceRefs: SourceObjectRef[];
}

type ReviewAuthorityClass =
  | 'counsel'
  | 'cpa_payroll'
  | 'qualified_internal_review'
  | 'other_review_authority'
  | 'unknown';

interface ReviewArtifactRef extends ImmutableArtifactRef {
  artifactKind: 'review_artifact' | 'approval_artifact';
  reviewerPartyId: string | null;
  reviewerAuthorityClass: ReviewAuthorityClass;
  factualScope: string | null;
  arrangementScope: string | null;
  jurisdictionScope: string | null;
  reviewedAt: string | null;
  validFrom: string | null;
  validThrough: string | null;
}

interface JurisdictionRef {
  workJurisdiction: string | null;
  governingLawJurisdiction: string | null;
  evidenceRefs: SourceObjectRef[];
}
```

`ImmutableArtifactRef` is the generic exact identity/version/hash reference for elections, templates, generated artifacts, related-party matrices, financing elections, approvals, and gate evidence. `ReviewArtifactRef` extends it only when reviewer identity/authority and review scope are semantically required. This separation prevents a signed election or generated document from being represented as if it were a classification/legal review. `artifactHash` is the SHA-256 of the named canonical serialization; any content or serialization change requires a new version/hash and visible supersession lineage.

### 3.1 Canonical object identity and precision

Internal canonical IDs are tenant-scoped opaque IDs. External provider IDs remain source metadata, never primary identity. At minimum the data fabric must distinguish tenant, legal entity, party, worker engagement, operating arrangement, asset arrangement, equipment unit, load, trip, settlement/payroll record, payment/collection, source batch, source row, and correction lineage. A source-key map is required for every externally sourced object: `(organization_id, source_system, source_object_type, external_object_id, source_revision)`. Replay of the same key updates/reconciles the same canonical object; it never creates duplicate economic effects.

Money uses integer minor units plus explicit currency. Rates, mileage, hours, and quantities carry explicit units and precision. Monetary calculation interfaces use integer cents or exact rational arithmetic with documented rounding at defined boundaries; binary floating-point money is non-canonical.

### 3.2 Party

A `Party` is any person, business, legal entity, or external organization participating in a dimensioned arrangement.

```ts
type PartyType =
  | 'carrier_legal_entity'
  | 'equipment_owner_legal_entity'
  | 'contractor_business'
  | 'worker_person'
  | 'external_provider'
  | 'unknown_or_unresolved';

interface PartyRef {
  partyId: string;
  organizationId: string;
  partyType: PartyType;
  displayName: string;
  sourceIdentity?: SourceObjectRef;
}
```

Existing rows may be adapted as follows: `legal_entities` for carrier/equipment-owner entities, `contractors` for contractor businesses, `performance_drivers` for human drivers where appropriate, and integration source rows for external parties. Adaptation must not treat a contractor business and a human driver as interchangeable.

### 3.3 Operating arrangement

An `OperatingArrangement` is the effective-dated business arrangement between the carrier and the subject party that performs or supplies transportation capacity. It is the primary carrier-facing hybrid-model object.

```ts
type OperatingModel =
  | 'lease_purchase'
  | 'managed_owner_operator'
  | 'company_fleet';

type ArrangementStatus =
  | 'draft'
  | 'synthetic_active'
  | 'observed_external'
  | 'suspended'
  | 'terminated'
  | 'blocked_pending_review';

type CompensationChannel =
  | 'contractor_settlement'
  | 'payroll'
  | 'external_or_other'
  | 'mixed_unresolved'
  | 'not_applicable'
  | 'unknown';

interface OperatingArrangement {
  arrangementId: string;
  organizationId: string;
  carrierLegalEntityId: string;
  subjectPartyId: string;
  operatingModel: OperatingModel;
  status: ArrangementStatus;
  compensationChannel: CompensationChannel;
  operatingAuthorityPartyId: string | null;
  payerLegalEntityId: string | null;
  effectiveFrom: string;
  effectiveTo: string | null;
  sourceRefs: SourceObjectRef[];
  reviewArtifacts: ReviewArtifactRef[];
}
```

Rules:

- LP arrangements require a contractor-business subject and a versioned LP program enrollment.
- Managed owner-operator arrangements require documented equipment/carrier arrangement evidence before activation.
- Company-fleet arrangements may cover W-2 payroll workers and observed external engagements, but company-truck observed-1099 remains blocked for new activation.
- `compensationChannel='payroll'` is forbidden for contractor settlement postings; `compensationChannel='contractor_settlement'` is forbidden for W-2 wage payment.

### 3.4 Worker engagement

A `WorkerEngagement` is the effective-dated relationship between a human worker and the party engaging that worker. It is distinct from the carrier’s arrangement with a contractor business.

```ts
type ObservedWorkerRelationship =
  | 'w2'
  | 'observed_1099'
  | 'unknown'
  | 'not_applicable';

type ClassificationReviewStatus =
  | 'unreviewed'
  | 'pending_review'
  | 'approved_within_scope'
  | 'rejected'
  | 'expired'
  | 'not_applicable';

type CompensationMethod =
  | 'percent_defined_gross'
  | 'cpm'
  | 'hourly'
  | 'salary'
  | 'fixed_load'
  | 'hybrid'
  | 'unknown'
  | 'not_applicable';

interface WorkerEngagement {
  workerEngagementId: string;
  organizationId: string;
  workerPartyId: string;
  engagingPartyId: string;
  relatedOperatingArrangementId: string | null;
  observedRelationship: ObservedWorkerRelationship;
  classificationReview: {
    status: ClassificationReviewStatus;
    reviewArtifact: ReviewArtifactRef | null;
  };
  compensationMethod: CompensationMethod;
  compensationVersionRef: VersionedTermsRef | null;
  payerLegalEntityId: string | null;
  workJurisdiction: JurisdictionRef | null;
  effectiveFrom: string;
  effectiveTo: string | null;
  sourceRefs: SourceObjectRef[];
}
```

Rules:

- A contractor’s employee driver is not a carrier employee merely because the driver operates in the carrier’s network.
- W-2 percent pay remains wage compensation even when calculated from load revenue.
- `observed_1099` requires explicit high-risk review treatment when the worker uses carrier-controlled equipment or lacks independent business evidence.
- A classification review artifact is valid only for its exact artifact kind/ID/version/hash/canonical serialization, reviewer authority class, factual scope, arrangement/population scope, jurisdiction scope, valid time, and supersession lineage. `approved_within_scope` is invalid when reviewer identity is missing, reviewer authority is `unknown`, required scope/validity fields are absent, or artifact evidence is missing, stale, wrong-version, wrong-scope, or tampered; all such cases fail closed.
- Existence of a classification review artifact is never by itself permission for contract generation, signing, payroll execution, settlement posting, or external operational activation.
- `unknown` blocks activation and material financial completeness; it does not block read-only analytical ingestion when labeled incomplete.

### 3.5 Asset arrangement

An `AssetArrangement` is the effective-dated equipment ownership/control/use arrangement. It is independent of worker status.

```ts
type EquipmentUseModel =
  | 'carrier_lp_equipment'
  | 'owner_operator_owned_or_leased'
  | 'company_fleet_equipment'
  | 'third_party_or_other'
  | 'unknown';

interface AssetArrangement {
  assetArrangementId: string;
  organizationId: string;
  equipmentUnitId: string;
  equipmentUseModel: EquipmentUseModel;
  titleOwnerPartyId: string | null;
  possessionControlPartyId: string | null;
  lesseePartyId: string | null;
  lessorPartyId: string | null;
  lienholderPartyId: string | null;
  relatedOperatingArrangementId: string | null;
  operatingAuthorityPartyId: string | null;
  effectiveFrom: string;
  effectiveTo: string | null;
  sourceRefs: SourceObjectRef[];
}
```

Rules:

- Title owner, possession/control party, lessee, lienholder, and lessor are separate facts.
- Equipment ownership never determines worker classification.
- Existing overlap protection for equipment assignments must be preserved. New arrangement overlaps are allowed only when they represent distinct, explicitly labeled layers; ambiguous overlapping control is unresolved.

### 3.6 Party relationship/control evidence

A `PartyRelationshipEvidence` object records independence, affiliation, ownership, control, support, guarantee, family/proxy/nominee, and decision-influence facts between two parties. It is required for related-party and independence analysis; it is not inferred from names, management checkboxes, asset roles, or arrangement type.

```ts
type PartyRelationshipType =
  | 'direct_ownership'
  | 'indirect_ownership'
  | 'common_ownership_or_control'
  | 'management_control'
  | 'operations_control'
  | 'decision_influence'
  | 'family_relationship'
  | 'proxy_or_nominee'
  | 'guarantor_or_support'
  | 'financial_dependence'
  | 'independence_evidence'
  | 'other_evidence'
  | 'unknown';

type TriStateFactValue =
  | 'true'
  | 'false'
  | 'unknown'
  | 'not_applicable';

type RelationshipPartyRole =
  | 'carrier'
  | 'equipment_group'
  | 'financing_provider'
  | 'owner'
  | 'officer'
  | 'manager'
  | 'control_person'
  | 'guarantor'
  | 'family_proxy_nominee'
  | 'other'
  | 'unknown';

type OwnershipType =
  | 'none'
  | 'direct'
  | 'indirect'
  | 'beneficial'
  | 'mixed'
  | 'unknown'
  | 'not_applicable';

type RelationshipDirection =
  | 'subject_to_related'
  | 'related_to_subject'
  | 'mutual_or_common'
  | 'unknown'
  | 'not_applicable';

type OverlapRole =
  | 'officer'
  | 'director'
  | 'manager'
  | 'control_person'
  | 'other';

type DecisionIndependenceScope =
  | 'leasing'
  | 'pricing'
  | 'credit'
  | 'disposition';

interface DecisionIndependenceFact {
  scope: DecisionIndependenceScope;
  independentDecisionMaking: TriStateFactValue;
  factText: string | null;
}

type RelationshipEvidenceStatus =
  | 'unknown'
  | 'pending_review'
  | 'verified_within_scope'
  | 'rejected'
  | 'expired'
  | 'not_applicable';

interface PartyRelationshipEvidence {
  relationshipEvidenceId: string;
  organizationId: string;
  subjectPartyId: string;
  relatedPartyId: string;
  subjectRoleInScope: RelationshipPartyRole;
  relatedPartyRoleInScope: RelationshipPartyRole;
  relationshipType: PartyRelationshipType;
  relationshipDirection: RelationshipDirection;
  factValue: TriStateFactValue;
  ownershipType: OwnershipType;
  ownershipBasisPoints: number | null;
  ownershipChainParentEvidenceId: string | null;
  throughPartyId: string | null;
  overlapRoles: OverlapRole[];
  controlOrInfluenceScope: string | null;
  supportOrGuaranteeScope: string | null;
  decisionIndependenceFacts: DecisionIndependenceFact[];
  status: RelationshipEvidenceStatus;
  evidenceSource: string | null;
  evidenceDate: string | null;
  evidenceDocumentRef: ImmutableArtifactRef | null;
  reviewArtifact: ReviewArtifactRef | null;
  jurisdiction: JurisdictionRef | null;
  effectiveFrom: string;
  effectiveTo: string | null;
  correctionLineageIds: string[];
  sourceRefs: SourceObjectRef[];
}
```

Rules:

- `factValue` is tri-state by design. `true` means the relationship/fact is affirmatively evidenced within scope; `false` means its absence is affirmatively evidenced within scope; `unknown` is blocking for dependent gates; `not_applicable` is valid only when the scoped artifact explains why the fact class is outside the arrangement.
- Explicit `false`, explicit zero ownership, empty `overlapRoles`, or negative independence facts are valid only with non-null evidence source, evidence date, and evidence document reference. `evidenceDate` is the ISO calendar date of the underlying evidence, not the ingestion timestamp. Without that evidence these values remain `unknown`; omission of a row is never evidenced absence.
- `relationshipDirection` is explicit. For ownership/control/support/guarantee facts it records whether the subject acts on the related party, the related party acts on the subject, the relation is mutual/common, or direction is unknown/not applicable. Direction must never be inferred from row ordering alone.
- Indirect ownership/control chains are represented as linked evidence rows. `throughPartyId` records an intermediary/common owner/control party when applicable. Any unknown break in the chain makes the chain unresolved, not independent.
- `ownershipBasisPoints` is an exact integer basis-point value when present. Null means unknown; zero means evidenced no ownership for the scoped ownership type and may not be used as a default.
- `ownershipType` distinguishes none/direct/indirect/beneficial/mixed ownership and is `not_applicable` for non-ownership relationship facts.
- Officer/director/manager/control-person overlaps are machine-visible in `overlapRoles`; free text alone is not sufficient.
- Leasing, pricing, credit, and disposition independence facts are separate machine-visible entries in `decisionIndependenceFacts`; a single summary assertion cannot satisfy all four scopes.
- Family, proxy, nominee, support, guarantee, financial-dependence, management-control, operations-control, and decision-independence facts are separate evidence rows or explicitly scoped facets of one evidence artifact.
- Where an arrangement scope requires a related-party matrix, omission of a required party class — carrier, equipment group where relevant, financing provider/lessor, material owner, officer/manager/control person, guarantor, or family/proxy/nominee relationship — is itself `unknown` and blocks dependent gates.
- Absence of relationship evidence is `unknown` and fails closed for related-party/independence-dependent gates. It is never treated as independence.
- Raw evidence document references and qualified review artifacts are distinct. Valid or verified evidence is bound to exact artifact ID/version/hash, canonical serialization, non-null reviewer identity, non-`unknown` reviewer authority, factual scope, arrangement/population scope, jurisdiction, valid time, and correction lineage. Missing required fields fail closed.
- Name similarity, management assertion without evidence, or a checkbox cannot create independence evidence.
- Relationship evidence may block or inform gates, but it never by itself authorizes contract execution, worker activation, payroll, settlement posting, or external operations.

### 3.7 Program enrollment

A `ProgramEnrollment` connects an operating arrangement to versioned commercial/program terms.

```ts
type ProgramFamily =
  | 'legacy_lp_program'
  | 'managed_owner_operator_terms'
  | 'company_fleet_pay_plan'
  | 'observed_only_unapproved';

interface ProgramEnrollment {
  programEnrollmentId: string;
  organizationId: string;
  operatingArrangementId: string;
  programFamily: ProgramFamily;
  legacyProgramKey?: 'A_OWNER' | 'B_STANDARD' | 'C_NEWER' | 'D_INCLUSIVE';
  termsVersionRef: VersionedTermsRef;
  approvalStatus: 'draft' | 'approved_for_synthetic_modeling' | 'approved_within_scope' | 'blocked_pending_review' | 'rejected';
  effectiveFrom: string;
  effectiveTo: string | null;
}
```

Rules:

- Existing LP `program_options` remain the authority for legacy LP program keys. No new global enum replaces them.
- Managed owner-operator term percentages are configurable proposed terms only; approval status must not imply commercial authorization.
- A company-fleet pay plan is employment/payroll documentation when the worker is W-2, not a contractor settlement program.

### 3.8 Dimension snapshot

Consumers never reconstruct hybrid-model facts ad hoc. They resolve an immutable or reproducibly derivable dimension snapshot at a valid time.

```ts
type ActivationGate =
  | 'source_observed_existence'
  | 'synthetic_internal_analysis'
  | 'contract_package_generation'
  | 'signature_execution'
  | 'payroll_setup_or_pay_execution'
  | 'contractor_settlement_posting'
  | 'external_operational_activation'
  | 'termination_suspension_or_correction_transition';

type GateEvaluationStatus =
  | 'not_evaluated'
  | 'blocked'
  | 'eligible_within_scope'
  | 'not_applicable';

interface ActivationGateDecision {
  gate: ActivationGate;
  organizationId: string;
  status: GateEvaluationStatus;
  requiredEvidenceCodes: string[];
  reasonCodes: string[];
  jurisdictionScope: string | null;
  validFrom: string | null;
  validThrough: string | null;
  decidingAuthority:
    | 'hybrid_domain_resolver'
    | 'contract_canon_gate'
    | 'payroll_gate'
    | 'settlement_gate'
    | 'external_operations_gate'
    | 'termination_or_correction_gate'
    | 'unresolved';
  evidenceArtifacts: ImmutableArtifactRef[];
  decisionAuditEventId: string | null;
  decidedAt: string | null;
}

type ContractCanonReadinessStatus =
  | 'not_evaluated'
  | 'blocked'
  | 'ready_within_scope'
  | 'not_applicable';

interface ContractCanonReadiness {
  status: ContractCanonReadinessStatus;
  legalDocumentFamilyRef: string | null;
  manifestVersion: string | null;
  signedElectionArtifacts: ImmutableArtifactRef[];
  templateArtifactRefs: ImmutableArtifactRef[];
  generatedArtifactRefs: ImmutableArtifactRef[];
  unresolvedMaterialBlankIds: string[];
  unresolvedSigningBlockerCodes: string[];
  financingElectionArtifact: ImmutableArtifactRef | null;
  relatedPartyMatrixArtifacts: ImmutableArtifactRef[];
  relatedPartyGateDecision: ActivationGateDecision | null;
  counselOrBusinessApprovalArtifacts: ReviewArtifactRef[];
  scopeDescription: string | null;
  validFrom: string | null;
  validThrough: string | null;
  sourceLineage: SourceObjectRef[];
}

interface DimensionSnapshot {
  dimensionSnapshotId: string;
  organizationId: string;
  validAt: string;
  observedAt: string;
  operatingArrangement: OperatingArrangement | null;
  workerEngagement: WorkerEngagement | null;
  assetArrangement: AssetArrangement | null;
  partyRelationshipEvidence: PartyRelationshipEvidence[];
  programEnrollment: ProgramEnrollment | null;
  domainCompleteness: 'domain_complete' | 'materially_incomplete' | 'conflicted' | 'blocked';
  unresolvedDimensions: string[];
  conflictReasons: string[];
  contractCanonReadiness: ContractCanonReadiness | null;
  activationGateDecisions: ActivationGateDecision[];
  sourceLineage: SourceObjectRef[];
}
```

Every financial, analytics, opportunity, control, outcome, or AI consumer must either receive a `domain_complete` snapshot or carry forward the explicit incomplete/conflicted/blocked state. Consumers must not silently default missing dimensions.

`domain_complete` means only that the hybrid domain dimensions are resolved for the requested valid/observation time. It is **not** legal/document readiness, contract-generation readiness, signing readiness, payroll readiness, settlement-posting eligibility, worker-classification approval, or external operational activation. Those outcomes are separate gates.

Activation gates are independent machine-visible decisions:

1. source-observed/imported existence;
2. synthetic internal analytical activation;
3. contract-package generation eligibility;
4. signature/execution eligibility;
5. payroll setup/pay execution eligibility;
6. contractor settlement posting eligibility;
7. external operational activation;
8. termination, suspension, or correction transitions.

`contractCanonReadiness` is a nullable projection supplied by the compliance-controlled contract-canon path or its narrow approved adapter. The hybrid resolver must not derive package applicability, signed elections, template/generated artifact sufficiency, material blank clearance, signing blockers, financing-election completion, related-party matrix completeness, related-party execution permission, counsel/business approval, or legal readiness independently. A non-null financing-election artifact represents the compliance path's exactly-one affirmative election determination for the scoped arrangement; conflicting, multiple, missing, or wrong-scope elections must already be represented as `blocked` by that owning path. Related-party matrix artifact references are exact immutable identity/version/hash references, not free-text summaries. `null` or `not_evaluated` means no legal readiness inference is available; it never means ready.

The hybrid resolver may inform all gates but may directly mark only source-observed existence and synthetic analytical visibility. Contract-canon, payroll, settlement, external-operations, termination/correction, or other owning control planes must supply their own eligible/blocked decisions with tenant, jurisdiction scope, valid time, machine-readable required-evidence codes, exact evidence artifact kind/ID/version/hash lineage, deciding authority, decision time, and audit-event reference. A classification review artifact may be necessary for some gates but is never sufficient for all gates. Unknown, incomplete, or conflicted dimensions block dependent gates explicitly rather than silently.

## 4. Time, correction, and identity contract

1. **Valid time** answers “when was this arrangement true operationally?”
2. **Observation/ingestion time** answers “when did HaulStrata learn this?”
3. **Source event time** answers “when did the source system record or emit the event?”
4. Corrections create new source revisions and derived snapshot lineage; they never mutate the prior observation. Substitution of a referenced artifact/version/hash after a snapshot decision creates new lineage and must be detectable through artifact-hash and audit-event comparison.
5. A late correction may change current understanding while preserving historical reports as originally observed. Restatement, when authorized, is a separate versioned projection.
6. Duplicate imports must deduplicate by tenant/source/entity/external ID/revision/payload hash and must not duplicate income, cost, or outcome value.
7. Ambiguous VIN, driver, worker, contractor, payer, or legal-entity mappings remain unresolved. They must not be joined by name similarity alone.

## 5. Source-authority matrix

| Dimension/fact | Authoritative source class | HaulStrata role | Prohibited derivation |
|---|---|---|---|
| Legal worker classification | Qualified review artifact scoped to facts/jurisdiction | Store status, exact artifact kind/ID/version/hash/canonical serialization, reviewer authority, scope, expiry, and supersession lineage | Inferring from tax form, compensation, asset ownership, software default, or a non-review artifact that merely carries a hash |
| Observed W-2/1099 evidence | Payroll/tax/contract/source documents | Import as observed evidence with source lineage | Treating observed evidence as legal approval |
| Compensation method and version | Executed agreement, pay plan, payroll record, or approved terms version | Resolve effective version at valid time | Inferring from amount shape or current UI selection |
| Payer/employing entity | Payroll register, settlement/payment source, contract, legal-entity registry | Store legal-entity reference and evidence | Assuming carrier is employer because carrier dispatches freight |
| Asset title/lien/lease facts | Title, lease, finance, UCC, equipment documents | Store independent party refs and effective dates | Treating possession/control as ownership |
| Party relationship/control/independence | Related-party/independence evidence artifacts, ownership/control records, support/guarantee evidence, qualified review | Store exact scoped/hash-bound evidence and unresolved lineage | Treating missing evidence, name similarity, or a management checkbox as independence |
| Operating authority | Authority/credentials evidence and contract scope | Record which party authority applies | Assuming carrier authority for every arrangement |
| Program terms | Immutable business configuration and signed historical terms | Resolve exact version | Replacing historical terms with current defaults |
| Work jurisdiction | Dispatch/time/payroll/source evidence by work period | Store period-scoped jurisdiction facts | Using worker domicile or carrier domicile alone |
| Optional services/elections | Exact affirmative signed election/version/hash lineage required by contract canon | Consume consent-bound evidence | Management checkbox/default/pre-marked election |
| Financial truth | Source TMS/accounting/payroll/settlement/GL evidence, reconciled | Reconcile, classify missing/conflict, calculate bounded analytics | Filling missing costs with zero or treating AR collection as new revenue |
| Activation-gate state | Owning contract-canon, payroll, settlement, external-operations, termination/correction, or other approved control plane | Consume gate-specific decisions, audit references, and reason codes without executing them in the hybrid resolver | Treating domain completeness or one review artifact as approval across all gates |

## 6. Arrangement decision table

| Arrangement shape | Required canonical treatment | Gate posture |
|---|---|---|
| Legacy LP contractor business | `operatingModel=lease_purchase`; LP program enrollment; contractor settlement channel where lawful under signed terms; worker engagements resolved separately | Existing restricted synthetic/internal controls only; production remains gated |
| Managed owner-operator who personally drives | `operatingModel=managed_owner_operator`; business arrangement with owner-operator party; worker engagement may exist between the person and the owner-operator business or be documented according to facts | Design/analytics only until terms and legal review are approved |
| Managed owner-operator with employee driver | Carrier arrangement remains with owner-operator business; driver engagement belongs to the contractor business unless evidence establishes otherwise | No carrier employment inference |
| Company-fleet W-2 driver | `observedRelationship=w2`; payroll channel; compensation method may be percent/CPM/hourly/salary/hybrid; asset arrangement is company fleet | No contractor settlement or LP deduction treatment |
| Company-truck observed-1099 driver | `observedRelationship=observed_1099`; company-fleet/high-risk flag; classification review pending/unresolved | Read-only analysis allowed; new activation blocked pending qualified review |
| Unknown worker engagement | `observedRelationship=unknown`; domain completeness materially incomplete | All dependent activation gates and definitive margin blocked |

## 7. Engine-facing interface contracts

### 7.1 Canonical domain service catalog

G1 exposes a small catalog of governed domain services. These are interface boundaries inside the modular monolith, not new deployable services and not a duplicate automation runtime.

| Logical service | Canonical responsibility | G1 write posture |
|---|---|---|
| `PartyDirectory` | Resolve tenant-scoped party identity and existing-row/external-source links without merging ambiguous identities | Governed import/mapping only |
| `OperatingArrangementRegistry` | Resolve effective-dated LP/managed-OO/company-fleet arrangements and status | Governed import/mapping only |
| `WorkerEngagementRegister` | Resolve worker/engaging-party observed relationship, compensation method/version, payer, jurisdiction, and review linkage | Governed import/mapping only |
| `AssetArrangementRegistry` | Resolve effective-dated equipment ownership/control/lease/lien/authority facts | Governed import/mapping only |
| `PartyRelationshipEvidenceRegister` | Resolve tri-state ownership/control/affiliation/family/proxy/nominee/support/guarantee/overlap/decision-independence evidence without treating unknown or omission as independent | Qualified evidence artifact registration only |
| `ProgramTermsCatalog` | Resolve exact versioned program/pay terms, including legacy LP program references and approval state | Existing configuration/version workflows |
| `ClassificationReviewRegister` | Return current classification-review artifact status, exact artifact kind/ID/version/hash/canonical serialization, reviewer authority, scope, expiry, and supersession lineage without deciding classification | Qualified-review artifact registration only |
| `DimensionSnapshotResolver` | Compose arrangement, engagement, asset, party-relationship evidence, program, domain completeness, gate decisions, conflict, and lineage into one reproducible snapshot | Read-only derivation/projection |
| `ActivationGateRegistry` | Expose gate-specific tenant/jurisdiction/valid-time, required-evidence, status/reason/authority/artifact/audit lineage for the independent activation gates without executing activation | Owning control planes only |
| `ContractCanonReadinessAdapter` | Project compliance-controlled package applicability, signed-election, artifact-hash, blocker, financing-election, related-party matrix, and approval readiness without deriving a second legal path | Compliance/contract-canon control plane only |
| `SourceAuthorityRegistry` | Declare which source class is authoritative for each fact and reject prohibited derivations | Versioned architecture/configuration |

Consumers use these services rather than querying arrangement tables ad hoc. Write-side automation, if ever approved, must use the separate V5 execution/approval runtime and cannot bypass these contracts.

### 7.2 Connect/Data Fabric

Inputs must emit dimensioned source envelopes with tenant, source, external ID, revision, payload hash, valid/source/observed times, entity kind, and unresolved identity state. Payroll, TMS, settlement, accounting, fuel, ELD, and maintenance adapters map into the same envelope contract even when their physical imports differ.

### 7.3 Truth/Financial Intelligence

Financial resolution requires a dimension snapshot at transaction valid time. The resolver returns one of `domain_complete`, `materially_incomplete`, `conflicted`, or `blocked`; it never fabricates a default. W-2 labor cost uses payroll/wage interfaces. LP settlement uses the existing restricted settlement engine. Managed owner-operator economics use versioned approved terms. These paths reconcile analytically without posting through each other.

### 7.4 Opportunity/Portfolio

Opportunities segment and deduplicate by dimension snapshot. Overlap keys must include stable benefit/opportunity IDs, not just worker or equipment IDs, because the same dollar can be visible through multiple arrangements.

### 7.5 Control/Risk

Control decisions must evaluate classification review, party relationship/independence evidence, contract-canon readiness, activation-gate state, source freshness, tenant authority, and high-risk observed-1099 state before recommendations. L4 automation never overrides these gates.

### 7.6 Outcome/Value Ledger

Baseline and outcome comparisons must either compare like-for-like dimension snapshots or disclose mix/structure change as a separate explanatory factor. Modeled, observed, attributable, and realized values remain distinct.

### 7.7 Decision/AI

AI and dashboards must label operating model, observed worker relationship, review status, compensation method, asset arrangement, party relationship evidence, payer, jurisdiction, domain completeness, contract-canon readiness, and gate state separately. AI may summarize unresolved states but may not propose classification, employment, payroll, settlement, or legal activation decisions as autonomous actions.

## 8. Compatibility and gap assessment

Current-state facts that this contract must accommodate without rewrite:

1. `contractors` currently anchors the LP contractor-business lifecycle and portal identity.
2. `performance_drivers` represents human drivers, but its current `driver_type` vocabulary mixes role, asset arrangement, and program participation; it is not a classification field.
3. `program_options` represents the legacy LP program configurations and must remain authoritative for those programs.
4. `contract_instances.transaction_type` and the legal manifest currently serve the LP document family. `lib/legal-workflow/fact-derivation.ts` currently starts from an independent-contractor population assumption; hybrid integration must replace that assumption only through the compliance-controlled remediation path, not by weakening C-1/C-2/C-2A/H-0.
5. `settlement_statements` and `settlement_lines` are contractor-settlement artifacts. They must not become W-2 payroll records.
6. `equipment_units` and `equipment_assignments` already preserve equipment identity and assignment history, but title owner, possession/control, lessee, lienholder, lessor, and authority require independent dimension treatment.
7. Integration import rows already carry tenant/source/revision/hash identity and can be extended to payroll/accounting source classes without creating a second data fabric.
8. Portal economics are currently LP/OO-coupled; hybrid presentation must branch explicitly by dimension snapshot rather than overloading LP labels.

## 9. Validation contract

The G1 implementation is not acceptable unless all of the following are true:

1. Legacy LP fixtures and scenario outputs remain unchanged on old inputs.
2. W-2 percentage, CPM, hourly, salary, fixed, and hybrid pay are represented as wage/payroll facts and never as contractor settlement facts.
3. Managed owner-operator calculations use approved versioned terms and distinguish carrier retention, service cost, pass-throughs, contractor residual, and missing-cost incompleteness.
4. Company-truck observed-1099 imports are visible as high-risk analytical rows and are blocked from activation.
5. A contractor’s employee driver is not classified as a carrier employee by default.
6. An effective-dated arrangement change affects only transactions in the new valid period unless an authorized correction/restatement lineage says otherwise.
7. Duplicate source replay does not duplicate canonical facts or financial outcomes.
8. Ambiguous worker/VIN/party mapping stays unresolved and visible.
9. Two tenants with identical external IDs produce independent canonical records.
10. Missing payroll, settlement, fuel, maintenance, or compensation coverage produces materially incomplete financial truth, not definitive margin.
11. Cross-surface outputs use the same dimension snapshot and financial definitions.
12. No settlement/escrow finance-engine internals, signed documents, production activation gates, or historical fixture semantics are modified.
13. `HYB-H0-RELATED-PARTY-MATRIX`: unknown, missing, stale, tampered, wrong-scope, family/proxy/nominee, support/guarantee, overlap-role, decision-independence, missing required party-class, or broken-chain relationship evidence fails closed and is never treated as independence; explicit false/zero/empty facts require evidence source/date/document lineage.
14. `HYB-REVIEW-ARTIFACT-HASH-BIND`: classification/review evidence passes only for exact artifact kind/ID/version/hash/canonical serialization, reviewer authority, scope, jurisdiction, valid time, and supersession lineage; artifact existence alone never activates downstream gates.
15. `HYB-LEGAL-READINESS-NO-DEFAULT`: `domain_complete` without contract-canon facts still blocks contract generation, signing, payroll activation, settlement posting, external operational activation, and dependent termination/suspension/correction transitions.
16. `HYB-ACTIVATION-VOCABULARY-SEPARATION`: source observation, synthetic analysis, contract generation, signature, payroll, settlement posting, external operational activation, and termination/suspension/correction transitions remain separately evaluated gates with distinct tenant/jurisdiction/valid-time, required-evidence, authority, artifact, and audit lineage.

## 10. Explicit non-goals for G1

- No payroll execution or payroll-system replacement.
- No settlement/escrow posting changes.
- No contract generation or signature activation.
- No worker classification decision engine.
- No live external write-back.
- No blanket migration of existing LP contractors into a new legal status.
- No rewrites of working LP workflows merely to satisfy abstraction purity.

## 11. Open architecture decisions requiring explicit disposition

Before implementation, the CTO/migration steward must disposition:

1. whether physical identity uses a lightweight `domain_parties` supertype with typed links to existing rows, or narrower adapter tables around `contractors`/`performance_drivers`;
2. whether dimension snapshots are persisted immutable projections, deterministic database views, or a hybrid of both;
3. which source systems are authoritative for initial synthetic payroll/pay-plan fixtures;
4. exact activation-gate reason-code enumeration and owning control plane for each independent gate;
5. migration numbering/order after the current freeze, assigned only by the migration steward;
6. whether contract-canon readiness is exposed through the existing legal workflow or a narrow activation-gate adapter, without creating a second applicability derivation path.

These open decisions do not weaken the dimension-independence canon in this document.
