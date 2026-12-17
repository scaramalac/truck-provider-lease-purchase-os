# Hybrid Operating Model Canonical Grammar Contract

**Status:** G1 design contract, v0.1 — queued off-integration hardening candidate.
**Date:** 2026-12-17 UTC
**Lane:** software-factory / domain architecture
**Companion contracts:** source-envelope/import, canonical entity topology, and dimension snapshot resolver candidates
**Binding posture:** design-only. This document authorizes no schema migration, product-code implementation, resolver implementation, source adapter, production activation, payroll execution, settlement posting, contract generation, worker classification, employment decision, money movement, or live external adapter write.
**Candidate relationship:** additive hardening companion. It does not amend the exact Compliance-reviewed v0.3 domain-contract/implementation-plan artifacts. It is intended to be composed into v0.2 revisions of the source-envelope, snapshot-resolver, and canonical-entity candidates. Adoption requires CTO/architecture and Compliance review under the current freeze/batch posture.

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
| Provenance/data-classification registry | `HS-PROVENANCE-1` |
| Exact money/measurement profile | `HS-UNITS-1` |
| Artifact/review requirement matrix | `HS-ARTIFACT-MATRIX-1` |
| Relationship-derivation profile | `HS-REL-DERIVE-1` |

Rules:

1. Unsupported, missing, malformed, or mismatched grammar versions fail closed.
2. Grammar versions are immutable once used for evidence. Corrections create a new version with explicit supersession and migration/restatement policy.
3. Producer-supplied hashes, normalization claims, vocabulary versions, or grammar versions are inputs to verify, never proof by themselves.
4. Cross-implementation disagreement in canonical bytes, digests, timestamps, normalized keys, or controlled-vocabulary interpretation fails closed.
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
type CanonicalSubjectKind =
  | 'operating_arrangement'
  | 'worker_engagement'
  | 'asset_arrangement'
  | 'program_enrollment'
  | 'party'
  | 'party_relationship'
  | 'artifact'
  | 'gate_decision'
  | 'financial_coverage'
  | 'unresolved_subject'
  | 'other_controlled_subject';

interface CanonicalSubjectRef {
  organizationId: string;
  subjectKind: CanonicalSubjectKind;
  canonicalId: string | null;
  unresolvedKey: string | null;
}
```

Exactly one of `canonicalId` or `unresolvedKey` is present for unresolved-capable subjects. Display names and external IDs are not valid subject identity.

### 4.3 Actor references

Requesters, reviewers, mapping approvers, services, and evidence submitters are actors, not source objects.

```ts
type ActorKind =
  | 'user'
  | 'service'
  | 'system_job'
  | 'external_reviewer'
  | 'synthetic_test_actor'
  | 'unknown_actor';

interface ActorRef {
  organizationId: string;
  actorKind: ActorKind;
  actorId: string | null;
  authorityClass: ControlledActorAuthorityClass;
  purpose: ControlledResolutionPurpose | null;
  authenticationContextRef: string | null;
  synthetic: boolean;
}
```

Unknown or synthetic actors cannot satisfy qualified review, legal approval, production activation, or live-evidence requirements.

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

## 6. Controlled vocabulary registry — `HS-VOCAB-1`

```ts
type ControlledDimensionKey = string;
type ControlledFactKind = string;
type ControlledAssertionKey = string;
type ControlledReasonCode = string;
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
type ControlledActorAuthorityClass = string;
type ControlledResolutionPurpose = string;
type ControlledScopeKind = string;
type ControlledDerivationKind = string;

interface ControlledScopeRef {
  scopeKind: ControlledScopeKind;
  scopeValue: string;
  jurisdictionScope: string | null;
  validFrom: string | null;
  validThrough: string | null;
}
```

These logical types are distinct even when their physical representation is a string. Their permissible values come only from the versioned registry; they are not free-text producer input.

Implementation-grade contracts must use versioned controlled vocabularies rather than uncontrolled raw strings for:

- source systems, source object types, source entity kinds, providers, environments, capability classes;
- canonical subject kinds, actor kinds, actor authority classes, resolution purposes;
- dimensions, fact kinds, assertion keys, layer/scope kinds, reason codes;
- artifact kinds, review authority classes, factual/arrangement/jurisdiction scope classes;
- operating models, observed worker relationships, classification review statuses, compensation methods/channels;
- equipment use models, party intrinsic kinds, party capacities/roles, relationship types/directions, ownership types, overlap roles, decision-independence scopes;
- currencies, measurement units, provenance classes, sensitivity/data-classification classes;
- activation gate kinds, gate statuses, control-plane ownership classes.

Rules:

1. Vocabulary registries are versioned and immutable once evidence uses them.
2. Unknown/unmapped external values map to explicit `unknown`/quarantine states with the raw value preserved in restricted lineage where lawful; they are never coerced into a canonical meaning.
3. Deprecated values remain interpretable for historical evidence but are not valid for new writes unless the registry says so.
4. Vocabulary version participates in digest/replay inputs where it affects meaning.
5. Raw strings may exist at the ingestion boundary only as untrusted input before controlled-vocabulary validation.

## 7. Provenance, sensitivity, access, audit, and retention — `HS-PROVENANCE-1`

### 7.1 Provenance classes

```ts
type EvidenceProvenanceClass =
  | 'live_external'
  | 'sandbox_external'
  | 'manual_internal'
  | 'imported_csv'
  | 'synthetic_mock'
  | 'shadow_replay'
  | 'derived_internal'
  | 'restatement_projection'
  | 'unknown_provenance';
```

Rules:

1. Every governed fact, evidence reference, snapshot, derived fact, and digest input carries a provenance class.
2. Synthetic/mock/shadow/manual data cannot masquerade as live external or reviewed evidence.
3. Derived/internal projections must never be represented as raw source assertions.
4. Provenance class does not itself establish truth, legality, approval, or activation eligibility.

### 7.2 Sensitivity/data classification

```ts
type EvidenceSensitivityClass =
  | 'operational_internal'
  | 'financial_confidential'
  | 'employment_sensitive'
  | 'legal_compliance_sensitive'
  | 'relationship_sensitive'
  | 'identity_sensitive'
  | 'synthetic_nonconfidential';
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

## 9. Artifact/review requirement matrix — `HS-ARTIFACT-MATRIX-1`

The following initial logical matrix controls when raw evidence, review artifacts, approval decisions, gate decisions, and readiness projections are required. It is versioned and must be narrowed only through Compliance/CTO review.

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

Raw source-asserted relationship facts and derived/aggregate relationship facts are distinct.

```ts
interface DerivedRelationshipFact {
  derivedFactId: string;
  organizationId: string;
  derivationKind: ControlledDerivationKind;
  derivationPolicyVersion: string;
  subjectPartyId: string;
  relatedPartyId: string | null;
  validFrom: string | null;
  validThrough: string | null;
  observedAt: string;
  inputRelationshipEvidenceIds: string[];
  inputArtifactRefs: ImmutableArtifactRef[];
  derivedValue: unknown;
  derivationDigest: string;
  provenanceClass: 'derived_internal';
  sourceLineage: SourceObjectRef[];
}
```

Rules:

1. Derived aggregates include total direct-plus-indirect ownership, beneficial/mixed ownership summaries, common-control conclusions, circular-chain consequences, matrix completeness, and required-party-class coverage.
2. Derivation digest is `HS-CANON-JSON-1` SHA-256 over the exact input evidence IDs/revisions/artifact hashes, derivation policy/version, valid/observation times, and canonical subject identity.
3. Raw evidence remains preserved when derived facts are corrected, restated, or superseded.
4. Circular, conflicting, incomplete, or unreachable chains produce unknown/conflicted/blocked derived states; they never silently resolve to independence.
5. Raw source rows and derived aggregates are not legal independence, related-party execution permission, or contract-canon readiness by themselves.
6. Compliance-controlled TP-LP-048/related-party matrix and readiness projections remain the owning path for legal/canon readiness.

## 11. Failure canon

The following fail closed/quarantine unless an explicit reviewed grammar says otherwise:

- unsupported/missing/mismatched grammar versions;
- malformed canonical JSON, unsupported serialization, or cross-implementation hash disagreement;
- malformed timestamps, mixed timezone semantics, empty intervals, or unregistered null-bound use;
- malformed/reused/cross-tenant canonical IDs;
- unnormalized/unknown source-key normalization or provider key reuse conflicts;
- uncontrolled vocabulary values used as canonical meaning;
- unitless/floating money or unitless measurements;
- wrong artifact kind/hash/scope/valid time/reviewer/authority;
- synthetic/manual/shadow data represented as live/reviewed evidence;
- dangling/cyclic/conflicting correction or supersession lineage;
- access outside actor/purpose/tenant/scope entitlement;
- stale persisted projections outside their declared valid/observation time and grammar/policy versions.

## 12. Validation contract

The shared grammar layer is not acceptable unless all of the following are true:

1. Independent implementations produce identical canonical bytes and SHA-256 hashes for the same schema-valid input.
2. Malformed/unsupported canonicalization, tuple, batch metadata, or producer hash disagreement fails closed.
3. Timestamp normalization, interval boundaries, equal-boundary handling, null-bound registry behavior, and overlap comparisons are reproducible.
4. External ID normalization profiles, normalization versions, rotation/reuse/retirement, and cross-key identity separation are reproducible.
5. Unknown/unmapped vocabulary values never acquire canonical meaning silently.
6. Money without currency, floating money, unitless measurements, and missing measurements fail closed or remain unknown as specified.
7. Artifact/review applicability follows the versioned matrix; wrong-kind/reviewerless/unknown-authority/stale/hash-mismatched review artifacts fail closed.
8. Derived relationship facts carry policy/version/input lineage/digest and never masquerade as raw evidence or legal readiness.
9. Provenance, sensitivity, actor/purpose access, minimum-necessary projection, and audit behavior are machine-visible.
10. Legal hold, privacy pressure, backup/restore, archival/export, replay, correction, and restatement never mutate historical evidence or falsify lineage.

## 13. Open decisions requiring disposition

Before implementation, CTO/architecture must disposition:

1. final ownership of canonical serialization/hash and control-total grammar;
2. exact vocabulary registry storage/versioning mechanism;
3. actor/authentication/authorization integration boundaries;
4. retention durations and jurisdiction-specific privacy/legal-hold policy with Compliance/counsel;
5. whether canonical IDs are physically UUID columns/text and how legacy IDs are adapted;
6. controlled layer/scope vocabularies and reason-code ownership across control planes;
7. migration ordering/numbering, assigned only by the migration steward after freeze sequencing.

## 14. Explicit non-goals

This contract does not authorize or design:

- implementation libraries, database DDL, migrations, APIs, UI, resolver logic, adapters, or deployment;
- selection of a production canonicalization package without separate review;
- legal retention periods, classification conclusions, employment decisions, payroll execution, settlement posting, contract generation, signing, activation, or write-back;
- mutation of exact v0.3-reviewed hybrid-domain artifacts;
- copying confidential oracle/fixture values into the repository;
- automation that overrides Compliance, CTO, payroll, settlement, legal, migration-steward, or external-operations control planes.
