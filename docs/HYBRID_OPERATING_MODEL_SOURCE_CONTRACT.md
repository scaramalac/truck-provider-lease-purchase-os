# Hybrid Operating Model Source-Envelope and Import Contract

**Status:** G1 design contract, v0.7 — queued off-integration hardening candidate responsive to Compliance DS4-R1 through DS4-R4 and correcting controlled-value packaging boundaries.
**Date:** 2026-12-18 UTC
**Lane:** software-factory / domain architecture
**Controlling domain contract:** `docs/HYBRID_OPERATING_MODEL_DOMAIN_CONTRACT.md`
**Binding posture:** design-only. This document authorizes no schema migration, product-code implementation, production connector, activation, payroll execution, settlement posting, contract generation, worker classification, money movement, or live external write-back.
**Candidate relationship:** additive companion candidate. It does not amend the exact Compliance-reviewed v0.3 domain-contract/implementation-plan artifacts; adoption requires its own CTO/architecture and Compliance review under the current freeze/batch posture.
**Shared grammar:** this v0.7 candidate composes `docs/HYBRID_OPERATING_MODEL_CANONICAL_GRAMMAR_CONTRACT.md` v0.6 for canonical serialization/hash, time, source-key normalization, versioned controlled vocabularies, structured scope references, provenance, access/audit/retention, exact units, artifact requirements, controlled-value packaging boundaries, and relationship-derivation grammar.

## 0. Purpose

HaulStrata's hybrid operating model cannot be correct if payroll, pay-plan, worker-relationship, equipment-control, operating-authority, or related-party evidence is inferred ad hoc from convenience fields. This contract defines how external or manual source evidence enters the canonical hybrid domain model as immutable, tenant-scoped, replay-safe, correction-aware source envelopes.

This is the detailed source/import companion to `docs/HYBRID_OPERATING_MODEL_DOMAIN_CONTRACT.md` section 7.2 and implementation slice `G1-DOM-05` in `docs/HYBRID_OPERATING_MODEL_IMPLEMENTATION_PLAN.md`.

The contract is designed around the existing integration foundation rather than creating a second data fabric. Existing concepts incorporated by reference include:

- `integration_import_batches` and `integration_import_rows` for provider/environment/entity/external-record/revision identity, payload hashes, validation state, correction lineage, and control totals;
- `integration_entity_mappings` for governed external-to-internal identity mapping;
- mock/synthetic provider capability posture and production-writeback prohibition;
- evidence references and immutable artifact hashing for evidence documents;
- tenant-aware composite foreign keys and forced RLS.

## 1. Non-negotiable import canon

1. **Read-only inbound posture.** Hybrid source ingestion observes external evidence. It does not write back to payroll, TMS, ELD, accounting, fuel, maintenance, provider, contract, or signature systems.
2. **Observation is not activation.** Source-observed existence is only one activation gate. It never implies synthetic analytical activation, contract generation, signing, payroll execution, settlement posting, external operational activation, or correction/termination permission.
3. **External IDs are not canonical identity.** Canonical IDs remain tenant-scoped opaque IDs. External IDs are source metadata resolved through explicit mapping state.
4. **Unknown stays unknown.** Missing worker, payer, equipment, party, jurisdiction, compensation, relationship, or artifact facts produce unresolved/materially incomplete states, never defaults.
5. **Evidence is not approval.** Payroll/tax/contract/source documents are observed evidence. They are not legal classification approval, contract readiness, or gate eligibility by themselves.
6. **Replay must be safe.** Replaying the same source object revision must reconcile the same canonical object and must not duplicate economic, legal, or outcome effects.
7. **Corrections are forward-only.** Corrections use new source revisions and lineage. They never mutate prior source observations, signed artifacts, posted records, or historical snapshot lineage.
8. **Ambiguity is visible.** Name similarity, VIN similarity, or single weak identifiers must not silently join parties, workers, equipment, or arrangements.
9. **No confidential oracle ingestion.** Confidential V4/V5 oracle files remain host-local. Repository tests use synthetic non-conflicting shapes or hash/provenance checks only.
10. **No production activation by adapter capability.** `unavailable`, `manual_csv`, `synthetic_mock`, `sandbox_read_only`, and `live_read_only` describe evidence capability only. Even a future live read-only adapter does not activate anything.

## 1.1 Shared grammar composition

Implementation-grade interpretation of this contract uses the shared grammar contract:

- `HS-CANON-JSON-1` for canonical JSON bytes, SHA-256 payload hashes, and control totals;
- `HS-TIME-1` for canonical UTC timestamps, inclusive-start/exclusive-end valid intervals, and null-bound semantics;
- `HS-SRCKEY-NORM-1` for external ID/revision normalization, provider key rotation/reuse/retirement, and normalization-version lineage;
- `HS-VOCAB-1` plus exact registry artifact `HS-VOCAB-REG-2026-12-18.v3` for controlled source/entity/artifact/relationship/vocabulary values;
- `HS-SCOPE-1` for typed structured artifact/factual/arrangement/jurisdiction/authority scope references;
- `HS-PROVENANCE-1` for provenance, sensitivity, access, audit, retention, and synthetic-evidence handling;
- `HS-UNITS-1` for exact money and measurements;
- `HS-ARTIFACT-MATRIX-2` for artifact/review applicability.

The pinned shared-grammar candidate for this v0.7 source contract is canonical LF SHA-256 `c3eb80404e224e8175270e3f2f0ba5fe7dfea53d536baa71b43a85225fda98cd`. The pinned controlled-vocabulary registry artifact is canonical LF SHA-256 `86bbfa4dc9bf6100729d634df137f751ec88208fd109f6524846462693007467` and canonical JSON SHA-256 `2ed6ea650903c12b4f10ea6304d4f65abafa353e28d13433a0aa84afb8216d98`. The pinned governance-policy registry artifact is canonical LF SHA-256 `b23907b74ba0b5982220444ffca476e2f87fa98baf90fa2d3639e1f97ab9d637` and canonical JSON SHA-256 `34970de392ac0271f7edaf23c9737247cdb551e5d8915f4cf40429607e30e3d4`.

Unsupported or mismatched grammar versions fail closed. Producer-supplied hashes, normalized keys, controlled-vocabulary labels, or grammar-version claims are verified inputs, never proof by themselves.

External IDs, display names, reconciliation keys, and source-specific free-text evidence remain raw evidence strings; they are never controlled-vocabulary labels, structured scope targets, or canonical identity. Enumerated operational values must use the controlled logical types above at exact registry version `HS-VOCAB-REG-2026-12-18.v3`. Unknown/unregistered controlled values fail closed or map to explicit `unknown` only when the registry permits that exact fallback. Source-provided scope labels are untrusted input until mapped into `HS-SCOPE-1` structured scope targets.

## 2. Canonical source envelope

Every hybrid source record must normalize into this logical envelope before domain projection.

```ts
type HybridSourceEntityKind = ControlledSourceEntityKind;

type HybridSourceCapabilityClass = ControlledCapabilityClass;

type HybridMappingDisposition =
  | 'unresolved'
  | 'proposed'
  | 'resolved'
  | 'rejected'
  | 'conflicted';


interface UnresolvedIdentityKey {
  subjectKind: ControlledIdentitySubjectKind;
  externalKey: string;
  normalizationProfile: SourceKeyNormalizationProfile;
  normalizationVersion: 'HS-SRCKEY-NORM-1';
  reasonCodes: ControlledReasonCode[];
}

interface HybridSourceEnvelope {
  organizationId: string;
  provider: ControlledProviderKey;
  environment: ControlledEnvironmentKey;
  sourceObjectRef: SourceObjectRefV2;
  sourceRevisionSemantics: SourceRevisionSemantics;
  entityKind: ControlledSourceEntityKind;
  capabilityClass: ControlledCapabilityClass;
  provenanceClass: ControlledProvenanceClass;
  sourceEventAt: string | null;
  ingestedAt: string;
  validFrom: string | null;
  validThrough: string | null;
  payloadHash: string;
  hashAlgorithm: 'sha256';
  canonicalSerialization: 'HS-CANON-JSON-1';
  vocabularyUse: ControlledVocabularyUse;
  rawPayloadRef: SourceObjectRefV2 | null;
  evidenceDocumentRef: ImmutableArtifactRefV2 | null;
  correctionOf: SourceObjectRefV2 | null;
  mappingDisposition: HybridMappingDisposition;
  mappingConfidenceReasonCodes: ControlledReasonCode[];
  unresolvedIdentityKeys: UnresolvedIdentityKey[];
  controlGroupId: string | null;
  synthetic: boolean;
}
```

Types not defined inline in this document — including `SourceObjectRefV2`, `ImmutableArtifactRefV2`, `ReviewArtifactRefV2`, relationship vocabularies, artifact vocabularies, actor/provenance types, and grammar types — are controlled by the exact successor interfaces in `docs/HYBRID_OPERATING_MODEL_CANONICAL_GRAMMAR_CONTRACT.md` v0.6. They are logical type references, not permission to create a parallel vocabulary. Legacy v0.3 `SourceObjectRef`, `ImmutableArtifactRef`, and `ReviewArtifactRef` names remain only in lossless adaptation/mapping discussions and are not valid successor payload types.

Rules:

- `payloadHash` is lowercase SHA-256 over the exact `HS-CANON-JSON-1` canonical bytes of the schema-valid source payload, not over presentation formatting, database JSON ordering, or producer-selected serialization. Unsupported/mismatched canonicalization versions or independently recomputed hash disagreement fail closed.
- `sourceObjectRef` is the authoritative normalized source-key/revision/correction identity. `organizationId`, controlled source system/object/entity keys, normalized external object ID, source revision, normalization profile/version, correction chain, payload hash, receipt time, and valid time must be congruent wherever represented; duplicate or contradictory key fields fail closed. A new original revision carries `correctsSourceObjectRef=null`; corrections carry exact non-recursive predecessor identity. Unknown or unordered revision semantics may preserve evidence but cannot order corrections.
- `vocabularyUse` must exactly identify registry version `HS-VOCAB-REG-2026-12-18.v3` and canonical JSON SHA-256 `2ed6ea650903c12b4f10ea6304d4f65abafa353e28d13433a0aa84afb8216d98` for this candidate generation, or an exact reviewed successor. Missing/mismatched registry identity fails closed before controlled values are interpreted.
- `normalizationProfile`, `normalizationVersion`, and `sourceRevisionSemantics` are mandatory for implementation-grade key comparison. Unknown normalization or unordered/unknown revision semantics cannot order corrections automatically.
- `sourceEventAt` is when the source system recorded/emitted the event; `ingestedAt` is when HaulStrata observed it; `validFrom`/`validThrough` are the operational validity interval when known. They are never conflated.
- `rawPayloadRef` may reference restricted raw evidence storage. Raw payload access does not weaken tenant isolation, malware/document controls, or audit lineage.
- `evidenceDocumentRef` is required when the fact depends on a document artifact rather than a structured source row alone.
- `correctionOf` links a correction revision to the exact prior source observation. A correction does not erase the prior row.
- `mappingDisposition` is explicit. `resolved` requires the governing mapping rules in section 6; all other states block silent canonical projection of dependent facts.
- `synthetic=true` is mandatory for mock/fixture/manual synthetic records, and `provenanceClass` must independently distinguish live external, sandbox, manual internal, imported CSV, synthetic mock, shadow replay, derived internal, restatement, and unknown provenance. Synthetic evidence may support internal analysis only and must not be represented as external production evidence.

### 2.1 Mapping from existing integration rows

The existing integration foundation already carries much of this identity. Canonical mapping is:

| Existing integration concept | Canonical envelope field |
|---|---|
| `provider` | `provider` |
| `environment` | `environment` |
| `entity_type` | source-specific subtype feeding `sourceObjectType`/`entityKind` |
| `external_record_id` | `sourceObjectId` |
| `revision_identifier` | `sourceRevision` |
| row `payload_hash` | `payloadHash` when computed over the same canonical payload; otherwise source payload hash evidence with separate canonical projection hash |
| import row ID / batch ID | source lineage/control grouping |
| `correction_of_row_id` | `correctionOf` |
| `validation_status` and validation errors | mapping/validation state inputs, never silent canonical truth |
| `occurredAt` in provider envelope | `sourceEventAt` |

If a future physical implementation extends existing tables rather than adding parallel tables, it must preserve this logical contract exactly.

## 3. Source classes and authority boundaries

| Source class | May establish | Must not establish by itself |
|---|---|---|
| Payroll register/payroll line import | observed payroll/wage payment, payer entity, pay period, compensation amount/units, payroll channel evidence | legal worker classification, contract readiness, settlement eligibility |
| Pay-plan/terms artifact or approved configuration | compensation method/version evidence for the scoped arrangement/worker engagement | worker classification, approval outside scope, activation |
| Worker engagement contract/tax/source document | observed W-2/1099/unknown engagement evidence with source lineage | legal classification conclusion or gate eligibility |
| Asset title/lease/finance/UCC/equipment document | title owner, possession/control, lessee/lessor/lienholder, equipment arrangement evidence | worker classification or ownership inference from possession |
| Authority/credentials evidence | operating authority party and scope | contract/legal readiness or activation |
| Related-party evidence/review artifact | party relationship/control/independence facts within exact scope | independence where evidence is absent, contract execution, activation |
| Contract/review artifact registry | exact immutable artifact references and structured scope; reviewer/authority/validity lineage exactly when the artifact kind is review/approval under the artifact matrix | downstream gate eligibility by artifact existence alone |
| Financial cost coverage source | material cost/payroll/settlement/fuel/maintenance coverage and reconciliation inputs | complete margin when material coverage is missing |
| Manual management intake | evidence-submission fact and provenance | contractor/worker affirmative consent, independence, or legal approval |

## 4. Entity payload contracts

Payloads are versioned by source type. The following logical shapes are canonical minimums, not permission to create production connectors.

### 4.1 Party identity evidence

```ts
interface PartyIdentityEvidencePayload {
  partyExternalKey: string;
  partyDisplayName: string | null;
  partyTypeHint: ControlledPartyTypeHint | null;
  legalEntityExternalKey: string | null;
  taxIdentifierRef: string | null;
  addressEvidenceRef: ImmutableArtifactRefV2 | null;
  identifierEvidenceRefs: ImmutableArtifactRefV2[];
  validFrom: string | null;
  validThrough: string | null;
}
```

Rules:

- Party type hints are not canonical party type truth without governed mapping.
- Tax identifiers or other sensitive identifiers are references/hashes, not duplicated plaintext in domain projections.
- Name-only matching is prohibited.

### 4.2 Worker engagement evidence

```ts
interface WorkerEngagementEvidencePayload {
  workerExternalKey: string;
  engagingPartyExternalKey: string;
  observedRelationshipEvidence: 'w2' | 'observed_1099' | 'unknown' | 'not_applicable';
  evidenceDocumentRefs: ImmutableArtifactRefV2[];
  compensationMethodHint: ControlledCompensationMethod | null;
  payerExternalKey: string | null;
  workJurisdictionHints: ControlledJurisdictionKey[];
  arrangementExternalKey: string | null;
  validFrom: string | null;
  validThrough: string | null;
}
```

Rules:

- `observedRelationshipEvidence` is evidence state only. It is not legal classification.
- A 1099 artifact is not independent-contractor approval.
- Missing engaging party, payer, jurisdiction, or valid-time evidence remains unresolved.
- Contractor-employee/carrier-employee ambiguity must stay unresolved until exact party mapping exists.

### 4.3 Payroll record evidence

```ts
type ExactDecimalString = string;

interface PayrollRecordEvidencePayload {
  payrollProviderBatchKey: string;
  payrollRecordExternalKey: string;
  workerExternalKey: string;
  payerLegalEntityExternalKey: string;
  payPeriodStart: string;
  payPeriodEnd: string;
  compensationMethod: ControlledCompensationMethod | null;
  wageAmountMinorUnits: number | null;
  currency: ControlledCurrencyCode | null;
  hours: ExactDecimalString | null;
  miles: ExactDecimalString | null;
  percentBaseEvidenceRef: ImmutableArtifactRefV2 | null;
  payrollRegisterRef: ImmutableArtifactRefV2 | null;
  correctionOfPayrollRecordExternalKey: string | null;
}
```

Rules:

- Payroll records are wage/payroll evidence and must never project as contractor settlement facts.
- Amounts use integer minor units and explicit currency. Null amount is unknown, not zero.
- Hours/miles/percent base evidence remain separate measurements; none may be inferred from another unless the source explicitly states the relationship.
- Non-null monetary amounts require explicit controlled ISO-4217 currency. Unitless money, missing currency, floating-point money, exponent notation, or ambiguous precision fails closed. Hours and miles use exact decimal strings plus controlled units/scale under `HS-UNITS-1`; missing measurements are unknown, not zero.
- Corrections reference the exact prior payroll record and create new valid/observation lineage. `correctionOfPayrollRecordExternalKey` must be congruent with envelope-level `correctionOf` whenever both are present; disagreement, dangling references, cross-tenant references, wrong-entity references, cycles, duplicates, or conflicting correction lineage fail closed/quarantine.

### 4.4 Pay-plan/terms evidence

```ts
interface PayPlanTermsEvidencePayload {
  termsExternalKey: string;
  termsVersion: string;
  termsArtifactRef: ImmutableArtifactRefV2 | null;
  appliesToPartyExternalKeys: string[];
  appliesToArrangementExternalKeys: string[];
  compensationMethod: ControlledCompensationMethod | null;
  effectiveFrom: string | null;
  effectiveThrough: string | null;
  approvalEvidenceRefs: ImmutableArtifactRefV2[];
}
```

Rules:

- Terms evidence resolves compensation method/version only within documented scope.
- Unapproved or out-of-scope terms do not become approved canon by import.
- Percentage, mileage, hourly, salary, fixed, or hybrid method labels do not determine worker classification.

### 4.5 Asset arrangement evidence

```ts
interface AssetArrangementEvidencePayload {
  equipmentExternalKey: string;
  equipmentUseModelHint: ControlledEquipmentUseModelHint | null;
  titleOwnerPartyExternalKey: string | null;
  possessionControlPartyExternalKey: string | null;
  lesseePartyExternalKey: string | null;
  lessorPartyExternalKey: string | null;
  lienholderPartyExternalKey: string | null;
  authorityPartyExternalKey: string | null;
  evidenceDocumentRefs: ImmutableArtifactRefV2[];
  validFrom: string | null;
  validThrough: string | null;
}
```

Rules:

- Title, possession/control, lessee, lessor, lienholder, and authority party are independent facts.
- Missing ownership/control evidence remains unknown; possession does not imply ownership.
- Equipment evidence does not determine worker classification.

### 4.6 Operating authority evidence

```ts
interface OperatingAuthorityEvidencePayload {
  authorityPartyExternalKey: string;
  authorityScope: ControlledScopeRef | null;
  authorityEvidenceRefs: ImmutableArtifactRefV2[];
  jurisdictionHints: ControlledJurisdictionKey[];
  validFrom: string | null;
  validThrough: string | null;
}
```

Rules:

- Carrier dispatch or management control does not automatically establish carrier authority.
- Authority evidence is scoped and time-bound.

### 4.7 Party relationship/control evidence

```ts
interface PartyRelationshipEvidencePayload {
  subjectPartyExternalKey: string;
  relatedPartyExternalKey: string | null;
  throughPartyExternalKey: string | null;
  relationshipType: ControlledRelationshipType;
  relationshipDirection: ControlledRelationshipDirection;
  factValue: TriStateFactValue;
  ownershipType: ControlledOwnershipType;
  ownershipBasisPoints: number | null;
  overlapRoles: ControlledOverlapRole[];
  decisionIndependenceFacts: Array<{
    scope: ControlledDecisionIndependenceScope;
    independentDecisionMaking: TriStateFactValue;
    factEvidenceRef: ImmutableArtifactRefV2 | null;
    factText: string | null;
  }>;
  evidenceSource: ControlledEvidenceSourceClass | null;
  evidenceDate: string | null;
  evidenceDocumentRef: ImmutableArtifactRefV2 | null;
  reviewArtifactRef: ReviewArtifactRefV2 | null;
  validFrom: string | null;
  validThrough: string | null;
}
```

Rules:

- Explicit false/zero/empty facts require evidence source/date/document lineage. Missing lineage makes them unknown.
- Omission of a required fact class is unknown, never evidenced absence.
- Raw evidence document and qualified review artifact references remain distinct. `reviewArtifactRef` is typed as `ReviewArtifactRefV2 | null` or the exact physical/schema equivalent; wrong-kind, reviewerless, unknown-authority, wrong-scope, stale, or hash-mismatched artifacts fail closed.
- Relationship type, direction, ownership type, overlap roles, decision-independence scopes, review state, and tri-state values use exact `HS-VOCAB-REG-2026-12-18.v3` controlled vocabularies or fail-closed unknown mappings. Legacy v0.3 labels are valid only through exact `HS-LEGACY-VOCAB-MAP-1` adaptation evidence whose machine-readable `canonicalAssignments` and `mappingCondition` are satisfied; prose-only refinement or conditional mapping fails closed.
- External party keys are normalized through the exact `SourceObjectRefV2`/source-key tuple of the envelope. They do not become canonical party identity until governed mapping evidence resolves them; ambiguous or cross-key matches remain unresolved/conflicted.
- Canonical projection constructs exactly one `AssertedPartyRelationshipEvidence` object per exact evidence revision. That object carries evidence ID/revision/correction chain, payload SHA-256, controlled relationship values, structured subject/related party and scope references, source object identity, artifact/review references, `ControlledVocabularyUse`, and `GovernancePolicyUse` under `HS-REL-EVIDENCE-1` before relationship derivation may consume it.
- `factText` is restricted explanatory lineage, never controlled meaning. Independence/control fact meaning comes only from controlled scope/type/status values and exact evidence references.
- This payload may inform the canonical asserted relationship-evidence object; it does not create a transaction-scoped TP-LP-048 artifact or related-party execution permission by itself.

### 4.8 Contract/review artifact evidence

```ts
interface ArtifactEvidencePayload {
  artifactExternalKey: string;
  artifactKind: ControlledArtifactKind;
  artifactVersion: string;
  artifactHash: string;
  hashAlgorithm: 'sha256';
  canonicalSerialization: 'HS-CANON-JSON-1';
  reviewerPartyExternalKey: string | null;
  reviewerAuthorityClass: ControlledReviewAuthorityClass | null;
  factualScope: ControlledScopeRef | null;
  arrangementScope: ControlledScopeRef | null;
  jurisdictionScope: ControlledScopeRef | null;
  validFrom: string | null;
  validThrough: string | null;
  supersedesArtifactExternalKey: string | null;
}
```

Rules:

- Artifact kind must be preserved and controlled under `HS-VOCAB-1`. A signed election, generated document, financing election, related-party matrix, approval artifact, and classification review artifact are not interchangeable.
- Successor artifact identity uses `ImmutableArtifactRefV2`/`ReviewArtifactRefV2`: tenant organization ID, artifact ID/version/kind, canonical serialization, artifact SHA-256, registration digest, structured factual/arrangement/jurisdiction scopes, reviewer actor/authority, valid time, supersession identity, vocabulary use, and policy use are mandatory where the artifact is used as review evidence. Legacy v0.3 artifact references adapt only through exact lossless mapping evidence or fail closed.
- Review/approval use requires reviewer identity, non-unknown authority, scope, valid time, and supersession lineage. The versioned `HS-ARTIFACT-MATRIX-2` controls which facts require raw evidence, qualified review artifacts, approvals, gates, and readiness projections; unknown applicability fails closed.
- Artifact existence never crosses activation gates by itself.

### 4.9 Financial cost coverage evidence

```ts
interface FinancialCostCoverageEvidencePayload {
  coverageKind: 'payroll' | 'settlement' | 'fuel' | 'maintenance' | 'compensation' | 'accounting' | 'other';
  arrangementExternalKey: string | null;
  workerExternalKey: string | null;
  equipmentExternalKey: string | null;
  coveragePeriodStart: string | null;
  coveragePeriodEnd: string | null;
  amountMinorUnits: number | null;
  currency: ControlledCurrencyCode | null;
  sourceDocumentRef: ImmutableArtifactRefV2 | null;
  reconciliationKeys: string[];
}
```

Rules:

- Missing material coverage produces materially incomplete financial truth, not zero cost.
- Payroll coverage and contractor settlement coverage remain separate channels.
- Non-null coverage amounts require integer minor units and explicit controlled ISO-4217 currency under `HS-UNITS-1`; unitless, floating-point, or ambiguous money fails closed and missing amounts remain unknown.
- AR/collection evidence is not new revenue.

## 5. Batch and control-total contract

Every import batch must carry:

1. tenant/provider/environment/source class;
2. batch reference and immutable source batch hash;
3. capability class and synthetic marker;
4. record count and control-total hash constructed under `HS-CANON-JSON-1` over batch metadata plus canonical tuple objects for `(entity kind, source object type, source object ID, source revision, payload hash)`, sorted by the exact shared control-total grammar;
5. ingestion actor/system, ingestion time, source extraction window, and cursor/window identity when applicable;
6. validation status and machine-readable validation errors;
7. approval/review lineage where existing import workflows require it.

Replay rules:

- Same tenant/provider/environment/entity/external ID/revision/hash replay is a no-op reconciliation.
- Same identity with a different payload hash is a conflict or correction candidate; it must not silently overwrite.
- Same external ID in different tenants is independent.
- Same external ID across different providers is independent unless governed mapping evidence links them.
- Batch control totals must be independently recomputed before reliance. Unsupported serialization versions, malformed tuples, wrong ordering, missing batch metadata, count/hash mismatch, or cross-implementation hash disagreement blocks canonical projection for the affected scope.

## 6. Identity mapping and quarantine contract

Canonical projection uses explicit mapping states:

| State | Meaning | Canonical effect |
|---|---|---|
| `unresolved` | Required party/worker/equipment/arrangement/payer identity not mapped | Fact remains unresolved/materially incomplete; no silent join |
| `proposed` | Candidate mapping exists but is not approved/authoritative | Analytical quarantine or needs-review state only |
| `resolved` | Exact governed mapping exists within tenant/source/entity scope | Canonical projection may use the mapping |
| `rejected` | Mapping was reviewed/rejected | Must not project; prior proposals remain visible |
| `conflicted` | Multiple incompatible mappings or revisions exist | Conflict state; dependent gates blocked |

Rules:

- Identity mapping keys include canonical tenant organization ID, provider, controlled source system/object/entity keys, normalized external ID, normalization profile/version, and exact source revision where revision affects identity. These keys are adaptation evidence, not canonical identity by themselves.
- A stable external ID with changed legal name or document evidence is a revision/evidence update, not automatic creation of a new party.
- Two similar names, same VIN fragments, or shared contact details are insufficient for resolution.
- Manual mapping approval must record actor, timestamp, evidence, and scope. Management mapping approval is not contractor consent or qualified legal review.
- Quarantined/unresolved rows must remain queryable for audit and remediation.

## 7. Correction and supersession contract

1. Source corrections are new revisions linked to the exact prior source row/artifact.
2. Envelope-level `correctionOf` and payload-specific correction references must be congruent when both exist. The payload-specific reference must resolve to exactly one prior source envelope in the same tenant/source/entity scope.
3. Dangling, cross-tenant, wrong-entity, cyclic, duplicate, or conflicting correction references fail closed/quarantine. Unknown or unordered revision semantics cannot establish correction precedence by themselves.
4. Correction acceptance must preserve both source revision lineage and derived snapshot/artifact supersession lineage. A correction may change current derived understanding while preserving prior observation-time snapshots.
5. Artifact substitutions require new artifact ID/version/hash lineage. Mutating artifact bytes while retaining the same reference is tamper evidence and fails closed.
6. Restatement of historical analytics requires separate authorized projection lineage; operational correction alone does not rewrite historical reports.
7. Termination, suspension, and correction transitions are separate activation gates and are not implied by receipt of a correction source row.

## 7.1 Temporal scope enforcement

All time handling uses `HS-TIME-1`: canonical UTC timestamps, inclusive-start/exclusive-end valid intervals, and the central null-bound registry. Source evidence outside the requested valid time must not satisfy dependent domain facts or gates. Stale/expired review, artifact, terms, authority, payroll, or relationship evidence remains visible for history but must not satisfy current readiness. Null valid bounds mean only what the fact-kind registry permits; unknown/unresolved nulls never satisfy dependent use. Valid-time, source-event-time, and ingestion-time mismatches must be independently probed.

## 8. Capability classes

| Capability class | Meaning | Permitted use |
|---|---|---|
| `unavailable` | No source capability exists | Explicit unavailable state only |
| `manual_csv` | Manual/CSV evidence import | Synthetic/internal analysis or governed evidence intake with explicit provenance |
| `synthetic_mock` | Mock adapter or fixture-generated record | Tests and synthetic analysis only |
| `sandbox_read_only` | External sandbox read-only evidence | Nonproduction validation; still not operational truth |
| `live_read_only` | Future live read-only source observation | Observed evidence only after separate security/compliance/CTO activation approval; no write-back |

No capability class authorizes production write-back. Existing production-writeback-disabled controls must not be weakened.

## 9. Security, privacy, and evidence handling

1. Secrets remain server-side references; source rows never contain credentials.
2. Sensitive identifiers are minimized, hashed, or stored as restricted evidence references according to existing privacy controls.
3. Document payloads pass through existing document-object malware/storage/quarantine controls.
4. Tenant isolation is mandatory at envelope, batch, mapping, artifact reference, and canonical projection levels.
5. Source rows and mapping decisions emit audit lineage. Security-sensitive access to raw payloads remains restricted.
6. Synthetic records must use synthetic-only identities and must not use production-shaped emails, real tax IDs, or confidential fixture values.

## 10. Interaction with dimension snapshots and activation gates

Source envelopes are inputs to canonical domain facts. The `DimensionSnapshotResolver` consumes projected facts, not raw source rows directly. The resolver must preserve:

- source lineage for every projected fact;
- unresolved mapping states;
- valid-time/source-time/observation-time distinctions;
- correction and supersession lineage;
- tri-state relationship/evidence states;
- exact artifact kind/version/hash/canonical serialization.

`source_observed_existence` may be marked only when the source envelope is valid within scope. `synthetic_internal_analysis` may use clearly synthetic/unresolved-labeled data. All contract generation, signature, payroll, settlement posting, external operations, and termination/suspension/correction gates remain owned by their respective control planes.

## 11. Validation contract

`G1-DOM-05` is not acceptable unless all of the following are true:

1. Replaying the same envelope is idempotent and produces no duplicate canonical fact or financial effect.
2. Same identity with a changed payload hash is flagged as conflict/correction rather than silently overwritten.
3. Corrections preserve prior observation lineage and create forward-only supersession.
4. Ambiguous worker/party/VIN/payer mappings remain unresolved and visible.
5. Two tenants with identical external IDs produce independent mappings and canonical records.
6. Payroll evidence never projects as contractor settlement; contractor settlement evidence never projects as payroll wages.
7. Observed 1099 evidence never becomes legal classification or activation permission.
8. Explicit false/zero/empty related-party facts without evidence source/date/document remain unknown and fail closed.
9. Artifact kind/version/hash/canonical serialization mismatches fail closed; signed/generated/financing/matrix artifacts are not accepted as classification review artifacts.
10. Batch control-total mismatch blocks affected projection.
11. Synthetic/mock records are visibly synthetic and cannot masquerade as live external evidence.
12. No production write-back path is created or enabled.
13. No confidential V4/V5 fixture values or production-shaped sensitive identifiers enter repository fixtures.
14. Domain snapshots preserve unknown/conflicted states rather than defaulting them.
15. `G1-SRC-REVIEW-ARTIFACT-TYPE-SEPARATION`: typed review/immutable artifact separation, controlled vocabularies, reviewer authority/scope/validity, and wrong-kind/reviewerless/hash-mismatch fail-closed behavior are proven.
16. `G1-SRC-CANONICAL-HASH-GRAMMAR`: payload and batch control-total hashes are independently recomputed under `HS-CANON-JSON-1`; malformed, unsupported, mismatched, wrongly ordered, or metadata-incomplete forms fail closed.
17. `G1-SRC-VALID-TIME-SCOPE`: null, stale, out-of-range, wrong-scope, source-event/ingestion mismatch, and open-ended-vs-unknown cases remain unresolved or blocked and never satisfy dependent facts or gates.
18. `G1-SRC-EXACT-UNITS`: exact integer-minor-unit money with explicit controlled currency, no floating/unitless money, exact measurement units/scale, and null-as-unknown behavior are proven across payroll, cost coverage, correction, and replay paths.
19. `G1-SRC-CORRECTION-CONGRUENCE`: envelope/payload correction references agree, resolve exactly once, preserve lineage, and fail closed on dangling, cross-tenant, wrong-entity, cyclic, duplicate, or conflicting references.
20. Source-key normalization version/profile, provider key rotation/reuse/retirement, and cross-key identity-resolution separation conform to `HS-SRCKEY-NORM-1`.
21. `G1-CANONICAL-OBJECT-SUCCESSION-CONGRUENCE`: source, immutable-artifact, review-artifact, correction, and supersession references use successor `*RefV2` interfaces with tenant, controlled typing, normalization, revision, digest, valid-time, vocabulary, and policy identity; legacy v0.3 references adapt only losslessly or fail closed.
22. `G1-CONTROLLED-VOCABULARY-USE-CONGRUENCE`: payload controlled values match the exact v2 registry, legacy mappings are lossless/fail-closed, schema-native enumerations stay within the declared boundary, and no parallel raw-string vocabulary survives.
23. `G1-RELATIONSHIP-EVIDENCE-DERIVATION-LINEAGE`: external relationship evidence constructs exact asserted-evidence objects with revision/correction/payload lineage before derivation; derivation consumes only those typed inputs and binds exact policy identity.

## 12. Open decisions requiring disposition

Before implementation, the CTO/architecture owner must disposition:

1. whether hybrid source envelopes extend existing `integration_import_rows`/`integration_entity_mappings` physically or use narrow additive companion tables keyed back to them;
2. exact `sourceObjectType` vocabulary and ownership for payroll/pay-plan/worker/asset/authority/relationship evidence;
3. which manual CSV schemas are authoritative for initial synthetic payroll/pay-plan imports;
4. how raw payload/evidence document references interoperate with existing document-object malware/quarantine controls;
5. exact mapping-approval authority and whether existing integration review queues can carry hybrid unresolved states;
6. which control-total windows are required for payroll and cost-coverage reconciliation;
7. migration numbering/order after the freeze, assigned only by the migration steward;
8. ownership and final storage/versioning mechanism for controlled vocabularies, normalization profiles, valid-time null-bound registry extensions, and exact-unit registries.

## 13. Explicit non-goals

This contract does not authorize or design:

- live payroll, TMS, ELD, accounting, fuel, maintenance, provider, contract, or signature write-back;
- payroll execution or creation of a payroll system of record;
- settlement/escrow posting changes or a parallel finance engine;
- contract generation, signature execution, worker classification, employment decisions, or operational activation;
- copying confidential fixture values into the repository;
- automatic party/worker/equipment matching by names or weak identifiers;
- use of AI/internal review as a substitute for counsel, CPA/payroll, or qualified classification review.
