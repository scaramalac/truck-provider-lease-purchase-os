# Hybrid Operating Model Canonical Entity Contract

**Status:** G1 design contract, v0.7 — queued off-integration hardening candidate responsive to Compliance DS4-R1 through DS4-R4 and controlled-value packaging boundaries.
**Date:** 2026-12-18 UTC
**Lane:** software-factory / domain architecture
**Controlling domain contract:** `docs/HYBRID_OPERATING_MODEL_DOMAIN_CONTRACT.md` v0.3 candidate
**Related companion contracts:** `docs/HYBRID_OPERATING_MODEL_SOURCE_CONTRACT.md` v0.7 hardening candidate; `docs/HYBRID_OPERATING_MODEL_SNAPSHOT_RESOLVER_CONTRACT.md` v0.7 hardening candidate
**Shared grammar:** this v0.7 candidate composes `docs/HYBRID_OPERATING_MODEL_CANONICAL_GRAMMAR_CONTRACT.md` v0.6 for canonical serialization/hash, time/overlap, canonical identity/source-key normalization, exact controlled vocabulary registry, structured scope references, provenance/access/audit/retention, exact units, artifact necessity, controlled-value packaging boundaries, and asserted-vs-derived relationship grammar.
**Binding posture:** design-only. This document authorizes no schema migration, database DDL, product-code implementation, resolver implementation, production activation, payroll execution, settlement posting, contract generation, worker classification, employment decision, money movement, or live external adapter write.
**Candidate relationship:** additive companion candidate. It does not amend the exact Compliance-reviewed v0.3 domain-contract/implementation-plan artifacts; adoption requires its own CTO/architecture and Compliance review under the current freeze/batch posture.

## 0. Purpose

The v0.3 domain contract defines canonical dimensions and logical object shapes. This companion defines the entity-topology contract those objects must satisfy when implemented: identity, tenancy, relationships, cardinality, temporal overlap, lifecycle, source mapping, correction lineage, artifact binding, and prohibited joins.

The purpose is not to choose final table names or migration ordering. It is to prevent schema or type implementation from collapsing legally distinct people, businesses, arrangements, equipment facts, evidence artifacts, and activation decisions into ambiguous convenience rows.

## 1. Entity architecture canon

1. **Canonical IDs are opaque and tenant-scoped.** External provider IDs, names, tax identifiers, emails, VIN fragments, and display labels are never canonical primary identity.
2. **Existing systems of record remain authoritative.** Existing `legal_entities`, `contractors`, `performance_drivers`, `equipment_units`, `program_options`, contract, settlement, evidence, and integration tables are not rewritten by this contract. Canonical entities may reference or adapt them only through reviewed compatibility paths.
3. **No unsafe polymorphic identity.** A party reference must be typed and tenant-aware. Contractor businesses and human workers are not interchangeable merely because both are “parties.”
4. **Every cross-reference carries tenant discipline.** Composite tenant-aware foreign keys or equivalent structural controls are required when physically implemented. Cross-tenant references fail closed.
5. **Evidence and facts are versioned.** Evidence-bearing facts carry valid time, observation time, source lineage, revision, correction/supersession lineage, provenance/sensitivity, exact `ControlledVocabularyUse` registry version/canonical JSON digest, and exact artifact identity determined by the artifact-requirement matrix.
6. **Forward-only correction.** Corrections add new revisions/facts linked to exact predecessors. They never mutate signed artifacts, posted financial records, historical observations, or prior snapshot lineage.
7. **Unknown is first-class.** Missing relationship, classification, payer, jurisdiction, compensation, ownership/control, authority, or artifact facts remain unknown/materially incomplete. They are not false, zero, independent, approved, or ready.
8. **No activation boolean.** Source observation, synthetic analysis, contract generation, signing, payroll, settlement posting, external operations, termination, suspension, and correction transitions are separate gate decisions owned by separate control planes.
8A. **Canonical object succession is exact.** Operating arrangements, worker engagements, asset arrangements, program enrollments, party capacity/role occupancy records, asserted relationship evidence, gate decisions, and canonical party objects all carry `CanonicalObjectIdentityV2` or exact successor identity. They are never keyed by display names, mutable foreign convenience IDs, unversioned external IDs, or legacy object references alone.
9. **Artifact identity and necessity are exact.** Artifact references require kind, ID, version, lowercase SHA-256 hash, canonical serialization, structured scope, valid time, and supersession lineage. Whether an artifact is required, optional, or forbidden is determined by the exact machine-readable `artifactRequirementMatrix` in governance policy registry `HS-GOV-POLICY-REG-2026-12-18.v3` (canonical LF SHA-256 `b23907b74ba0b5982220444ffca476e2f87fa98baf90fa2d3639e1f97ab9d637`, canonical JSON SHA-256 `34970de392ac0271f7edaf23c9737247cdb551e5d8915f4cf40429607e30e3d4`) for the exact fact/edge/use — never by vague “where applicable” wording or a floating document table. Mutable labels and untyped IDs are insufficient.
10. **No blanket backfill.** Existing rows must not be backfilled into observed-1099, independent-contractor, W-2, related-party independence, or classification-review states without row-level scoped evidence.

## 2. Logical topology

```text
LegalEntity / existing party-bearing rows
        │
        ▼
DomainParty ── subject of ── OperatingArrangement ── enrolled under ── ProgramEnrollment
    │                                │                                      │
    │                                ├─ linked to ── WorkerEngagement       └─ exact VersionedTermsRef
    │                                │                                      │
    │                                └─ linked to ── AssetArrangement ───────┘
    │                                                    │
    ├─ worker/engaging parties ── WorkerEngagement       └─ exact equipment-unit reference
    │
    ├─ subject/related/through parties ── PartyRelationshipEvidence
    │
    └─ reviewer/authority parties ── ImmutableArtifactRefV2 / ReviewArtifactRefV2

OperatingArrangement / WorkerEngagement / AssetArrangement
        ├─ consume ── Classification/evidence/approval artifacts
        ├─ consume ── ContractCanonReadiness projection
        ├─ consume ── ActivationGateDecision records from owning control planes
        └─ project into ── immutable/regenerable DimensionSnapshot projections
```

This is logical topology, not physical join-table design. `DimensionSnapshot` is a derivation/projection, not the system of record for arrangement facts.

## 2.1 Hardened composition and overlap grammar

This v0.7 contract is implementable only as part of the mutually dependent hardened candidate set: source envelope v0.7, snapshot resolver v0.7, and shared canonical grammar v0.6. Exact reviewed candidate SHAs must be pinned in adoption lane evidence; implementation must not use floating branch state or mix prior companion semantics.

Pinned upstream companion candidates for this v0.7 entity contract: shared grammar canonical LF SHA-256 `c3eb80404e224e8175270e3f2f0ba5fe7dfea53d536baa71b43a85225fda98cd`; source-envelope v0.7 canonical LF SHA-256 `508ad7b97c5001983bc62ada108f90da07c9ab3c8d04da782ba25d7299c056f9`; controlled-vocabulary registry canonical LF SHA-256 `86bbfa4dc9bf6100729d634df137f751ec88208fd109f6524846462693007467` and canonical JSON SHA-256 `2ed6ea650903c12b4f10ea6304d4f65abafa353e28d13433a0aa84afb8216d98`; governance-policy registry canonical LF SHA-256 `b23907b74ba0b5982220444ffca476e2f87fa98baf90fa2d3639e1f97ab9d637` and canonical JSON SHA-256 `34970de392ac0271f7edaf23c9737247cdb551e5d8915f4cf40429607e30e3d4`. The snapshot resolver is downstream of this entity contract and must pin this entity revision rather than the reverse.

Temporal/overlap evaluation uses `HS-TIME-1`: canonical UTC timestamps, inclusive start/exclusive end, exact null-bound registry entries, no implicit session-local ordering, and deterministic layer/scope keys. Every `scopeRef` in overlap comparison, capacity assignment, role occupancy, artifact necessity, and relationship evidence uses structured `HS-SCOPE-1` targets; free-text/display/external-ID scope values are invalid canonical identity. The controlled layer vocabulary includes at least `business_arrangement`, `worker_engagement`, `asset_title`, `asset_possession_control`, `asset_lease`, `asset_lien`, `operating_authority`, `program_enrollment`, `party_relationship`, `capacity_assignment`, `gate_decision`, and `derived_relationship_projection`. Overlap comparison uses the exact tuple `(organizationId, layer, scopeRef, validInterval)` plus any fact-specific discriminating keys declared by the matrix. Different layers may overlap truthfully; same layer/scope overlaps conflict unless exact supersession resolves them. Layer/scope values are controlled, not free text.

## 3. Party identity contract

### 3.1 Canonical party

A canonical party represents one intrinsic real-world person, business organization, legal entity, external organization, or unresolved-intrinsic party within one tenant. Required logical identity:

- tenant-scoped opaque `partyId`;
- intrinsic `partyKind` (`person`, `business_organization`, `legal_entity`, `external_organization`, or `unresolved_intrinsic`) that does not collapse a human worker into a contractor business and never forces a guessed person/organization kind before evidence exists;
- one or more governed `PartyCapacityAssignment` records describing the capacities in which the party participates (`carrier_legal_entity`, `equipment_owner_legal_entity`, `contractor_business_principal`, `worker_person`, `external_provider`, `reviewer_or_authority`, or `unresolved_capacity`);
- compatibility projection to the v0.3 `PartyType` only where a single dominant capacity is unambiguous; this projection is never the sole authority for role/capacity reasoning;
- display/reference metadata clearly separated from identity evidence;
- optional typed links to existing system-of-record rows;
- source identity lineage for externally sourced parties.

Every canonical object is a versioned object under `HS-ID-SUCC-1`. Its `CanonicalObjectIdentityV2` carries object kind, canonical ID, exact object revision, correction-chain identity, non-recursive correction predecessor or null, and object digest. Display/reference metadata, mutable convenience labels, and compatibility projections never participate in identity.

```ts
interface CanonicalParty {
  objectIdentity: CanonicalObjectIdentityV2;
  organizationId: string;
  partyKind: ControlledPartyIntrinsicKind;
  displayName: string | null;
  identityEvidenceRefs: ImmutableArtifactRefV2[];
  sourceLineage: SourceObjectRefV2[];
  adaptationPolicyUse: GovernancePolicyUse;
  vocabularyUse: ControlledVocabularyUse;
  validFrom: string | null;
  validThrough: string | null;
}
```

`CanonicalParty.objectIdentity.objectKind` must be `party`; `organizationId` must equal the object identity tenant. Corrections, merges, and splits create successor revisions/objects with exact before/after lineage and never mutate historical bytes. Lossless legacy v0.3 adaptation preserves raw source evidence while assigning controlled intrinsic kind/capacity only under exact evidence and the machine-readable row-adaptation matrix; unresolved cases remain `unresolved_intrinsic` and fail dependent use closed.

```ts
interface PartyCapacityAssignment {
  organizationId: string;
  partyId: string;
  capacity: ControlledPartyCapacity;
  scopeRef: ControlledScopeRef | null;
  validFrom: string | null;
  validThrough: string | null;
  provenanceClass: EvidenceProvenanceClass;
  sensitivityClass: EvidenceSensitivityClass;
  vocabularyUse: ControlledVocabularyUse;
  evidenceDocumentRef: ImmutableArtifactRefV2 | null;
  sourceLineage: SourceObjectRefV2[];
  correctionChainId: string;
}

interface PartyRoleOccupancy {
  organizationId: string;
  partyId: string;
  capacity: ControlledPartyCapacity;
  organizationContextPartyId: string;
  overlapRole: ControlledOverlapRole;
  scopeRef: ControlledScopeRef | null;
  validFrom: string | null;
  validThrough: string | null;
  vocabularyUse: ControlledVocabularyUse;
  evidenceDocumentRef: ImmutableArtifactRefV2 | null;
  sensitivityClass: EvidenceSensitivityClass;
  sourceLineage: SourceObjectRefV2[];
}
```

Capacity rules:

1. One canonical party may simultaneously hold multiple capacities. Capacity multiplicity is represented by multiple capacity assignments, never by duplicate pseudo-parties.
2. A human worker remains intrinsically a person even when employed by, owning, controlling, or guaranteeing a contractor business. A contractor business remains an organization even when its principal personally performs work.
3. Role overlap is evidenced through `PartyRoleOccupancy` rows referencing canonical parties and controlled overlap-role values. It is not flattened into party type, classification, independence, or operating model.
4. The same principal serving multiple capacities in one arrangement is represented by one canonical party plus multiple capacity/role occupancy rows. Direct subject/related relationship edges still require distinct parties; implementation must not manufacture duplicate parties to express self-dealing.
5. Self-dealing/common-principal risk is represented through explicit role occupancy and relationship evidence among the distinct legal organizations involved. It remains independent evidence and never becomes automatic approval/disapproval.
6. Party type/capacity compatibility is a validation constraint for specific topology rows, not a substitute for worker classification, payer, independence, or control evidence.

Intrinsic-kind rules:

1. `unresolved_intrinsic` is a first-class canonical state when evidence establishes that a party exists but not whether it is a person or organization kind. It is not a capacity, not a pseudo-party, and not a license to duplicate the party.
2. Canonical-party creation may occur with `unresolved_intrinsic` only when the source evidence is preserved, the unresolved state is blocking for dependent classification/independence/activation uses, and the party remains quarantined from topology rows that require a specific intrinsic kind.
3. Promotion to `person` requires evidence sufficient to distinguish a natural person from an organization: government/payroll/worker evidence, signed personal capacity evidence, or other controlled evidence defined by the adaptation matrix. Display name or first/last-name shape is insufficient.
4. Promotion to `business_organization`, `legal_entity`, or `external_organization` requires evidence of organizational existence/form or external institutional role as defined by the adaptation matrix. Corporate suffixes, email domains, or provider labels are hints only.
5. Intrinsic-kind correction/promotion is forward-only lineage with actor/authority/evidence/audit references. It never rewrites prior unresolved evidence or makes prior unknown-dependent uses retroactively valid.
6. Capacity multiplicity must not be used as a workaround for unknown intrinsic identity. A party cannot acquire `worker_person` capacity-dependent use while intrinsic kind remains unresolved; the capacity row may exist only as unresolved/quarantined evidence.
7. Machine-visible failure semantics use the controlled reason codes `party_kind_unresolved`, `party_kind_promotion_evidence_missing`, and `adaptation_matrix_conflict`. These states are never rewritten into false independence, false classification, personhood, organizational status, readiness, or activation eligibility.

### 3.2 Existing-row adaptation

Typed links may reference existing rows only under the exact machine-readable `rowAdaptationMatrix` member of governance policy registry `HS-GOV-POLICY-REG-2026-12-18.v3` (matrix version `G1-ROW-ADAPT-2026-12-18.v2`, canonical LF SHA-256 `b23907b74ba0b5982220444ffca476e2f87fa98baf90fa2d3639e1f97ab9d637`, canonical JSON SHA-256 `34970de392ac0271f7edaf23c9737247cdb551e5d8915f4cf40429607e30e3d4`). “Semantically correct” is not discretionary implementation wording: each row type has explicit evidence, authority, conflict behavior, and prohibited inference. The Markdown table below is a nonauthoritative explanatory excerpt, not a complete rendering; direct contradiction with the machine-readable matrix is a design defect and fails closed.

| Existing/source row type | Allowed canonical use | Required evidence before adaptation | Deciding authority | Conflict behavior | Prohibited inference |
|---|---|---|---|---|---|
| `legal_entities` carrier/legal-entity row | `legal_entity` intrinsic party plus `carrier_legal_entity` capacity where row scope matches | tenant row identity, legal-entity type/status evidence, exact source lineage | domain control plane with compliance review where legally material | conflicting legal-entity status/type leaves capacity unresolved; no overwrite | carrier status never implies employer/payer/classification |
| `legal_entities` equipment-owner row | `legal_entity` intrinsic party plus `equipment_owner_legal_entity` capacity | equipment/title/ownership evidence linked to exact legal entity | domain control plane | competing owner rows remain conflicted until governed correction | ownership never implies worker status or operating authority |
| `contractors` row | `business_organization` or `legal_entity` intrinsic party plus contractor-business capacity linkage, only as evidenced | contractor row tenant/status/source lineage plus evidence that the row represents an organization | domain control plane | person-shaped contractor evidence does not convert row to person; conflict quarantines | contractor row is never the human worker by itself |
| `performance_drivers` row | `person` intrinsic party plus `worker_person` capacity only where evidence establishes the row represents a natural person worker | worker/payroll/operational evidence establishing natural-person subject; exact tenant row/source lineage | domain control plane; payroll/compliance authority for payroll evidence | ambiguous organization/person evidence leaves intrinsic kind unresolved and blocks dependent use | driver label never implies W-2/1099 classification, payer, or employment status |
| external provider/integration mapping row | `external_organization` or `unresolved_intrinsic` party plus `external_provider` capacity | provider source object type/key, source-system evidence, mapping approval | source-integration control plane | duplicate/reused keys remain mapping conflict; no merge by similarity | provider identity never implies reviewer authority or approval competence |
| `equipment_units` row | equipment subject reference, never a party | exact tenant equipment identity/source lineage | domain control plane | VIN/equipment conflicts quarantine subject mapping | equipment identity never implies party identity, ownership, classification, or operating model |
| `program_options`/program configuration row | program/terms subject reference, never a party | exact immutable/versioned program key/reference | domain control plane | version conflict fails closed | current defaults never rewrite historical signed/approved terms |
| contract/document/evidence row | artifact/evidence reference, never intrinsic party kind evidence unless its controlled content establishes identity | exact artifact kind/version/hash/scope/valid time/source lineage | compliance/legal control plane for legally significant evidence | hash/kind/scope/tenant mismatch fails closed | artifact existence never implies approval, consent, classification, activation, or party kind |
| manual/source party evidence with no existing row | canonical party may be created as person/organization only when promotion evidence exists; otherwise `unresolved_intrinsic` | controlled promotion evidence plus source lineage | domain control plane with compliance review for sensitive/legally material cases | insufficient evidence preserves unresolved intrinsic state | names, email domains, phone/address, tax-ID fragments, or provider labels never establish intrinsic kind by themselves |

Matrix rules:

1. Adaptation decisions are versioned evidence facts with actor/authority/purpose/time, exact source lineage, before/after adaptation state, reason codes, and audit lineage.
2. Unknown/unresolved rows must remain unresolved rather than be guessed. Dependent classification, independence, readiness, activation, payroll, settlement, contract, and signing uses fail closed while intrinsic kind or adaptation is unresolved.
3. No blanket backfill is permitted. Existing rows are adapted only when row-level evidence satisfies the matrix.
4. Compatibility projection to the v0.3 `PartyType` is a derived convenience projection only where a single dominant capacity is unambiguous; it is never authority for intrinsic kind, role overlap, classification, payer, independence, or activation.
5. Matrix changes require a new governance-policy registry artifact/version/digest, owning-control-plane approval, migration/restatement disposition, and exact downstream digest/review lineage. Adaptation decisions must carry exact `GovernancePolicyUse` identity.

### 3.3 Party uniqueness and merging

1. One canonical party should represent one real-world party per tenant, but duplicate prevention must use governed evidence, not name similarity.
2. A source-key mapping may resolve to at most one active canonical party for its exact tenant/source/entity/external-ID/revision scope.
3. One canonical party may have multiple external source identities only through explicit mapping evidence.
4. Party merges/splits are governed corrections with exact before/after canonical IDs, effective/observation time, actor/authority, reason codes, evidence/artifact lineage, audit-event reference, digest-relevant source lineage, and forward-only supersession. They are never silent edits. Merge/split evidence is itself sensitive relationship/identity evidence and must preserve both predecessor and successor visibility for replay.
5. Cross-tenant parties are independent even if they represent the same real-world organization or share external IDs.
6. No implementation may infer party identity from display name, email domain, phone, address, VIN, or tax-identifier fragments alone.

## 4. Operating arrangement topology

An `OperatingArrangement` links exactly one carrier legal entity and exactly one subject party for an effective-dated business arrangement.

### 4.1 Required relationships

| Relationship | Cardinality | Rule |
|---|---:|---|
| tenant/organization | exactly one | Mandatory and enforced |
| carrier legal entity | exactly one | Must be tenant-consistent |
| subject party | exactly one | Party type must be compatible with operating model |
| LP program enrollment | zero or one active per effective scope | Required for LP arrangements; forbidden to invent for non-LP arrangements |
| worker engagements | zero or many | Engagement relationships are independent; absence does not mean no worker exists |
| asset arrangements | zero or many | Equipment facts are independent; absence remains unknown/incomplete where required |
| review artifacts | zero or many | Exact immutable/review artifact identity only |
| source lineage | one or more for externally sourced rows | Manual/internal rows need explicit provenance too |

### 4.2 Operating-model compatibility

1. LP arrangements require contractor-business subject semantics and versioned LP program enrollment.
2. Managed owner-operator arrangements require documented carrier/equipment arrangement evidence before any activation gate can even be evaluated as eligible.
3. Company-fleet arrangements may involve W-2 payroll workers or observed external engagements, but company-truck observed-1099 remains high-risk and blocked for new activation pending qualified review.
4. Compensation channel must be compatible with worker engagement/payroll/settlement facts. W-2 wages never use contractor settlement; contractor settlement never represents W-2 wages.

### 4.3 Arrangement overlap

Overlapping effective ranges are evaluated only through the controlled `(layer, scopeRef, validInterval)` tuple under `HS-TIME-1`. Distinct layers may overlap truthfully. Same-layer/same-scope overlaps conflict unless exact correction/supersession lineage resolves them or the overlap matrix expressly permits multiplicity for that layer. Boundary touching uses inclusive-start/exclusive-end semantics. Null/open-ended bounds use only the central registry semantics. The resolver must not choose the newest or most-specific row by implicit ordering, creation order, array position, or display specificity.

## 5. Worker engagement topology

A `WorkerEngagement` links exactly one worker party and exactly one engaging party for an effective-dated worker relationship. It may optionally link to one related operating arrangement when that linkage is evidenced.

### 5.1 Required relationships

| Relationship | Cardinality | Rule |
|---|---:|---|
| tenant/organization | exactly one | Mandatory and enforced |
| worker party | exactly one | Must be worker-person compatible |
| engaging party | exactly one | Must be evidenced; carrier is not assumed |
| related operating arrangement | zero or one | Optional and evidence-bound; ambiguity remains unresolved |
| payer legal entity | zero or one | Null/unknown is not carrier default |
| compensation version | zero or one exact versioned terms reference | Required when compensation method resolution depends on terms |
| classification review artifact | zero or one current scoped artifact reference | Must be exact review/approval artifact, never signed/generated/financing artifact substitution |
| source lineage | one or more for externally sourced rows | Required for imported evidence |

### 5.2 Engagement overlap

A worker may have multiple simultaneous engagements in reality. Implementation must represent them distinctly with canonical worker/engaging parties and controlled scope/layer keys. Overlapping engagements are conflict only when they assert incompatible facts for the same controlled layer/scope/valid interval; otherwise they remain separately labeled rows. Contractor-business employees are not carrier employees merely because they operate in the carrier network.

### 5.3 Classification review binding

`approved_within_scope` representation requires all of the following:

1. exact review/approval artifact kind;
2. artifact ID/version/hash/canonical serialization;
3. reviewer identity and non-unknown authority class;
4. factual/arrangement/jurisdiction scope sufficient for the use;
5. valid time covering the requested use time;
6. supersession lineage that has not been replaced;
7. no hash/kind/scope/tenant mismatch.

Missing any item fails closed. Artifact existence never authorizes generation, signing, payroll, settlement, external operations, or termination/correction transitions.

## 6. Asset arrangement topology

An `AssetArrangement` links exactly one equipment unit to effective-dated ownership/control/use facts.

### 6.1 Required relationships

| Relationship | Cardinality | Rule |
|---|---:|---|
| tenant/organization | exactly one | Mandatory and enforced |
| equipment unit | exactly one | Existing equipment identity remains authoritative |
| title owner party | zero or one | Null means unknown/not evidenced, not ownerless |
| possession/control party | zero or one | Distinct from title owner |
| lessee party | zero or one | Distinct fact |
| lessor party | zero or one | Distinct fact |
| lienholder party | zero or one | Distinct fact |
| operating authority party | zero or one | Distinct fact |
| related operating arrangement | zero or one | Evidence-bound; ambiguity unresolved |

### 6.2 Asset overlap and layering

Title, lease, possession/control, lien, and operating-authority facts are distinct controlled layers and may legitimately overlap across parties and time. Overlapping assertions within the same fact layer and structured scope conflict unless exact correction/supersession lineage resolves them or the controlled overlap matrix expressly permits multiple lienholders/authority holders for that scope. Existing equipment-assignment overlap protections must not be weakened.

### 6.3 Prohibited derivations

- Possession/control never implies ownership.
- Ownership never implies worker classification.
- Equipment use model never implies operating model by itself.
- Authority party never implies payer or employer.
- VIN or equipment-unit similarity never resolves external identity without exact mapping evidence.

## 7. Program enrollment and terms topology

A `ProgramEnrollment` links an operating arrangement to exact immutable/versioned program or pay terms.

Rules:

1. LP enrollments reference existing LP program configuration/version lineage by exact key/reference rather than replacing legacy enums or terms.
2. Managed owner-operator modeled economics use explicitly approved versioned terms only.
3. Terms versions are immutable. Corrections create new versions and forward-only enrollment lineage.
4. Enrollment overlap in the same controlled arrangement/terms layer/scope is conflict unless one version explicitly supersedes the other with exact valid-time boundaries under `HS-TIME-1`.
5. Approval status is terms approval only; it is not worker classification, contract generation, payroll, settlement, or activation approval.

## 8. Party relationship evidence topology

`AssertedPartyRelationshipEvidence` is a directional scoped asserted-evidence object between exactly one distinct subject party and exactly one distinct related party, with optional intermediary/through party and chain parent. It records only what the underlying evidence asserts. Derived control/independence conclusions are separate `DerivedRelationshipFact` projections under `HS-REL-DERIVE-1` and must never be written back as asserted evidence. The canonical asserted object is exactly `AssertedPartyRelationshipEvidence` under `HS-REL-EVIDENCE-1`; legacy v0.3 `PartyRelationshipEvidence` is immutable historical context and may be adapted only through lossless controlled-vocabulary/object-reference mapping evidence.

### 8.1 Required relationships

| Relationship | Cardinality | Rule |
|---|---:|---|
| tenant/organization | exactly one | Mandatory and enforced |
| subject party | exactly one | Must differ from related party for a direct evidence row |
| related party | exactly one | Must be explicit; unknown party is unresolved evidence state, not a wildcard |
| through party | zero or one | Required when the evidence represents an indirect/intermediary chain segment that names one |
| chain parent evidence | zero or one | Must be same tenant and exact prior chain segment |
| evidence document | zero or one logically, required for explicit negative facts | Exact `ImmutableArtifactRefV2` reference |
| review artifact | zero or one current scoped artifact | Exact `ReviewArtifactRefV2`; required exactly when representing review-dependent `verified_within_scope`/approved use; otherwise not required and never substitutable |

### 8.2 Relationship invariants

1. Direction is explicit. Reciprocal rows do not automatically mean the same fact.
2. Compatible reciprocal or independent evidence may corroborate; incompatible rows conflict.
3. Ownership basis points (`ownershipBasisPoints`) use exact integer basis points. Null is unknown, not zero. Zero is evidenced absence only when source/date/document lineage exists.
4. Empty overlap-role arrays are evidenced absence only when supported by evidence lineage; omission/unknown remains unknown.
5. Decision-independence facts remain separate for every registered `ControlledDecisionIndependenceScope`; the contract does not hard-code a parallel subset. Legacy four-scope evidence adapts only through exact registry mapping evidence.
6. Indirect chains must terminate, become unknown, or be marked conflicted. Circular/unresolvable chains fail closed rather than recurse indefinitely.
7. Missing required matrix party classes fail closed for dependent readiness.
8. `verified_within_scope` requires exact artifact/scope/valid-time/reviewer authority under the versioned artifact-requirement matrix; there is no discretionary applicability escape.
9. Asserted evidence objects and derived relationship facts must remain physically/logically distinguishable. Asserted inputs carry exact evidence ID/revision/correction-chain/payload SHA-256/source-object/artifact/review lineage. A derived fact carries exact derivation profile/version, governance-policy use, typed input hashes/digests, provenance, and output-inclusive derivation digest; neither can satisfy artifact requirements for the other.
10. Sensitive relationship facts carry provenance/sensitivity classes and purpose-limited access treatment.

## 8.3 Entity artifact requirement matrix

For implementation review, the entity layer must carry a versioned artifact necessity matrix keyed by exact row/fact class. Minimum canonical requirements:

| Row/fact class | Artifact posture |
|---|---|
| arrangement foundation evidence | immutable artifact required when externally sourced or review-dependent; manual/synthetic provenance must be explicit |
| worker-engagement foundation evidence | immutable artifact or governed manual-entry evidence required according to source authority; omission leaves facts unknown |
| compensation/version terms | exact immutable/versioned terms reference required when compensation resolution depends on terms |
| asset title/lease/possession/control/lien/authority affirmative fact | evidence/artifact lineage required by the fact matrix for dependent readiness |
| relationship affirmative fact | immutable evidence artifact or governed source evidence required; no inference from overlap alone |
| relationship explicit negative/zero/empty fact | evidence source, evidence date, and immutable document reference required |
| capacity/role occupancy fact | evidence artifact required for sensitive overlap or independence-dependent use |
| party merge/split correction | evidence artifact, actor/authority, audit, exact before/after lineage required |
| review-dependent verified/approved state | exact review artifact with reviewer identity/authority/scope/valid time/hash/supersession required |
| governed not-applicable state | controlled reason/authority/scope/time plus evidence artifact where the matrix requires it |
| classification review | exact review artifact; signed elections/generated/financing/matrix/template/gate/payroll/intake artifacts are forbidden substitutes |

Any use not listed must be added explicitly to the exact machine-readable artifact matrix before implementation. “Where applicable” is not an implementation-valid necessity rule. Matrix `factUse` keys are controlled `ControlledArtifactFactUseKey` values, and every key must resolve to exact controlled member dimensions/fact kinds/assertion keys through `factUseDefinitions`; unregistered or partially mapped fact/use membership fails closed.

## 9. Artifact and evidence reference topology

Artifact references are logical references, not artifact storage. Artifact bytes/metadata remain in governed artifact/evidence systems.

Rules:

1. Every successor reference uses `ImmutableArtifactRefV2` and carries tenant organization ID, controlled artifact kind, artifact ID, artifact version, lowercase SHA-256 hash, canonical serialization, registration digest, structured scope, valid time, supersession lineage, vocabulary use, policy use where applicable, and source references.
2. `ReviewArtifactRefV2` may be used only for controlled review/approval artifact kinds and must carry reviewer actor/authority plus structured factual/arrangement/jurisdiction scope and validity fields. It is never a generic artifact reference type.
3. Signed elections, generated documents, financing elections, related-party matrices, templates, gate evidence, payroll records, and management intake documents are not interchangeable with classification review artifacts.
4. Artifact substitution or canonical serialization change creates a new artifact version/hash and visible lineage. Mutating bytes under an existing reference is tamper evidence and fails closed.
5. Artifact references are tenant-scoped. Cross-tenant artifact references are invalid even if artifact IDs match. Legacy v0.3 artifact/reference objects are not successor types; lossless adaptation must construct exact `*RefV2` objects or fail closed.

## 10. Activation-gate and readiness topology

`ActivationGateDecision` records are projections/records of decisions owned by independent control planes. `ContractCanonReadiness` is a nullable projection owned by the compliance-controlled contract-canon path or narrow approved adapter.

Topology rules:

1. Gate decisions may reference an arrangement, engagement, asset arrangement, artifact, or exact scoped subject, but scope must be explicit.
2. Every decision carries tenant, jurisdiction scope, valid time, machine-readable required-evidence codes, exact evidence artifact lineage, owning authority, decision time, reason codes, and audit-event reference.
3. No table/entity may contain a single cross-gate activation boolean.
4. A decision valid for contract generation is not valid for signing, payroll, settlement posting, external operations, termination, suspension, or correction unless its own scope explicitly says so and the owning authority is correct.
5. `ContractCanonReadiness` must remain a projection of the compliance-controlled path. The hybrid entity layer must not derive package applicability, signed elections, financing election completeness, TP-LP-048 matrix completeness, related-party execution permission, signing blockers, or counsel/business approval independently.
6. Null/not-evaluated readiness means no readiness inference. It never means ready.

## 11. Source mapping topology

Every externally sourced canonical object requires source-key lineage:

`(organization_id, source_system, source_object_type, normalizationProfile, normalizationVersion, normalized_external_object_id, source_revision, sourceRevisionSemantics)`

Rules:

1. One active mapping per exact normalized source key scope.
2. Normalization uses the declared field-level profile/version under `HS-SRCKEY-NORM-1`; raw and normalized forms both remain visible where they differ. Unicode/case/whitespace treatment is never implicit.
3. Provider key-reuse/rotation/retirement semantics come from `SourceRevisionSemantics`; retired keys remain in lineage and reuse is conflict unless authoritative evidence establishes intended reuse.
4. Replay of the same normalized key/hash reconciles the same canonical object without duplicate economic/legal effects.
5. Same normalized key with changed payload hash is correction/conflict according to source-revision semantics, not silent overwrite.
6. Mapping approval is not contractor consent, worker classification, legal review, or activation approval.
7. Unresolved/proposed/rejected/conflicted mappings remain visible and quarantined from dependent canonical truth.
8. Cross-provider identity links require explicit evidence even when external IDs, normalized keys, names, or contact details match. Exact source-key idempotency is not cross-key real-world identity resolution.

## 12. Lifecycle and state-transition contract

Lifecycle states must remain evidence-bound and forward-only. Exact physical state machines are implementation decisions, but these logical constraints are canonical:

1. `draft` may move to synthetic/internal analysis only with explicit provenance.
2. `synthetic_active` or analytical visibility never implies external operational existence.
3. `observed_external` means source evidence exists; it does not imply activation.
4. `blocked_pending_review` is fail-closed and cannot be bypassed by domain completeness.
5. `suspended` and `terminated` are independent scoped lifecycle states; correction does not erase them.
6. Terminal/correction transitions require the owning termination/suspension/correction gate lineage for the exact transition scope; there is no discretionary applicability escape.
7. Status regression that would rewrite history is prohibited; use new effective-dated lineage.

## 12.1 Sensitive evidence access, audit, retention, and privacy lifecycle

Party identity, relationship, overlap-role, independence, classification-review, artifact, merge/split, and gate-lineage data are sensitive evidence classes under `HS-PROVENANCE-1`. Implementation must enforce tenant isolation plus actor/role/purpose authorization, minimum-necessary access, sensitive-field redaction/suppression where appropriate, and prevention of cross-purpose reuse. Decision/AI access is non-authoritative and cannot make legal, employment, payroll, settlement, contract, activation, or independence decisions.

Audit lineage is required for sensitive reads and all mutation/correction/merge/split/mapping-approval/lifecycle transitions. Audit records actor, authority, purpose, tenant, exact entity/edge/fact identity, lineage before/after references, evidence references, policy/grammar versions, and timestamp without logging secrets or unnecessary sensitive payload content.

Retention/legal hold/archive/deletion/privacy pressure/backup/restore/export follow `HS-PROVENANCE-1`. Immutable evidence under legal hold cannot be deleted or falsified; deletion/privacy pressure must not break required lineage or rewrite history. Synthetic/mock data remains visibly synthetic and cannot masquerade as live/reviewed evidence.

## 13. Physical implementation controls required later

If CTO/architecture approves implementation, physical design must preserve these controls:

- direct organization/tenant ID on every tenant-owned table or projection;
- tenant-aware composite foreign keys or equivalent structural enforcement;
- forced RLS consistent with neighboring domain tables;
- effective-range validity checks;
- immutable correction/supersession lineage for evidence/review facts;
- exact artifact kind/version/hash/canonical serialization constraints;
- non-null reviewer identity, non-unknown authority class, scope, and valid-time fields whenever verified/approved review use is represented;
- explicit negative/zero/empty relationship facts require evidence source/date/document lineage;
- constraints preventing payroll facts from being marked contractor settlement and vice versa;
- constraints preventing company-fleet observed-1099 activation without exact scoped qualified review and owning gate evidence;
- capacity/role occupancy separation that prevents party-type conflation and duplicate pseudo-parties;
- asserted relationship edges physically/logically separated from derived relationship projections;
- controlled layer/scope/temporal overlap uniqueness constraints under the central grammar;
- normalized source-key uniqueness including profile/version/revision semantics and key-reuse conflict controls;
- provenance/sensitivity/access purpose metadata preserved for sensitive evidence;
- immutable audit lineage for sensitive reads, corrections, merges/splits, mapping approvals, and lifecycle transitions;
- retention/legal-hold/privacy lifecycle controls consistent with immutable lineage;
- no alteration of settlement, escrow, ledger posting, purchase, legal-generation, or ancillary consent internals.

These are design constraints only. They do not authorize migration DDL or assign migration numbers.

## 14. Validation contract

Canonical entity implementation is not acceptable unless all of the following are true:

1. Cross-tenant party/arrangement/artifact/source references fail closed.
2. Contractor-business and worker-person parties cannot be substituted for each other.
3. Name/VIN/contact similarity does not merge parties, workers, equipment, or arrangements.
4. One exact source key cannot resolve to multiple active canonical objects; replay remains idempotent.
5. Corrections preserve prior lineage and create forward-only supersession.
6. LP arrangements require contractor-business subject semantics and exact LP program enrollment lineage.
7. Worker engagements preserve engaging party, payer, compensation method/version, jurisdiction, observed relationship, and classification review independently.
8. W-2/payroll and contractor-settlement channels cannot cross-post or cross-label.
9. Asset title/control/lessee/lessor/lienholder/authority facts remain independent.
10. Party relationship evidence preserves direction, through-party chain, tri-state facts, ownership basis points, overlap roles, and decision-independence scopes.
11. Evidenced absence requires evidence source/date/document lineage; omission remains unknown.
12. Wrong artifact kind/hash/version/scope/tenant/valid time fails closed.
13. No single cross-gate activation boolean exists.
14. `domain_complete` cannot be represented as contract, signing, payroll, settlement, external activation, or correction/termination readiness.
15. No blanket classification/relationship backfill is present.
16. Legacy LP rows and behavior remain unchanged except through reviewed read-only adapters.
17. `ENT-PARTY-ROLE-CAPACITY`: overlapping actor/entity roles are represented through canonical party identity plus capacity/role occupancy evidence; the same principal can hold multiple capacities without duplicate pseudo-parties, type conflation, or false independence/dependence inference.
18. `ENT-IDENTITY-SOURCEKEY-GRAMMAR`: canonical IDs, source-key normalization profiles/versions, key rotation/reuse, mapping correction, and merge/split evidence are exact and replay-safe.
19. `ENT-TEMPORAL-OVERLAP-GRAMMAR`: controlled layer/scope keys, boundary semantics, null/open-ended bounds, UTC normalization, overlap/conflict matrices, and evidence scope produce reproducible results.
20. `ENT-RELATIONSHIP-DERIVATION-LINEAGE`: asserted relationship evidence remains separate from derived control/independence projections; derivation versions/input lineage are visible and cannot masquerade as evidence.
21. `ENT-ARTIFACT-REQUIREMENT-MATRIX`: artifact/review necessity is determined by the exact versioned matrix for each fact/edge/use; vague applicability wording is absent and substitutions fail closed.
22. `ENT-EVIDENCE-ACCESS-RETENTION`: sensitive evidence access/audit/retention/legal-hold/privacy lifecycle is explicit, purpose-limited, and does not rewrite immutable lineage.
23. `G1-PARTY-KIND-UNKNOWN-ADAPTATION`: unknown intrinsic party kind cannot be falsified; promotion evidence, exact machine-readable adaptation matrix behavior, conflict handling, and dependent-use blocking are exact.
24. `G1-SCOPE-POLICY-ARTIFACT-IDENTITY`: row-adaptation and artifact-necessity decisions bind exact governance-policy registry artifact version and digests rather than floating inline tables.
25. `G1-SCOPE-REFERENCE-GRAMMAR`: capacity, role occupancy, overlap, artifact, gate, and relationship scopes use structured tenant-safe `HS-SCOPE-1` targets rather than display/free-text identity.
26. `G1-CANONICAL-OBJECT-SUCCESSION-CONGRUENCE`: canonical party, arrangement, engagement, asset, enrollment, capacity/occupancy, relationship-evidence, artifact, and gate objects carry exact successor identity/revision/correction/digest lineage; legacy references adapt losslessly or fail closed.
27. `G1-CONTROLLED-VOCABULARY-USE-CONGRUENCE`: entity controlled values use the exact v2 registry, legacy mappings are lossless/fail-closed, and no parallel hard-coded scope/relationship/artifact/review vocabularies survive.
28. `G1-RELATIONSHIP-EVIDENCE-DERIVATION-LINEAGE`: canonical asserted relationship evidence carries exact revision/correction/payload/source lineage and is the sole relationship-evidence input class for derivation.

## 15. Open decisions requiring disposition

Before implementation, CTO/architecture must disposition:

1. whether `DomainParty` is a physical supertype table, a typed read model, or a narrow compatibility registry;
2. exact physical table names and ownership boundaries;
3. which existing rows are systems of record for each party type;
4. precise overlap/uniqueness constraints for arrangements, engagements, and asset fact layers;
5. canonical lifecycle state-machine ownership;
6. immutable snapshot projection persistence policy;
7. migration ordering/numbering, assigned only by the migration steward after freeze sequencing;
8. final audit-event shapes for mapping approval, party merge/split, correction, and lifecycle transitions.

## 16. Explicit non-goals

This contract does not authorize or design:

- database DDL, migrations, ORM models, API routes, UI, or product implementation;
- destructive consolidation of existing contractor/driver/equipment/legal-entity tables;
- live payroll, settlement, accounting, TMS, ELD, fuel, maintenance, provider, contract, or signature integration;
- contract generation, signature execution, payroll execution, settlement posting, worker classification, employment decisions, external activation, or correction/termination execution;
- copying confidential oracle/fixture values into the repository;
- modification of exact v0.3-reviewed domain-contract or implementation-plan artifacts;
- automation that overrides Compliance, CTO, payroll, settlement, legal, migration-steward, or external-operations control planes.
