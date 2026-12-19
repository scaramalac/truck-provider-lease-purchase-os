# Hybrid Operating Model Canonical Grammar Contract

**Status:** G1 design contract, v0.6 — queued off-integration hardening candidate responsive to Compliance DS4-R1 through DS4-R4 and correcting controlled-value packaging boundaries.
**Date:** 2026-12-18 UTC
**Lane:** software-factory / domain architecture
**Companion contracts:** source-envelope/import, canonical entity topology, and dimension snapshot resolver candidates
**Binding posture:** design-only. This document authorizes no schema migration, product-code implementation, resolver implementation, source adapter, production activation, payroll execution, settlement posting, contract generation, worker classification, employment decision, money movement, or live external adapter write.
**Candidate relationship:** additive hardening companion. It does not amend the exact Compliance-reviewed v0.3 domain-contract/implementation-plan artifacts. It is intended to be composed into v0.7 revisions of the source-envelope, snapshot-resolver, and canonical-entity candidates. Adoption requires CTO/architecture and Compliance review under the current freeze/batch posture.

## 0. Purpose

Compliance review of the first additive G1 companions identified cross-cutting implementation-grade grammar gaps: canonical hashing, time/interval semantics, controlled vocabularies, source-key normalization, exact units, actor/subject identity, provenance, access/audit/retention, artifact applicability, and derived-fact lineage.

This contract defines the shared grammar layer for those concerns. It exists so the source-envelope, entity, and snapshot-resolver contracts do not independently invent incompatible answers.

This document is a logical contract. It does not select libraries, database types, migration numbers, API frameworks, or implementation ownership.

## 1. Versioning doctrine

Every grammar object in this document has an explicit version. Version identifiers are machine strings, not informal labels.

Initial versions:

| Grammar | Version |
|---|---|
| Canonical JSON/hashing profile | `HS-CANON-JSON-1` |
| Timestamp/interval profile | `HS-TIME-1` |
| Canonical identity profile | `HS-ID-1` |
| External source-key normalization profile family | `HS-SRCKEY-NORM-1` |
| Controlled vocabulary registry | `HS-VOCAB-1` |
| Governance policy registry artifact | `HS-GOV-POLICY-REG-2026-12-18.v3` |
| Controlled population registry within that artifact | `HS-POPULATION-REG-2026-12-18.v2` |
| Canonical object/reference succession profile | `HS-ID-SUCC-1` |
| Asserted relationship-evidence object profile | `HS-REL-EVIDENCE-1` |
| Structured scope reference grammar | `HS-SCOPE-1` |
| Provenance/data-classification registry | `HS-PROVENANCE-1` |
| Exact money/measurement profile | `HS-UNITS-1` |
| Artifact/review requirement matrix | `HS-ARTIFACT-MATRIX-2` |
| Relationship-derivation profile | `HS-REL-DERIVE-1` |

Rules:

1. Unsupported, missing, malformed, or mismatched grammar versions fail closed.
2. Grammar versions are immutable once used for evidence. Corrections create a new version with explicit supersession and migration/restatement policy.
3. Producer-supplied hashes, normalization claims, vocabulary versions, or grammar versions are inputs to verify, never proof by themselves.
4. Cross-implementation disagreement in canonical bytes, digests, timestamps, normalized keys, structured scope identity, or controlled-vocabulary interpretation fails closed.
5. Grammar-version changes never silently rewrite historical evidence. Restatement is a separate versioned projection.

## 2. Canonical serialization and hashing — `HS-CANON-JSON-1`

### 2.1 Canonical byte form

`HS-CANON-JSON-1` is a restricted JSON canonicalization profile:

1. Canonical bytes are UTF-8 JSON produced according to RFC 8785/JCS object ordering and number/string serialization rules, except where this profile is stricter.
2. The data model must be schema-valid before canonicalization. Canonicalization is not a sanitizer for arbitrary producer-controlled structures.
3. `undefined`, functions, symbols, class instances, `NaN`, positive/negative infinity, binary floating-point artifacts, raw `Date` objects, raw `BigInt` objects, buffers, and non-JSON host objects are prohibited. They must be converted through explicit schema fields before hashing or rejected.
4. Strings must be valid Unicode. Unpaired surrogate sequences are invalid. No implicit Unicode normalization is applied unless the field-specific normalization profile declares it; normalization must happen before schema validation and hashing.
5. JSON numbers are permitted only for exact integers in the IEEE-754 safe-integer range. Money and non-integer measurements must use the exact representations in `HS-UNITS-1`, not floating-point numbers.
6. Arrays are ordered. Their order must either be semantically fixed by the schema or canonicalized by an explicitly named sort rule. Producer order is never accidental evidence.
7. Null and absent fields are distinct. A schema must state whether a field is required, nullable, or omissible; canonicalization must not infer one from the other.
8. Object member ordering is canonical and not evidence of producer intent.
9. Embedded artifact references use their canonical structured fields, not display strings.

### 2.2 Hash rule

Unless a future CTO/architecture ratifies a different explicit algorithm/version:

- hash algorithm: SHA-256;
- hash input: exact canonical bytes under `HS-CANON-JSON-1`;
- hash encoding: lowercase hexadecimal ASCII;
- grammar version recorded as `canonicalSerialization='HS-CANON-JSON-1'` or the exact successor version.

A hash over presentation formatting, database JSON ordering, CRLF-sensitive working-copy bytes, or producer-selected serialization is non-canonical. Canonical LF/git-blob digest rules apply when byte identity concerns repository artifacts rather than JSON payload canonicalization.

### 2.3 Control-total construction

For batch/control totals, the canonical input is a schema object containing:

```json
{
  "grammarVersion": "HS-CANON-JSON-1",
  "batch": {
    "organizationId": "canonical tenant id",
    "provider": "provider vocabulary value",
    "environment": "environment vocabulary value",
    "batchReference": "source batch reference",
    "sourceBatchHash": "lowercase sha256 or null"
  },
  "records": [
    {
      "entityKind": "controlled entity kind",
      "sourceObjectType": "controlled source object type",
      "sourceObjectId": "normalized external object id",
      "sourceRevision": "normalized source revision",
      "payloadHash": "lowercase sha256"
    }
  ]
}
```

Rules:

1. `records` are sorted lexicographically by the tuple `(entityKind, sourceObjectType, sourceObjectId, sourceRevision, payloadHash)` using byte-wise ordering of their UTF-8 canonical string values before canonicalization.
2. The tuple fields are separate object fields; ad hoc separators or escaping schemes are prohibited.
3. Batch tenant/provider/environment/batch-reference/source-batch-hash metadata is included so a row-only hash cannot be replayed into a different batch context.
4. Count/hash mismatch, malformed tuple, unsupported grammar version, wrong ordering, missing metadata, or cross-implementation disagreement fails closed.
5. Acceptance tests must independently recompute hashes rather than trust producer-emitted hashes.

## 3. Timestamp and interval grammar — `HS-TIME-1`

### 3.1 Timestamp canonical form

Canonical timestamps are UTC ISO-8601 timestamps with exactly six fractional digits:

`YYYY-MM-DDTHH:MM:SS.ffffffZ`

Rules:

1. All timestamps normalize to UTC before comparison, storage, digest input, or evidence projection.
2. Exactly microsecond precision is canonical. Inputs with coarser precision are normalized by expanding zeros only when the source profile explicitly permits that expansion; otherwise precision uncertainty remains part of source metadata.
3. Inputs with finer precision must be rejected or explicitly rounded/truncated according to a named source profile; silent rounding is prohibited.
4. Date-only values are a distinct type and must not be compared directly with timestamps. A date-only schema must define the UTC interval it denotes.
5. Leap-second, offset, local-time, or timezone-abbreviation ambiguity fails closed unless a named source grammar resolves it.

### 3.2 Interval semantics

Canonical valid intervals are inclusive-start/exclusive-end:

`[validFrom, validThrough)`

Rules:

1. A fact is valid at time `t` when `validFrom <= t < validThrough` after applying that fact kind's null-bound semantics.
2. Equal non-null `validFrom`/`validThrough` represents an empty interval and is invalid for state facts. Instantaneous events use an event timestamp, not a zero-length state interval.
3. Overlap comparisons use the same inclusive-start/exclusive-end rule.
4. Observation time and source event time are timestamps, not valid intervals.
5. No implementation may choose newest, longest, shortest, or most-specific intervals as a silent precedence rule.

### 3.3 Null-bound registry

Null valid bounds are not self-describing. Every fact/entity kind must be registered in a versioned null-bound registry. Initial logical registry:

| Fact/entity kind | Null `validFrom` meaning | Null `validThrough` meaning |
|---|---|---|
| payroll record/pay period evidence | unknown/unresolved | invalid or unknown/unresolved; never open-ended |
| pay-plan/terms evidence | unknown/unresolved unless terms artifact explicitly states open start | open-ended only when explicit terms artifact says so; otherwise unknown/unresolved |
| worker engagement evidence | unknown/unresolved | open-ended only when source evidence explicitly states continuing engagement; otherwise unknown/unresolved |
| operating arrangement | unknown/unresolved | open-ended only when explicit arrangement evidence says so; otherwise unknown/unresolved |
| asset arrangement fact | unknown/unresolved | open-ended only when explicit asset evidence says so; otherwise unknown/unresolved |
| program enrollment | invalid/unknown unless enrollment artifact explicitly states effective start | open-ended only when explicit enrollment evidence says so; otherwise unknown/unresolved |
| artifact/review validity | unknown/not usable for verified or approved use | unknown/not usable for verified or approved use unless artifact kind profile explicitly permits open-ended validity |
| relationship evidence | unknown/unresolved | unknown/unresolved unless explicit evidence says continuing/open-ended |
| activation-gate decision | invalid for dependent use | invalid for dependent use |
| manual/internal analytic fact | unknown/unresolved unless explicit intake states valid start | unknown/unresolved unless explicit intake states open end |

Rules:

- `unknown/unresolved` never satisfies a dependent fact or gate.
- `open-ended` is an evidence-backed meaning, not a database-null default.
- `invalid` rows fail validation/quarantine rather than entering canonical truth.
- The registry is versioned; changing a meaning creates a new grammar version and restatement policy.

## 4. Canonical identity grammar — `HS-ID-1`

### 4.1 Canonical object IDs

Canonical internal IDs are opaque immutable lowercase UUID strings in canonical 8-4-4-4-12 textual form. They carry no semantic information, external ID content, tenant prefix, sequence ordering promise, or trust meaning. The tenant/organization ID is always a separate structural field.

Rules:

1. IDs are minted by the authoritative domain/store layer or a governed migration and never reassign to another object.
2. Implementations may use UUID generation mechanisms appropriate to the platform, but callers must not infer time, ordering, source, or identity collisions from UUID structure.
3. Wrong format, wrong tenant, reused identity, or mutable identity fails closed.
4. External IDs and hashes never become canonical object IDs.

### 4.2 Canonical subject references

Facts must distinguish the canonical subject about which a fact is asserted from the source object that evidenced it.

```ts
type CanonicalSubjectKind = ControlledCanonicalSubjectKind;

interface CanonicalSubjectRef {
  organizationId: string;
  subjectKind: ControlledCanonicalSubjectKind;
  canonicalId: string | null;
  unresolvedKey: string | null;
}
```

Exactly one of `canonicalId` or `unresolvedKey` is present for unresolved-capable subjects. `organizationId` is the canonical tenant organization ID, not a display tenant or provider account label. Display names and external IDs are not valid subject identity. `subjectKind` is registry-controlled through `ControlledCanonicalSubjectKind`; uncontrolled values, legacy object-type labels, or inferred nearest kinds fail closed.

### 4.3 Actor references

Requesters, reviewers, mapping approvers, services, and evidence submitters are actors, not source objects.

```ts
type ActorKind = ControlledActorKind;

interface ActorRef {
  organizationId: string;
  actorKind: ControlledActorKind;
  actorId: string | null;
  authorityClass: ControlledActorAuthorityClass;
  purpose: ControlledResolutionPurpose | null;
  authenticationContextRef: string | null;
  synthetic: boolean;
}
```

Unknown or synthetic actors cannot satisfy qualified review, legal approval, production activation, or live-evidence requirements. `organizationId` is the actor's canonical tenant organization identity; cross-tenant actor use requires explicit scoped evidence and otherwise fails closed.


### 4.4 Canonical object/reference succession — `HS-ID-SUCC-1`

The exact Compliance-reviewed v0.3 domain contract remains immutable. Its legacy `SourceObjectRef`, `ImmutableArtifactRef`, and `ReviewArtifactRef` shapes are historical context, not successor canonical interfaces. This profile defines successor references with tenant scope, controlled typing, normalization, revision/correction lineage, payload/artifact digests, valid time, vocabulary binding, and exact lossless adaptation boundaries.

```ts
interface CanonicalObjectIdentityV2 {
  organizationId: string;
  objectKind: ControlledCanonicalSubjectKind;
  canonicalId: string;
  objectRevision: string;
  correctionChainId: string;
  correctsCanonicalObjectRef: {
    objectKind: ControlledCanonicalSubjectKind;
    canonicalId: string;
    objectRevision: string;
    correctionChainId: string;
    objectDigest: string;
  } | null;
  objectDigest: string;
}

interface SourceObjectIdentityV2 {
  organizationId: string;
  sourceSystemKey: ControlledSourceSystemKey;
  sourceObjectTypeKey: ControlledSourceObjectTypeKey;
  sourceEntityKind: ControlledSourceEntityKind;
  externalObjectIdNormalized: string;
  sourceRevision: string;
  normalizationProfile: SourceKeyNormalizationProfile;
  normalizationVersion: 'HS-SRCKEY-NORM-1';
}

interface SourceObjectCorrectionRefV2 {
  sourceIdentity: SourceObjectIdentityV2;
  correctionChainId: string;
  payloadSha256: string;
}

interface SourceObjectRefV2 {
  sourceIdentity: SourceObjectIdentityV2;
  correctionChainId: string;
  correctsSourceObjectRef: SourceObjectCorrectionRefV2 | null;
  sourcePayloadSha256: string;
  receivedAt: string;
  validFrom: string | null;
  validThrough: string | null;
  vocabularyUse: ControlledVocabularyUse;
}

interface ImmutableArtifactRefV2 {
  organizationId: string;
  artifactId: string;
  artifactVersion: string;
  artifactKind: ControlledArtifactKind;
  artifactSha256: string;
  canonicalSerialization: 'HS-CANON-JSON-1';
  registrationDigest: string;
  scopeRef: ControlledScopeRef;
  validFrom: string | null;
  validThrough: string | null;
  supersedesArtifactRef: {
    artifactId: string;
    artifactVersion: string;
    artifactSha256: string;
  } | null;
  vocabularyUse: ControlledVocabularyUse;
  policyUse: GovernancePolicyUse | null;
}

interface ReviewArtifactRefV2 {
  artifact: ImmutableArtifactRefV2;
  reviewerActorRef: ActorRef;
  reviewAuthorityClass: ControlledReviewAuthorityClass;
  factualScope: ControlledScopeRef;
  arrangementScope: ControlledScopeRef;
  jurisdictionScope: ControlledScopeRef;
  reviewValidFrom: string;
  reviewValidThrough: string | null;
  reviewOutcomeDigest: string;
}
```

Rules:

1. Every successor reference carries canonical tenant organization identity. Tenant-less, provider-account-only, display-name, or free-text references are invalid.
1A. Every canonical domain object carries `CanonicalObjectIdentityV2` or an exact successor: object kind, canonical ID, exact object revision, correction-chain identity, non-recursive correction predecessor or null, and object digest. `objectDigest` is independently recomputed over the complete canonical object excluding the digest member itself. Mutable display metadata never participates as identity.
2. Source references bind exact controlled source-system/object/entity kinds, normalized external key, normalization profile/version, exact source revision, correction-chain identity, payload hash, receipt time, and valid time. Exact source-key idempotency never proves cross-key canonical identity.
3. Artifact references bind artifact kind, immutable version, canonical serialization, SHA-256 artifact bytes, registration digest, structured scope, valid time, controlled vocabulary use, and governance-policy use wherever artifact interpretation consumes policy rows.
4. Review-artifact factual, arrangement, and jurisdiction scopes are `ControlledScopeRef` objects under `HS-SCOPE-1`; they are never free-text strings. Jurisdiction scope uses a jurisdiction target controlled by `ControlledJurisdictionKey`.
5. Supersession and correction references are non-recursive exact identity objects. Recursive reference expansion is prohibited; validation walks the immutable correction/supersession chain with cycle detection and depth bounded by chain length.
6. Legacy v0.3 references may be adapted only through explicit lossless mapping evidence: raw legacy values remain in restricted lineage, controlled values are assigned only by registered mappings carrying machine-readable `canonicalAssignments` and `mappingCondition` or by exact structured evidence, missing tenant/revision/scope/digest/vocabulary identity remains unresolved, and canonical use fails closed until the successor object is complete.
7. A successor object that cannot represent a legacy fact losslessly must not silently narrow it. It preserves the raw payload/lineage and produces unresolved/conflicted canonical state according to the owning contract.
8. Digest inputs that contain source, artifact, review, or evidence references include the exact successor object fields above; producer-selected subsets are insufficient.

## 5. Source-key normalization — `HS-SRCKEY-NORM-1`

### 5.1 Source-key tuple

The logical source key remains:

`(organizationId, sourceSystem, sourceObjectType, externalObjectId, sourceRevision, normalizationVersion)`

`normalizationVersion` is mandatory for implementation-grade comparison. Existing physical rows that lack it are legacy/unresolved until explicitly mapped.

### 5.2 Normalization profiles

```ts
type SourceKeyNormalizationProfile =
  | 'exact-utf8-v1'
  | 'trim-nfc-v1'
  | 'trim-nfc-casefold-v1';

type SourceRevisionSemantics =
  | 'provider_version'
  | 'etag'
  | 'content_hash'
  | 'monotonic_sequence'
  | 'manual_original'
  | 'unknown';
```

Initial profiles:

| Profile | Meaning |
|---|---|
| `exact-utf8-v1` | valid UTF-8 preserved exactly; no trimming, case folding, or Unicode normalization |
| `trim-nfc-v1` | leading/trailing Unicode whitespace removed; Unicode NFC applied; case preserved |
| `trim-nfc-casefold-v1` | leading/trailing Unicode whitespace removed; Unicode NFC and Unicode case folding applied; only for source systems documented as case-insensitive |

Rules:

1. Empty identifiers, control characters, malformed Unicode, overlong identifiers, or source-system-specific invalid characters fail validation/quarantine.
2. Default is `exact-utf8-v1` unless the source-system contract explicitly declares another profile.
3. Case/whitespace normalization never merges canonical objects by itself; it only normalizes the source key for idempotency.
4. Revision values use a declared revision semantics profile: provider version, etag, content hash, monotonic sequence, manual original, or unknown. Unknown/unordered revision semantics cannot order corrections automatically.
5. Normalization-version changes create a new keyspace/generation and require explicit migration/reconciliation evidence.

### 5.3 Rotation, reuse, and retirement

1. Provider key rotation requires explicit rotation evidence linking old and new source keys. Rotation evidence does not itself prove canonical identity.
2. Provider key reuse after retirement is a conflict unless authoritative evidence establishes intended reuse.
3. Retired keys remain in lineage and are not deleted.
4. Exact source-key idempotency is distinct from cross-key real-world identity resolution. Cross-key party/worker/equipment/arrangement identity requires governed evidence and remains unresolved or conflicted when ambiguous.

## 6. Controlled vocabulary registry and structured scope grammar — `HS-VOCAB-1` / `HS-SCOPE-1`

### 6.1 Versioned registry artifact

`HS-VOCAB-1` is not a requirement shell. The initial logical registry is the exact machine-readable artifact:

`docs/HYBRID_OPERATING_MODEL_CONTROLLED_VOCABULARY_REGISTRY.json`

Registry identity for this candidate:

| Property | Value |
|---|---|
| registry version | `HS-VOCAB-REG-2026-12-18.v3` |
| registry schema version | `HS-VOCAB-REGISTRY-SCHEMA-2` |
| canonical LF/git-blob SHA-256 | `86bbfa4dc9bf6100729d634df137f751ec88208fd109f6524846462693007467` |
| canonical LF/git-blob bytes | `256570` |
| canonical JSON SHA-256 under `HS-CANON-JSON-1` | `2ed6ea650903c12b4f10ea6304d4f65abafa353e28d13433a0aa84afb8216d98` |
| canonical JSON bytes | `170572` |
| status | active design-candidate registry |

The registry artifact is normative for initial values. It defines, for every controlled type and initial value: semantic meaning, valid use context, owning control plane, active/deprecated state, introduction version, deprecation/supersession fields, unknown-value handling, logical-vs-physical representation rules, change control, migration/restatement policy, raw-external-value preservation, and digest participation.

Rules:

1. The registry artifact is immutable once evidence uses it. Any semantic addition, deprecation, renaming, ownership change, or scope change creates a new registry version with explicit supersession and restatement policy.
2. Logical registry values are controlled concepts. Physical strings are only lossless encodings of those exact logical values. Display labels, localized text, external IDs, and free text are never canonical controlled meaning.
3. Unregistered values fail closed for canonical use unless the exact controlled type defines an explicit unknown/unresolved fallback. Even then, the raw external value may be preserved only in restricted source lineage where lawful and must not acquire canonical meaning.
4. Deprecated values remain interpretable for historical evidence only as declared by the registry. They are invalid for new writes unless the superseding registry expressly permits them.
5. Registry version and canonical JSON digest participate in fact identity, artifact references, resolver digest inputs, derivation digest inputs, access projections, and snapshot digest inputs wherever controlled meaning affects output.
6. Repository presentation formatting of the JSON artifact is not itself the canonical JSON digest input. The canonical JSON digest is independently recomputed over the schema object under `HS-CANON-JSON-1`; the canonical LF/git-blob digest separately identifies the exact repository artifact bytes.
7. No implementation may scatter TypeScript unions, database labels, UI labels, or provider strings as a parallel vocabulary registry. Physical enum/check-constraint generation must derive from the exact registry version or fail closed.

### 6.2 Controlled logical types

The initial registry covers at least the following logical types. These types remain distinct even when their physical representation is a string. The v3 registry additionally centralizes access output granularity, identity-sensitive field classes, subject-access gate kind/status, access-use classes, and identity redaction projection forms; those types are normative in the exact registry artifact even when not redundantly restated as TypeScript aliases here:

```ts
type ControlledDimensionKey = string;
type ControlledFactKind = string;
type ControlledAssertionKey = string;
type ControlledReasonCode = string;
type ControlledPartyIntrinsicKind = string;
type ControlledPartyCapacity = string;
type ControlledOverlapRole = string;
type ControlledProviderKey = string;
type ControlledEnvironmentKey = string;
type ControlledSourceSystemKey = string;
type ControlledSourceObjectTypeKey = string;
type ControlledPartyTypeHint = string;
type ControlledCompensationMethod = string;
type ControlledJurisdictionKey = string;
type ControlledCurrencyCode = string;
type ControlledEquipmentUseModelHint = string;
type ControlledEvidenceSourceClass = string;
type ControlledIdentitySubjectKind = string;
type ControlledCanonicalSubjectKind = string;
type ControlledActorKind = string;
type ControlledSourceEntityKind = string;
type ControlledArtifactFactUseKey = string;
type ControlledRelationshipEvidenceStatus = string;
type ControlledActorAuthorityClass = string;
type ControlledResolutionPurpose = string;
type ControlledPopulationKey = string;
type ControlledScopeKind = string;
type ControlledDerivationKind = string;
type ControlledArtifactKind = string;
type ControlledReviewAuthorityClass = string;
type ControlledOperatingModel = string;
type ControlledObservedWorkerRelationship = string;
type ControlledClassificationReviewStatus = string;
type ControlledPayChannel = string;
type ControlledRelationshipType = string;
type ControlledRelationshipDirection = string;
type ControlledOwnershipType = string;
type ControlledDecisionIndependenceScope = string;
type ControlledMeasurementUnit = string;
type ControlledProvenanceClass = string;
type ControlledSensitivityClass = string;
type ControlledActivationGateKind = string;
type ControlledGateStatus = string;
type ControlledControlPlane = string;
type ControlledCapabilityClass = string;
type ControlledAccessDecision = string;
```

Implementation-grade contracts must use versioned controlled vocabularies rather than uncontrolled raw strings for:

- source systems, source object types, source entity kinds, providers, environments, capability classes;
- canonical subject kinds, actor kinds, actor authority classes, resolution purposes, access decisions;
- dimensions, fact kinds, assertion keys, layer/scope kinds, population keys, reason codes;
- artifact kinds, review authority classes, factual/arrangement/jurisdiction scope classes;
- operating models, observed worker relationships, classification review statuses, compensation methods/channels;
- equipment use models, party intrinsic kinds, party capacities/roles, relationship types/directions, ownership types, overlap roles, decision-independence scopes;
- currencies, measurement units, provenance classes, sensitivity/data-classification classes;
- activation gate kinds, gate statuses, control-plane ownership classes.

### 6.3 Structured scope reference grammar — `HS-SCOPE-1`

`ControlledScopeRef` is a structured versioned object. It must not contain display names, external IDs, provider labels, or free text as canonical scope targets.

```ts
interface GovernancePolicyUse {
  registryArtifactVersion: string;
  registryCanonicalLFSha256: string;
  registryCanonicalJsonSha256: string;
}

interface ControlledPopulationVersionRef {
  populationVersion: string;
  populationRegistryVersion: string;
  populationKey: ControlledPopulationKey;
}

interface ControlledPopulationRef {
  populationKey: ControlledPopulationKey;
  populationVersion: ControlledPopulationVersionRef;
  policyUse: GovernancePolicyUse;
}

type ControlledScopeTarget =
  | {
      targetKind: 'canonical_subject';
      subjectRef: CanonicalSubjectRef;
    }
  | {
      targetKind: 'jurisdiction';
      jurisdiction: ControlledJurisdictionKey;
    }
  | {
      targetKind: 'population';
      populationRef: ControlledPopulationRef;
    }
  | {
      targetKind: 'fact_class';
      factKind: ControlledFactKind;
      assertionKey: ControlledAssertionKey | null;
    };

interface ControlledScopeRef {
  scopeVersion: 'HS-SCOPE-1';
  vocabularyUse: ControlledVocabularyUse;
  scopeKind: ControlledScopeKind;
  targets: ControlledScopeTarget[];
  jurisdictionScope: ControlledJurisdictionKey | null;
  validFrom: string | null;
  validThrough: string | null;
}
```

Exact scope-kind cardinality and target rules:

| Scope kind | Target cardinality | Required target shape |
|---|---:|---|
| `arrangement` | exactly 1 | `canonical_subject` whose `subjectKind` is `operating_arrangement` |
| `worker_engagement` | exactly 1 | `canonical_subject` whose `subjectKind` is `worker_engagement` |
| `asset_arrangement` | exactly 1 | `canonical_subject` whose `subjectKind` is `asset_arrangement` |
| `party` | exactly 1 | `canonical_subject` whose `subjectKind` is `party` |
| `artifact` | exactly 1 | `canonical_subject` whose `subjectKind` is `artifact` |
| `population` | exactly 1 | `population` target with controlled key, exact population version, and exact governance-policy registry identity |
| `jurisdiction` | exactly 1 | `jurisdiction` target with controlled jurisdiction key |
| `fact_class` | exactly 1 | `fact_class` target with controlled fact kind and optional assertion key |
| `program` | exactly 1 | `canonical_subject` whose `subjectKind` is `program_enrollment` |
| `gate` | exactly 1 | `canonical_subject` whose `subjectKind` is `gate_decision` |
| `composite` | 2 or more | conjunctive composition of otherwise valid targets; no duplicate target identity |
| `global_tenant` | 0 | tenant-wide scope only |
| `unscoped_not_applicable` | 0 | permitted only with a governed not-applicable reason/evidence lineage |

Rules:

1. Every target is tenant-enforcing. `CanonicalSubjectRef.organizationId` must equal the enclosing object tenant; population versions and fact-class targets are tenant-neutral definitions but are evaluated only within the enclosing tenant. A `canonical_subject` scope target must have `canonicalId` present; unresolved-subject keys are valid fact subjects where expressly allowed, but they are not valid canonical scope targets because scope identity must be exact.
2. `scopeKind` determines target cardinality. Missing, extra, duplicate, wrong-kind, wrong-tenant, malformed, or free-text targets fail closed.
3. Composite scope is conjunctive and deterministic. Targets are canonically ordered by their `HS-CANON-JSON-1` serialized bytes before digesting or comparison; producer order is not evidence.
4. Population scope is permitted only for versioned controlled populations. `populationVersion` is never a bare floating label: it must exactly match a population row in the referenced governance-policy registry artifact, including population-registry version and canonical JSON digest. It is not a shortcut for arbitrary query text.
5. Factual scope is controlled by fact kind/assertion key, not by descriptions. Jurisdiction scope uses controlled jurisdiction keys. Artifact, arrangement, engagement, asset, party, program, and gate scopes use canonical subject references.
6. `jurisdictionScope` is a convenience projection only when the target set implies exactly one jurisdiction; otherwise it is null. It must never contradict a jurisdiction target.
7. `validFrom`/`validThrough` use `HS-TIME-1` inclusive-start/exclusive-end semantics and the central null-bound registry. They constrain the scope's validity; they do not replace target identity.
8. Scope digest identity is the SHA-256 over canonical bytes of the full structured `ControlledScopeRef`, including `scopeVersion`, exact `vocabularyUse`, targets, nested population policy identity, jurisdiction projection, and valid bounds. Two scopes with different target composition are never equivalent merely because their display labels match.
9. Every artifact, fact, capacity assignment, role occupancy, overlap/layer key, not-applicable decision, gate decision, readiness projection, and resolver digest that uses `ControlledScopeRef` uses this structured grammar. Legacy/free-text scope values are untrusted source evidence only and must be mapped explicitly or quarantined. For access-policy evaluation, conservative `scopeCovers(factScope, requestedScope)` is true only when the two complete scope objects have byte-identical `HS-CANON-JSON-1` serialization or the fact scope is `global_tenant` for the same tenant; no narrower composite, population-membership, jurisdiction-containment, or fact-class subsumption inference is permitted. A fact `scopeRefs` array covers a requested array only when every requested scope is covered by at least one fact scope under that exact rule; unknown or malformed scope shape fails closed rather than partially covering.

### 6.4 Governance policy registry artifact identity — `HS-GOV-POLICY-REF-1`

The exact machine-readable governance policy artifact for this candidate generation is `docs/HYBRID_OPERATING_MODEL_GOVERNANCE_POLICY_REGISTRY.json`:

- registry artifact version `HS-GOV-POLICY-REG-2026-12-18.v3`;
- canonical LF/git-blob SHA-256 `b23907b74ba0b5982220444ffca476e2f87fa98baf90fa2d3639e1f97ab9d637`;
- canonical JSON SHA-256 under `HS-CANON-JSON-1` `34970de392ac0271f7edaf23c9737247cdb551e5d8915f4cf40429607e30e3d4`;
- controlled population registry version `HS-POPULATION-REG-2026-12-18.v2`;
- artifact-requirement matrix version `HS-ARTIFACT-MATRIX-2`;
- row-adaptation matrix version `G1-ROW-ADAPT-2026-12-18.v2`;
- access-policy version `G1-ACCESS-2026-12-18.v4`, algorithm version `HS-ACCESS-ALGO-1`, subject-gate policy version `HS-SUBJECT-GATE-2`, and controlled-value packaging boundary `HS-POLICY-VALUE-BOUNDARY-1`.

This artifact is the exact machine-verifiable authority for controlled population definitions, the artifact/review requirement matrix, the row-adaptation matrix, actor-authority groups, controlled entitlement predicates, access matrix entries, dimension overlays, the ordered access-decision algorithm, subject-access prohibition predicates, and the controlled-value packaging boundary. Markdown tables in the design documents are explanatory excerpts only and are not complete or independently authoritative. A direct contradiction with the exact registry artifact is a design defect and implementation must fail closed until a reviewed revision resolves it; implementers must not choose between them dynamically.

Rules:

1. Every use of a controlled population, artifact-requirement row, row-adaptation row, or access-policy evaluation carries exact `GovernancePolicyUse` identity or an exact reviewed successor.
2. `registryCanonicalJsonSha256` is independently recomputed over the registry artifact's semantic JSON bytes before interpretation. The canonical LF digest additionally binds repository evidence identity. Floating branch, path-only, or version-only references are insufficient.
3. A registry change creates a new artifact/version/digest and explicit migration/restatement disposition. Existing evidence is never silently reinterpreted.
4. Probe evidence, resolver requests/results, adaptation decisions, artifact verification, scope evaluation, and access-projection digests must bind these exact versions/digests where they consume the corresponding policy content. Access-policy evaluation must additionally bind `HS-POLICY-VALUE-BOUNDARY-1`: central controlled values resolve to active controlled-vocabulary members, exact policy-local machine keys are valid only inside the digest-pinned governance artifact boundary, and unclassified scalar values or shadow vocabularies fail closed.
5. The registry artifact is design evidence only. It does not authorize implementation, schema migration, production access enforcement, or freeze bypass.

### 6.5 Registry digest participation

A versioned object that uses controlled vocabulary must carry:

```ts
interface ControlledVocabularyUse {
  registryVersion: string;
  registryCanonicalJsonSha256: string;
  grammarVersion: 'HS-VOCAB-1';
}
```

The use object does not duplicate all registry content. It proves which immutable registry version controlled interpretation. Missing, mismatched, unsupported, or floating registry identity fails closed.

Exact rules:

1. Source envelopes, structured scope references, versioned facts, capacity/role occupancy facts, derived facts, resolver requests/results, access projections, snapshot digest inputs, and artifact registration/verification records carry `ControlledVocabularyUse` or an exact successor object. Where such an object also consumes controlled population, artifact-matrix, adaptation-matrix, or access-policy content, it carries exact `GovernancePolicyUse` identity as well.
2. `registryCanonicalJsonSha256` is the canonical JSON digest of the registry artifact, not merely the repository byte digest. Implementations independently recompute it before accepting controlled meaning.
3. Immutable artifact references may remain exact artifact references without embedding registry use only when the artifact registration/verification record that interprets their controlled kind/scope/review fields carries the exact use object. Artifact verification cannot occur without that binding.
4. Resolver and derivation digest inputs include registry version and canonical JSON digest wherever controlled meaning affects output. Snapshot replay with a different registry version/digest is a new resolution/restatement, not silent reinterpretation of the original evidence.
5. Historical evidence retains the registry version/digest under which it was interpreted. Registry migration may create a restatement projection, never silent rewriting.

## 7. Provenance, sensitivity, access, audit, and retention — `HS-PROVENANCE-1`

### 7.1 Provenance classes

```ts
type EvidenceProvenanceClass = ControlledProvenanceClass;
```

Rules:

1. Every governed fact, evidence reference, snapshot, derived fact, and digest input carries a provenance class.
2. Synthetic/mock/shadow/manual data cannot masquerade as live external or reviewed evidence.
3. Derived/internal projections must never be represented as raw source assertions.
4. Provenance class does not itself establish truth, legality, approval, or activation eligibility.

### 7.2 Sensitivity/data classification

```ts
type EvidenceSensitivityClass = ControlledSensitivityClass;
```

Initial classes:

| Class | Examples | Minimum posture |
|---|---|---|
| `operational_internal` | arrangement structure, equipment operational facts | tenant-scoped internal access |
| `financial_confidential` | payroll, settlement, cost coverage, compensation terms | minimum-necessary finance/operations access |
| `employment_sensitive` | worker relationship, payer, compensation, classification posture | restricted authorized access and purpose limitation |
| `legal_compliance_sensitive` | classification review, related-party independence, artifact scope, approval posture | restricted compliance/legal access; confidential artifact handling |
| `relationship_sensitive` | family/proxy/nominee, ownership/control, support/dependence, overlap actors | restricted access, field-level minimization, enhanced audit |
| `identity_sensitive` | tax identifiers, government IDs, sensitive personal identifiers | hashed/redacted references wherever possible; no plaintext duplication |
| `synthetic_nonconfidential` | synthetic test evidence | explicitly synthetic; barred from live-evidence representation |

### 7.3 Access and purpose limitation

Read-only resolution is still a data-access path. Implementations must define and enforce:

1. authenticated actor identity and tenant/role/scope entitlement;
2. purpose enforcement for financial truth, opportunity/portfolio, control/risk, outcome/value, decision/AI, internal analysis, and audit explanation;
3. minimum-necessary projection, redaction, or suppression of sensitive fields by purpose and entitlement;
4. cross-purpose reuse restrictions for legal/compliance-sensitive and relationship-sensitive evidence;
5. no Decision/AI use as authoritative legal, employment, payroll, settlement, contract, or activation decision-making.

### 7.4 Audit requirements

Audit lineage is required for:

- source-key mapping approval/rejection/conflict resolution;
- party merge/split/correction;
- arrangement/engagement/asset/lifecycle correction or transition;
- sensitive-evidence creation, access, export, replay, and use in review/readiness projections;
- artifact registration, substitution, supersession, verification failure, and review use;
- snapshot resolution/replay where sensitive dimensions are accessed, including actor, purpose, subject class, snapshot digest, policy/grammar versions, and access time.

Audit design must avoid logging secrets or unnecessary sensitive payload content. Hash/lineage references are preferred to raw values.

### 7.5 Retention, privacy, legal hold, and backup/restore

Exact retention durations require counsel/compliance ownership and are not set here. Canonical requirements are:

1. immutable evidence, artifact lineage, audit lineage, and snapshot/replay lineage under legal hold cannot be deleted or mutated;
2. privacy deletion/minimization pressure must be handled through governed redaction/tombstoning/access restriction that does not falsify historical evidence or break required lineage;
3. backup/restore must preserve tenant scope, artifact hashes, correction/supersession lineage, audit chain consistency, and immutable snapshot identity;
4. archival/export must carry provenance, sensitivity, purpose, access, and digest lineage;
5. restatement/correction creates new lineage and never overwrites original evidence or snapshots;
6. retention behavior may differ by artifact/fact class and jurisdiction, but unknown policy cannot silently permit deletion of compliance evidence.

## 8. Exact money and measurement grammar — `HS-UNITS-1`

### 8.1 Money

1. Monetary amounts use integer minor units plus explicit uppercase ISO-4217 currency code.
2. Null amount is unknown, never zero.
3. Unitless money, missing currency, non-controlled currency, floating-point money, exponent notation, or ambiguous precision fails closed.
4. Integer minor units are authoritative. Display rounding never changes canonical values.
5. Currency vocabularies are controlled and versioned.

### 8.2 Exact decimals and measurements

Non-integer measurements use an exact decimal string representation:

`^-?(0|[1-9][0-9]*)(\.[0-9]+)?$`

Rules:

1. Exponent notation, NaN, infinity, binary floating-point representation, and implicit precision loss are prohibited.
2. Every measurement carries a controlled unit and scale/precision semantics.
3. Hours use `hour`; miles use `mile`; counts use controlled count units; percentages/rates use exact integer basis points unless a source-specific exact decimal ratio is explicitly defined.
4. Missing measurements are unknown, not zero.
5. Source units that cannot be converted exactly remain unresolved unless an explicit exact conversion/versioned rounding boundary is canonically defined.

## 9. Artifact/review requirement matrix — `HS-ARTIFACT-MATRIX-2`

The exact machine-readable matrix is the `artifactRequirementMatrix` member of governance policy registry artifact `HS-GOV-POLICY-REG-2026-12-18.v3` with canonical LF SHA-256 `b23907b74ba0b5982220444ffca476e2f87fa98baf90fa2d3639e1f97ab9d637` and canonical JSON SHA-256 `34970de392ac0271f7edaf23c9737247cdb551e5d8915f4cf40429607e30e3d4`. The following table is a human-readable explanatory excerpt, is not complete, and is not independently authoritative. Matrix use must bind exact `GovernancePolicyUse`; it is versioned and must be narrowed only through Compliance/CTO review.

Every `factUse` key is a controlled `ControlledArtifactFactUseKey`. The exact registry artifact contains a machine-readable `factUseDefinitions` entry for each key binding controlled member dimensions, fact kinds, assertion keys, dimensionless-use semantics, join rules, and wrong-kind behavior. Dimension families are packaging metadata only: they never create parallel vocabularies, never expand resolver dimensions, and never broaden access. Empty member-dimension sets are exact for non-snapshot identity/artifact uses and are not implicit wildcards.

| Fact/use | Raw evidence required | Qualified review artifact required | Approval/gate/readiness requirement |
|---|---|---|---|
| observed W-2/1099 evidence state | yes — payroll/tax/contract/source evidence | no for observation state itself | never legal classification or activation by itself |
| legal classification conclusion / approved within scope | underlying factual evidence as scoped | yes — exact review/approval artifact with reviewer authority/scope/valid time/hash | downstream gates still independently owned |
| classification unreviewed/pending/expired/rejected | status evidence where available | no artifact required to represent unreviewed/pending state | dependent uses fail closed where review required |
| compensation method/version | terms/payroll/source evidence | no unless terms approval depends on review under scoped policy | approved versioned terms required for managed-OO modeled economics |
| payroll wage evidence | payroll register/line evidence | no | never contractor settlement or classification approval |
| contractor settlement evidence | settlement/payment evidence | no | never payroll wages or classification approval |
| asset title/lease/control/lien fact | asset/title/lease/finance/UCC evidence | no for observed fact unless legal conclusion claimed | no worker-classification inference |
| operating authority fact | authority/credential evidence | no for observed fact unless legal sufficiency claimed | no activation by itself |
| related-party affirmative fact | yes | required only for verified/approved use or where controlling canon requires | matrix/readiness projection remains compliance-controlled |
| related-party explicit negative/zero/empty fact | yes — source/date/document lineage mandatory | required for verified/approved dependent use | unsupported negative remains unknown |
| independence conclusion/related-party permission | input evidence yes | yes where required by compliance canon | compliance-controlled TP-LP-048 matrix/readiness/gate required |
| party identity mapping | mapping evidence yes | no | mapping approval/audit required; not consent/classification/legal review |
| legally material party merge/split | mapping/identity evidence yes | required when legal/compliance significance is within matrix scope | governed approval/audit; ambiguous links unresolved |
| high-risk company-truck observed-1099 activation | arrangement/worker/asset evidence yes | yes — exact scoped qualified review | owning activation gate must independently allow; otherwise blocked |
| lifecycle termination/suspension/correction transition | transition evidence yes | only when scoped policy requires | owning termination/suspension/correction gate required |
| contract-canon readiness | compliance path evidence yes | as required by compliance canon | compliance-controlled projection only; hybrid resolver never derives it |
| artifact integrity | canonical bytes/hash/version/kind evidence yes | not applicable | mismatch/tamper fails closed |

Rules:

1. “No” means the artifact is not required for that limited evidence state; it does not mean the state is sufficient for any downstream readiness.
2. Unknown applicability fails closed for dependent readiness.
3. Signed elections, generated documents, financing elections, related-party matrices, payroll records, intake documents, and ordinary immutable evidence documents cannot satisfy qualified review/approval slots.
4. Review/approval artifact representation requires exact artifact kind/ID/version/hash/canonical serialization, reviewer identity, non-unknown authority class, factual/arrangement/jurisdiction scope, valid time, and supersession lineage.

## 10. Relationship derivation profile — `HS-REL-DERIVE-1`

Raw source-asserted relationship facts and derived/aggregate relationship facts are distinct. Derived facts are reproducible projections over exact typed input lineage; they are never new evidence and never legal readiness by themselves.


### 10.1 Asserted relationship evidence object — `HS-REL-EVIDENCE-1`

Source-asserted relationship/control/independence evidence is a canonical asserted-evidence object before it can participate in derivation. It is not a loose payload bag and not a derived fact.

```ts
type TriStateFactValue =
  | 'true'
  | 'false'
  | 'unknown'
  | 'not_applicable';

interface AssertedPartyRelationshipEvidence {
  evidenceId: string;
  evidenceRevision: string;
  correctionChainId: string;
  correctsEvidenceRef: {
    evidenceId: string;
    evidenceRevision: string;
    correctionChainId: string;
    payloadSha256: string;
  } | null;
  organizationId: string;
  subjectPartyRef: CanonicalSubjectRef;
  relatedPartyRef: CanonicalSubjectRef | null;
  relationshipType: ControlledRelationshipType;
  direction: ControlledRelationshipDirection;
  overlapRoles: ControlledOverlapRole[];
  ownershipType: ControlledOwnershipType;
  ownershipBasisPoints: number | null;
  decisionIndependenceScopes: ControlledDecisionIndependenceScope[];
  status: ControlledRelationshipEvidenceStatus;
  scopeRef: ControlledScopeRef;
  validFrom: string | null;
  validThrough: string | null;
  observedAt: string;
  sourceObjectRef: SourceObjectRefV2;
  sourceEnvelopeId: string;
  sourceEnvelopePayloadSha256: string;
  payloadSha256: string;
  artifactRefs: ImmutableArtifactRefV2[];
  reviewArtifactRef: ReviewArtifactRefV2 | null;
  vocabularyUse: ControlledVocabularyUse;
  policyUse: GovernancePolicyUse;
}
```

Exact construction rules:

1. `payloadSha256` is SHA-256 over the `HS-CANON-JSON-1` bytes of the complete asserted evidence object excluding `payloadSha256` itself. It includes tenant identity, exact evidence revision, correction-chain identity, correction predecessor or null, controlled relationship values, structured party/scope references, valid/observation times, source object identity/revision/key normalization, artifact/review references, vocabulary use, and policy use.
2. Source-envelope external keys are normalized through the exact source-key tuple and normalization profile/version in `SourceObjectRefV2`. Cross-key identity mapping is separate governed evidence; normalized key equality never implies canonical party identity.
3. Legacy v0.3 relationship values are adapted only through `HS-LEGACY-VOCAB-MAP-1` entries in the exact controlled vocabulary registry. Unmapped raw values fail closed; raw values may survive only as restricted source lineage.
4. `overlapRoles` and `decisionIndependenceScopes` are canonically ordered controlled-value arrays with no duplicates. Empty means no evidence-backed member, not unknown unless explicit unknown semantics are separately represented.
5. `ownershipBasisPoints` is an exact integer from 0 through 10000 when present. `null` means unknown/not evidenced, never zero. Zero requires evidence-backed absence supported by the scoped artifact policy.
6. `reviewArtifactRef` is mandatory only where the exact artifact matrix requires verified/approved dependent use. Presence of a review artifact never converts asserted evidence into a derived fact or legal readiness by itself.
7. Correction/supersession is forward-only. A corrected evidence object remains immutable; the successor carries exact correction-chain identity and `correctsEvidenceRef`.
8. The asserted object is the only canonical evidence input shape for relationship derivation. Adapters must construct it exactly or leave the evidence unresolved/quarantined.

### 10.2 Typed derivation input lineage

```ts
interface DerivedRelationshipInputRef {
  organizationId: string;
  inputKind: 'relationship_evidence' | 'derived_relationship_fact'; // relationship_evidence identifies AssertedPartyRelationshipEvidence
  inputId: string;
  inputRevision: string;
  correctionChainId: string;
  payloadHash: string;
  inputDerivationDigest: string | null;
  artifactRefs: ImmutableArtifactRefV2[];
  validFrom: string | null;
  validThrough: string | null;
  observedAt: string;
  subjectPartyRef: CanonicalSubjectRef;
  relatedPartyRef: CanonicalSubjectRef | null;
  scopeRef: ControlledScopeRef | null;
  inputDigest: string;
}
```

Rules:

1. `inputId` alone is insufficient. Every input carries exact revision, correction-chain identity, payload hash, artifact hash lineage, valid/observation time, tenant, subject/related party, structured scope identity, and — when the input is itself derived — exact input derivation digest.
2. `inputDigest` is independently recomputed as SHA-256 over the `HS-CANON-JSON-1` bytes of the typed input reference fields above, excluding `inputDigest` itself. Producer-supplied input digests are verified, never trusted.
3. Inputs are canonically ordered by the tuple `(inputKind, inputId, inputRevision, correctionChainId, payloadHash, observedAt)` before digesting. Producer order is not evidence.
4. Exact duplicate inputs are deduplicated only when every identity field and payload hash match. Same input identity with different payload hash or competing correction lineage is conflict, not deduplication.
5. If a derived fact is used as input to another derivation, its exact derived-fact revision, correction-chain identity, and derivation digest participate in downstream lineage. For `inputKind: 'derived_relationship_fact'`, `inputRevision` must equal the referenced fact's `derivedFactRevision`, `correctionChainId` must equal the referenced fact's own correction chain, `payloadHash` and `inputDerivationDigest` must both equal the referenced fact's `derivationDigest`, and the reference must not borrow revision/correction identity from the referenced fact's inputs. For `inputKind: 'relationship_evidence'`, `inputDerivationDigest` must be null. Recursive or cyclic derivation lineage is invalid.
6. A replayed superseded derived input is not valid merely because its digest once existed. The resolver/derivation engine must evaluate whether the exact referenced revision is still valid for the requested valid/observation time under forward-only correction rules; superseded, mismatched, or unknown revision/correction lineage produces conflicted/unknown/blocked lineage rather than silent substitution.

### 10.3 Versioned derived-output schemas

`derivedValue` is never `unknown` or free-form. It must conform to the schema selected by `derivationKind` and exact `derivationProfileVersion`/`derivationPolicyUse`.

```ts
type DerivedRelationshipValue =
  | {
      kind: 'ownership_total_direct_indirect';
      directBasisPoints: number | null;
      indirectBasisPoints: number | null;
      totalBasisPoints: number | null;
      unknownComponent: boolean;
      conflictComponent: boolean;
    }
  | {
      kind: 'beneficial_mixed_ownership_summary';
      beneficialBasisPoints: number | null;
      mixedBasisPoints: number | null;
      ownerPartyIds: string[];
      unknownComponent: boolean;
      conflictComponent: boolean;
    }
  | {
      kind: 'common_control_projection';
      commonControlState: 'evidenced' | 'unknown' | 'conflicted' | 'not_applicable';
      controllingPartyIds: string[];
      controlledPartyIds: string[];
    }
  | {
      kind: 'circular_chain_detection';
      circularityState: 'detected' | 'not_detected' | 'unknown';
      cyclePartyIds: string[];
    }
  | {
      kind: 'matrix_completeness';
      completenessState: 'complete' | 'incomplete' | 'conflicted' | 'unknown';
      missingRequiredCellRefs: string[];
      conflictedCellRefs: string[];
    }
  | {
      kind: 'required_party_class_coverage';
      coverageState: 'complete' | 'incomplete' | 'conflicted' | 'unknown';
      missingPartyClasses: ControlledPartyCapacity[];
      conflictedPartyClasses: ControlledPartyCapacity[];
    }
  | {
      kind: 'independence_summary';
      independenceScope: ControlledDecisionIndependenceScope;
      independenceState: 'evidenced_independent' | 'evidenced_not_independent' | 'unknown' | 'conflicted' | 'not_applicable';
      evidenceFailureReasonCodes: ControlledReasonCode[];
    }
  | {
      kind: 'overlap_role_summary';
      overlapRoles: ControlledOverlapRole[];
      overlappingPartyIds: string[];
      unknownComponent: boolean;
      conflictComponent: boolean;
    };
```

Integer basis points must be exact safe integers. Null means unknown, never zero. Arrays have schema-declared deterministic ordering; party IDs and controlled values are canonically sorted unless the schema explicitly defines another order. Any additional derivation kind requires a new registry/policy version and an exact output schema before use. The `kind` discriminator must exactly mirror the controlling `ControlledDerivationKind` value and adds no independent vocabulary; output-state literal families are bounded schema-native literals only inside the exact type-member paths enumerated by the controlled-vocabulary registry schema-native boundary, not reusable business meaning or a shadow registry.

### 10.4 Derived relationship fact shape

```ts
interface DerivedRelationshipFact {
  derivedFactId: string;
  derivedFactRevision: string;
  correctionChainId: string;
  correctsDerivedFactRef: {
    derivedFactId: string;
    derivedFactRevision: string;
    derivationDigest: string;
  } | null;
  organizationId: string;
  derivationKind: ControlledDerivationKind;
  derivationProfileVersion: 'HS-REL-DERIVE-1';
  derivationPolicyUse: GovernancePolicyUse;
  vocabularyRegistryVersion: string;
  vocabularyRegistryDigest: string;
  subjectPartyRef: CanonicalSubjectRef;
  relatedPartyRef: CanonicalSubjectRef | null;
  scopeRef: ControlledScopeRef | null;
  validFrom: string | null;
  validThrough: string | null;
  observedAt: string;
  inputs: DerivedRelationshipInputRef[];
  inputArtifactRefs: ImmutableArtifactRefV2[];
  derivedValue: DerivedRelationshipValue;
  derivationDigest: string;
  provenanceClass: 'derived_internal';
  sourceLineage: SourceObjectRefV2[];
}
```

Derivation digest is SHA-256 over the `HS-CANON-JSON-1` bytes of a schema object containing:

1. tenant, derived-fact ID, exact derived-fact revision, correction-chain identity, exact `correctsDerivedFactRef` or null, derivation kind, exact derivation-profile version, exact `derivationPolicyUse` governance artifact identity, controlled vocabulary registry version/digest, and grammar versions;
2. canonical subject/related party identity and structured scope identity;
3. valid/observation times under `HS-TIME-1`;
4. canonically ordered typed inputs, including exact input IDs/revisions/correction-chain IDs/payload hashes/artifact hash lineage/input digests;
5. exact input artifact refs;
6. the full canonical derived output value selected by the derivation-kind schema;
7. provenance class and source lineage references.

Because the derived output is part of the digest input, materially different outputs cannot share a digest merely because their inputs match. Digest mismatch, missing output schema, wrong derivation kind, missing input lineage, cyclic derivation, duplicate conflict, or unordered/noncanonical input treatment fails closed.

### 10.5 Derivation semantics

1. Derived aggregates include total direct-plus-indirect ownership, beneficial/mixed ownership summaries, common-control conclusions, circular-chain consequences, matrix completeness, required-party-class coverage, independence summaries, and overlap-role summaries.
2. Raw evidence and prior derived revisions remain preserved when derived facts are corrected, restated, or superseded. A correcting derivation creates a new `derivedFactRevision` in the same correction chain with exact `correctsDerivedFactRef`; it never mutates the prior immutable derived fact.
3. Circular, conflicting, incomplete, or unreachable chains produce unknown/conflicted/blocked derived states; they never silently resolve to independence.
4. Raw source rows and derived aggregates are not legal independence, related-party execution permission, or contract-canon readiness by themselves.
5. Compliance-controlled TP-LP-048/related-party matrix and readiness projections remain the owning path for legal/canon readiness.
6. Synthetic non-confidential derivation digest test vectors are required before implementation acceptance. They must include positive reproduction, direct-evidence input, derived-fact input, changed-output digest mismatch, missing-input-revision failure, input derivation-digest mismatch, revision mismatch, correction-chain mismatch, replayed-superseded-derived-input failure, artifact-hash mismatch, correction-chain conflict, and cyclic-lineage failure.

## 11. Failure canon

The following fail closed/quarantine unless an explicit reviewed grammar says otherwise:

- unsupported/missing/mismatched grammar versions;
- malformed canonical JSON, unsupported serialization, or cross-implementation hash disagreement;
- malformed timestamps, mixed timezone semantics, empty intervals, or unregistered null-bound use;
- malformed/reused/cross-tenant canonical IDs;
- unnormalized/unknown source-key normalization or provider key reuse conflicts;
- uncontrolled vocabulary values, unsupported registry versions/digests, or physical labels used as canonical meaning;
- malformed/free-text/wrong-cardinality/cross-tenant structured scope targets;
- unitless/floating money or unitless measurements;
- wrong artifact kind/hash/scope/valid time/reviewer/authority;
- synthetic/manual/shadow data represented as live/reviewed evidence;
- dangling/cyclic/conflicting correction or supersession lineage;
- access outside actor/purpose/tenant/scope entitlement;
- derivation inputs missing exact revision/hash/artifact/time lineage, derived outputs outside their versioned schema, or derivation digests omitting canonical output;
- stale persisted projections outside their declared valid/observation time and grammar/policy versions.

## 12. Validation contract

The shared grammar layer is not acceptable unless all of the following are true:

1. Independent implementations produce identical canonical bytes and SHA-256 hashes for the same schema-valid input.
2. Malformed/unsupported canonicalization, tuple, batch metadata, or producer hash disagreement fails closed.
3. Timestamp normalization, interval boundaries, equal-boundary handling, null-bound registry behavior, and overlap comparisons are reproducible.
4. External ID normalization profiles, normalization versions, rotation/reuse/retirement, and cross-key identity separation are reproducible.
5. Unknown/unmapped vocabulary values never acquire canonical meaning silently; the exact registry artifact version/digest is machine-visible.
5A. `G1-VOCAB-REGISTRY-ARTIFACT`: the registry artifact is exact, versioned, semantically defined, owned, digestible, immutable, and participates in downstream identity.
5B. `G1-SCOPE-REFERENCE-GRAMMAR`: scope targets are structured, typed, tenant-safe, versioned, digestible, and free of display-name/free-text canonical identity.
6. Money without currency, floating money, unitless measurements, and missing measurements fail closed or remain unknown as specified.
7. Artifact/review applicability follows the versioned matrix; wrong-kind/reviewerless/unknown-authority/stale/hash-mismatched review artifacts fail closed.
8. Derived relationship facts carry exact derivation-profile/governance-policy identity, typed input lineage, schema-controlled output/digest, and never masquerade as raw evidence or legal readiness. Bare `derivationPolicyVersion` strings are invalid successor state.
8A. `G1-REL-DERIVE-DIGEST-CONGRUENCE`: input revision/hash/artifact/time lineage, canonical derived output, deterministic ordering, correction handling, and digest reproduction are congruent.
8B. `G1-DERIVED-FACT-REVISION-LINEAGE`: derived facts carry exact revision/correction-chain/corrects lineage; derived inputs bind the referenced fact's own revision, correction chain, and derivation digest; superseded or mismatched derived inputs fail closed.
8C. `G1-SCOPE-POLICY-ARTIFACT-IDENTITY`: controlled scope references carry exact vocabulary identity, population references bind exact population/registry digests, and artifact/adaptation/access policy uses bind exact governance-policy artifact identity.
9. Provenance, sensitivity, actor/purpose access, minimum-necessary projection, and audit behavior are machine-visible.
10. Legal hold, privacy pressure, backup/restore, archival/export, replay, correction, and restatement never mutate historical evidence or falsify lineage.

## 13. Open decisions requiring disposition

Before implementation, CTO/architecture must disposition:

1. final ownership of canonical serialization/hash and control-total grammar;
2. physical storage/generation mechanism for the exact logical vocabulary registry artifact;
3. actor/authentication/authorization integration boundaries;
4. retention durations and jurisdiction-specific privacy/legal-hold policy with Compliance/counsel;
5. whether canonical IDs are physically UUID columns/text and how legacy IDs are adapted;
6. final physical layer/scope indexing and reason-code ownership across control planes;
7. migration ordering/numbering, assigned only by the migration steward after freeze sequencing.

## 14. Explicit non-goals

This contract does not authorize or design:

- implementation libraries, database DDL, migrations, APIs, UI, resolver logic, adapters, or deployment;
- selection of a production canonicalization package without separate review;
- legal retention periods, classification conclusions, employment decisions, payroll execution, settlement posting, contract generation, signing, activation, or write-back;
- mutation of exact v0.3-reviewed hybrid-domain artifacts;
- copying confidential oracle/fixture values into the repository;
- automation that overrides Compliance, CTO, payroll, settlement, legal, migration-steward, or external-operations control planes.
