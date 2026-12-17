# Hybrid Operating Model Canonical Entity Contract

**Status:** G1 design contract, v0.1 — queued off-integration design candidate.
**Date:** 2026-12-17 UTC
**Lane:** software-factory / domain architecture
**Controlling domain contract:** `docs/HYBRID_OPERATING_MODEL_DOMAIN_CONTRACT.md` v0.3 candidate
**Related companion contracts:** `docs/HYBRID_OPERATING_MODEL_SOURCE_CONTRACT.md` v0.1 candidate; `docs/HYBRID_OPERATING_MODEL_SNAPSHOT_RESOLVER_CONTRACT.md` v0.1 candidate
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
5. **Evidence and facts are versioned.** Evidence-bearing facts carry valid time, observation time, source lineage, revision, correction/supersession lineage, and exact artifact identity where applicable.
6. **Forward-only correction.** Corrections add new revisions/facts linked to exact predecessors. They never mutate signed artifacts, posted financial records, historical observations, or prior snapshot lineage.
7. **Unknown is first-class.** Missing relationship, classification, payer, jurisdiction, compensation, ownership/control, authority, or artifact facts remain unknown/materially incomplete. They are not false, zero, independent, approved, or ready.
8. **No activation boolean.** Source observation, synthetic analysis, contract generation, signing, payroll, settlement posting, external operations, termination, suspension, and correction transitions are separate gate decisions owned by separate control planes.
9. **Artifact identity is exact.** Artifact references require kind, ID, version, lowercase SHA-256 hash, canonical serialization, scope where applicable, valid time where applicable, and supersession lineage. Mutable labels and untyped IDs are insufficient.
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
    └─ reviewer/authority parties ── ImmutableArtifactRef / ReviewArtifactRef

OperatingArrangement / WorkerEngagement / AssetArrangement
        ├─ consume ── Classification/evidence/approval artifacts
        ├─ consume ── ContractCanonReadiness projection
        ├─ consume ── ActivationGateDecision records from owning control planes
        └─ project into ── immutable/regenerable DimensionSnapshot projections
```

This is logical topology, not physical join-table design. `DimensionSnapshot` is a derivation/projection, not the system of record for arrangement facts.

## 3. Party identity contract

### 3.1 Canonical party

A canonical party represents one real-world person, business, legal entity, or external organization within one tenant. Required logical identity:

- tenant-scoped `partyId`;
- explicit `partyType` consistent with the v0.3 contract;
- display/reference metadata clearly separated from identity evidence;
- optional typed links to existing system-of-record rows;
- source identity lineage for externally sourced parties.

### 3.2 Existing-row adaptation

Typed links may reference existing rows as follows:

| Canonical party type | Possible existing system-of-record link | Constraint |
|---|---|---|
| carrier legal entity | `legal_entities` | Must remain tenant-consistent and legally scoped |
| equipment owner legal entity | `legal_entities` or external-only party | Equipment ownership does not imply employer/payer status |
| contractor business | `contractors` | Not interchangeable with a human driver |
| worker person | `performance_drivers` only where semantically correct, or external-only/manual party evidence | Driver operational labels are not classification facts |
| external provider | integration/source mapping or external-only party | Provider identity does not imply authority, review competence, or approval |
| unknown/unresolved | no forced link | Must remain unresolved rather than guessed |

### 3.3 Party uniqueness and merging

1. One canonical party should represent one real-world party per tenant, but duplicate prevention must use governed evidence, not name similarity.
2. A source-key mapping may resolve to at most one active canonical party for its exact tenant/source/entity/external-ID/revision scope.
3. One canonical party may have multiple external source identities only through explicit mapping evidence.
4. Party merges/splits are governed corrections with lineage, never silent edits.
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

Overlapping effective ranges are permitted only when they represent distinct explicitly labeled layers, such as a business arrangement and a separate worker engagement layer. Overlaps in the same layer are conflict/ambiguous unless supported by explicit scope evidence. The resolver must not choose the newest or most-specific row by implicit ordering.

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

A worker may have multiple simultaneous engagements in reality. Implementation must represent them distinctly. Overlapping engagements are conflict only when they assert incompatible facts for the same scope; otherwise they are separate layers and must remain separately labeled. Contractor-business employees are not carrier employees merely because they operate in the carrier network.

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

Title, lease, possession/control, lien, and operating-authority facts may legitimately overlap across parties and time. Overlapping assertions within the same fact layer and scope conflict unless exact correction/supersession lineage resolves them. Existing equipment-assignment overlap protections must not be weakened.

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
4. Enrollment overlap in the same arrangement/terms scope is conflict unless one version explicitly supersedes the other with valid-time boundaries.
5. Approval status is terms approval only; it is not worker classification, contract generation, payroll, settlement, or activation approval.

## 8. Party relationship evidence topology

`PartyRelationshipEvidence` is a directional scoped evidence edge between exactly one subject party and exactly one related party, with optional intermediary/through party and chain parent.

### 8.1 Required relationships

| Relationship | Cardinality | Rule |
|---|---:|---|
| tenant/organization | exactly one | Mandatory and enforced |
| subject party | exactly one | Must differ from related party for a direct evidence row |
| related party | exactly one | Must be explicit; unknown party is unresolved evidence state, not a wildcard |
| through party | zero or one | Required when the evidence represents an indirect/intermediary chain segment that names one |
| chain parent evidence | zero or one | Must be same tenant and exact prior chain segment |
| evidence document | zero or one logically, required for explicit negative facts | Exact immutable artifact reference |
| review artifact | zero or one current scoped artifact | Required for verified/approved use where review is semantically required |

### 8.2 Relationship invariants

1. Direction is explicit. Reciprocal rows do not automatically mean the same fact.
2. Compatible reciprocal or independent evidence may corroborate; incompatible rows conflict.
3. Ownership basis points (`ownershipBasisPoints`) use exact integer basis points. Null is unknown, not zero. Zero is evidenced absence only when source/date/document lineage exists.
4. Empty overlap-role arrays are evidenced absence only when supported by evidence lineage; omission/unknown remains unknown.
5. Decision-independence facts remain separate for leasing, pricing, credit, and disposition.
6. Indirect chains must terminate, become unknown, or be marked conflicted. Circular/unresolvable chains fail closed rather than recurse indefinitely.
7. Missing required matrix party classes fail closed for dependent readiness.
8. `verified_within_scope` requires exact artifact/scope/valid-time/reviewer authority where applicable.

## 9. Artifact and evidence reference topology

Artifact references are logical references, not artifact storage. Artifact bytes/metadata remain in governed artifact/evidence systems.

Rules:

1. Every reference carries artifact kind, artifact ID, artifact version, lowercase SHA-256 hash, hash algorithm, canonical serialization, supersession lineage, and source references.
2. `ReviewArtifactRef` may be used only for review/approval artifact kinds and must carry reviewer/authority/scope/validity fields.
3. Signed elections, generated documents, financing elections, related-party matrices, templates, gate evidence, payroll records, and management intake documents are not interchangeable with classification review artifacts.
4. Artifact substitution or canonical serialization change creates a new artifact version/hash and visible lineage. Mutating bytes under an existing reference is tamper evidence and fails closed.
5. Artifact references are tenant-scoped. Cross-tenant artifact references are invalid even if artifact IDs match.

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

`(organization_id, source_system, source_object_type, external_object_id, source_revision)`

Rules:

1. One active mapping per exact source key scope.
2. Replay of the same key/hash reconciles the same canonical object without duplicate economic/legal effects.
3. Same key with changed payload hash is correction/conflict, not silent overwrite.
4. Mapping approval is not contractor consent, worker classification, legal review, or activation approval.
5. Unresolved/proposed/rejected/conflicted mappings remain visible and quarantined from dependent canonical truth.
6. Cross-provider identity links require explicit evidence even when external IDs or names match.

## 12. Lifecycle and state-transition contract

Lifecycle states must remain evidence-bound and forward-only. Exact physical state machines are implementation decisions, but these logical constraints are canonical:

1. `draft` may move to synthetic/internal analysis only with explicit provenance.
2. `synthetic_active` or analytical visibility never implies external operational existence.
3. `observed_external` means source evidence exists; it does not imply activation.
4. `blocked_pending_review` is fail-closed and cannot be bypassed by domain completeness.
5. `suspended` and `terminated` are independent scoped lifecycle states; correction does not erase them.
6. Terminal/correction transitions require the owning termination/suspension/correction gate lineage where applicable.
7. Status regression that would rewrite history is prohibited; use new effective-dated lineage.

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
