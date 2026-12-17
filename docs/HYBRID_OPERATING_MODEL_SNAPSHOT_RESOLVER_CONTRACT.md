# Hybrid Operating Model Dimension Snapshot Resolver Contract

**Status:** G1 design contract, v0.2 — queued off-integration hardening candidate responsive to Compliance SSR-R1 through SSR-R6.
**Date:** 2026-12-17 UTC
**Lane:** software-factory / domain architecture
**Controlling domain contract:** `docs/HYBRID_OPERATING_MODEL_DOMAIN_CONTRACT.md` v0.3 candidate
**Related source contract:** `docs/HYBRID_OPERATING_MODEL_SOURCE_CONTRACT.md` v0.2 hardening candidate
**Shared grammar:** this v0.2 candidate composes `docs/HYBRID_OPERATING_MODEL_CANONICAL_GRAMMAR_CONTRACT.md` for canonical serialization/hash, time, identity, source-key normalization, controlled vocabularies, provenance, access/audit/retention, exact units, artifact requirements, and relationship-derivation grammar.
**Binding posture:** design-only. This document authorizes no schema migration, product-code implementation, resolver implementation, database access path, production activation, payroll execution, settlement posting, contract generation, worker classification, employment decision, money movement, or live external adapter write.
**Candidate relationship:** additive companion candidate. It does not amend the exact Compliance-reviewed v0.3 domain-contract/implementation-plan artifacts; adoption requires its own CTO/architecture and Compliance review under the current freeze/batch posture.

## 0. Purpose

The hybrid operating model depends on a reproducible dimension snapshot: one explicit composition of operating arrangement, worker engagement, asset arrangement, party relationship evidence, program enrollment, completeness state, contract-canon readiness projection, activation-gate decisions, and source lineage at a declared valid time and observation time.

This contract defines the resolver semantics for that snapshot. It exists so financial truth, opportunity/portfolio analytics, control/risk, outcome/value ledger, decision/AI, and future implementation PRs cannot invent conflicting local resolution rules.

The controlling v0.3 domain contract defines the snapshot shape and service catalog. This companion defines how resolution must behave when facts are missing, corrected, superseded, ambiguous, conflicted, stale, wrong-scope, wrong-tenant, artifact-mismatched, or valid only for a particular time/jurisdiction.

## 0.1 Hardened dependency posture

This resolver is composable only with the hardened source-envelope v0.2 candidate and the shared canonical grammar contract. It must not consume the superseded source-envelope v0.1 grammar, raw source rows, convenience projections, or unversioned correction/hash/time semantics. Because the v0.2 companions are being revised as one mutually dependent design set, exact reviewed candidate SHAs must be pinned in lane evidence at CTO/architecture/Compliance adoption time; implementation must use those exact reviewed versions, not floating branch state.

Pinned upstream companion candidates for this v0.2 resolver contract: shared grammar canonical LF SHA-256 `46104081ed3ddf7dbe36182c680bd19543f9f23ae5453f2d2476008592423a6e`; source-envelope v0.2 canonical LF SHA-256 `b1b94ebee37bdda25e7fb9d0eceb2093b36ab31d6812a36a94ef5780c0a7af7d`; canonical-entity v0.2 canonical LF SHA-256 `bc67cc65bdf39ca115ff1f5c7dd5ae99c923777c7cee156feab3da7d79f69b72`. Resolver subject, party, actor, arrangement, relationship, source-key, and artifact identity must use the pinned entity topology, not a parallel identity model.

Source-object acceptance, quarantine, conflict, stale/out-of-scope valid time, artifact mismatch, exact-unit failure, and correction-congruence failure become resolver facts, unknown/blocked states, or absent evidence according to the hardened source-envelope rules. They never become silent defaults.

## 1. Resolver canon

1. **Read-only derivation.** Snapshot resolution is a deterministic read/projection over canonical facts and registered control-plane decisions. It must not mutate arrangements, worker engagements, artifacts, gates, payroll, settlement, contracts, or source rows.
2. **No silent inference.** Operating model, observed worker relationship, classification review, compensation method, pay channel, asset ownership/control, party independence, authority, payer, jurisdiction, and time are independent dimensions. None may be inferred solely from another.
3. **Unknown remains explicit.** Missing facts produce unresolved dimension entries or materially incomplete snapshots. Null/omission is not false, zero, independent, approved, or ready.
4. **Conflict is visible.** Compatible duplicate evidence may corroborate; incompatible authoritative facts produce conflict state. Last-write-wins is prohibited.
5. **Time is three-dimensional.** Valid time, observation/ingestion time, and source event time remain separate. A snapshot request must state valid time and observation time independently.
6. **Corrections are lineage, not overwrite.** A correction may supersede an exact prior fact only through explicit revision/supersession lineage. It never rewrites prior observations or historical snapshot lineage.
7. **Artifact identity is exact.** Artifact kind, ID, version, lowercase SHA-256 hash, canonical serialization, scope, valid time, and supersession lineage must match. Hash/scope/kind mismatches fail closed.
8. **Domain completeness is not legal readiness.** `domain_complete` only means required hybrid dimensions resolved for the requested time/scope. It never implies classification approval, contract readiness, signing readiness, payroll readiness, settlement-posting eligibility, or external activation.
9. **Gates are consumed, not executed.** The resolver may project owning-control-plane gate decisions. It may directly represent only source-observed existence and synthetic analytical visibility; it must not execute or approve contract, payroll, settlement, external operational, termination, suspension, or correction transitions.
10. **Tenant isolation is structural.** Cross-tenant facts, artifacts, mappings, source lineage, party IDs, and gate decisions are invalid even if identifiers happen to match.

## 2. Resolution request contract

```ts
type SnapshotPurpose =
  | 'financial_truth'
  | 'opportunity_portfolio'
  | 'control_risk'
  | 'outcome_value'
  | 'decision_ai'
  | 'internal_analysis'
  | 'audit_explanation';

type SnapshotSubjectSelector =
  | { kind: 'operating_arrangement'; operatingArrangementId: string }
  | { kind: 'worker_engagement'; workerEngagementId: string }
  | { kind: 'asset_arrangement'; assetArrangementId: string }
  | { kind: 'program_enrollment'; programEnrollmentId: string }
  | { kind: 'source_object'; sourceObjectRef: SourceObjectRef }
  | { kind: 'snapshot_replay'; dimensionSnapshotId: string; expectedSnapshotDigest: string };

interface ResolverGrammarVersions {
  canonicalSerialization: 'HS-CANON-JSON-1';
  time: 'HS-TIME-1';
  identity: 'HS-ID-1';
  sourceKeyNormalization: 'HS-SRCKEY-NORM-1';
  vocabulary: 'HS-VOCAB-1';
  provenance: 'HS-PROVENANCE-1';
  units: 'HS-UNITS-1';
  artifactMatrix: 'HS-ARTIFACT-MATRIX-1';
  relationshipDerivation: 'HS-REL-DERIVE-1';
}

interface ResolveDimensionSnapshotRequest {
  organizationId: string;
  subject: SnapshotSubjectSelector;
  validAt: string;
  observedAt: string;
  actor: ActorRef;
  purpose: SnapshotPurpose;
  requiredDimensions: ControlledDimensionKey[];
  includeGateDecisions: boolean;
  includeContractCanonReadiness: boolean;
  resolutionPolicyVersion: string;
  digestInputSchemaVersion: 'HS-SNAPSHOT-DIGEST-1';
  grammarVersions: ResolverGrammarVersions;
  sourceEnvelopeContractVersion: string;
  accessPolicyVersion: string;
  requestAuditRef: string | null;
}
```

Rules:

- `organizationId` is mandatory and scope-enforcing.
- Exactly one subject selector is allowed. Composite selectors are prohibited because they hide ambiguity.
- `validAt` and `observedAt` are mandatory canonical `HS-TIME-1` UTC timestamps. `validAt` is the operational time being analyzed; `observedAt` is the knowledge cutoff. They must not be silently collapsed to “now.”
- `actor` is the authenticated user/service/system actor making the request. It is distinct from source lineage. Unknown actors cannot access sensitive dimensions, and synthetic actors cannot represent live/reviewed authority.
- `purpose` is a controlled resolution purpose under `HS-VOCAB-1`; access, minimum-necessary projection, and read-audit behavior are purpose-dependent.
- `resolutionPolicyVersion`, `digestInputSchemaVersion`, every grammar version, source-envelope contract version, access policy version, and controlled vocabulary version are mandatory. Unsupported/missing/mismatched versions fail closed.
- `requiredDimensions` uses the versioned controlled dimension vocabulary, not arbitrary strings. A caller may request more dimensions than the default but may not weaken canonical minimums for its purpose.
- `includeGateDecisions` and `includeContractCanonReadiness` control projection inclusion only. Omission never means eligible or ready.
- `snapshot_replay` is verification-only and must match the exact immutable snapshot digest. Replay cannot be used to expand authority.
- `requestAuditRef` references access/replay audit lineage where sensitive dimensions are resolved. It does not replace the required audit event.

## 3. Versioned fact model

The resolver consumes versioned facts, not mutable convenience fields.

```ts
interface VersionedFact<T> {
  factId: string;
  factKind: ControlledFactKind;
  organizationId: string;
  subjectRef: CanonicalSubjectRef;
  dimension: ControlledDimensionKey;
  assertionKey: ControlledAssertionKey;
  scopeRef: ControlledScopeRef | null;
  value: T;
  validFrom: string | null;
  validThrough: string | null;
  validBoundRegistryVersion: 'HS-TIME-1';
  sourceEventAt: string | null;
  observedAt: string;
  sourceRevision: string;
  correctionChainId: string;
  payloadHash: string;
  provenanceClass: EvidenceProvenanceClass;
  sensitivityClass: EvidenceSensitivityClass;
  evidenceDocumentRef: ImmutableArtifactRef | null;
  supersedesFactId: string | null;
  sourceLineage: SourceObjectRef[];
}
```

A fact is eligible for a snapshot only when all of the following hold:

1. tenant matches the request;
2. valid interval contains `validAt` under `HS-TIME-1`, with null bounds interpreted only through the central fact-kind null-bound registry;
3. `observedAt` of the fact is less than or equal to the request observation cutoff;
4. the fact has not been superseded by an eligible correction for the same fact identity at the requested observation cutoff;
5. required evidence/artifact references are exact and valid for the requested scope under `HS-ARTIFACT-MATRIX-1`;
6. the fact kind is authoritative for the dimension under the source-authority matrix;
7. provenance, sensitivity, controlled vocabulary, exact-unit, source-key normalization, and correction-congruence requirements are satisfied;
8. the requesting actor/purpose is entitled to the fact's sensitivity class, or the fact is excluded/redacted according to the access policy rather than silently treated as absent.

Null valid bounds are not universal defaults. The central `HS-TIME-1` registry defines whether null means unknown validity, evidence-backed open-ended validity, invalid input, or not applicable. Unknown validity prevents use where time-scoped precision is required.

### 3.1 Fact identity grammar

Fact identity is the controlled tuple:

`(organizationId, factKind, canonicalSubjectRef, dimension, assertionKey, scopeRef, validIntervalSemantics, correctionChainId)`

Rules:

1. `canonicalSubjectRef` identifies the canonical arrangement/engagement/asset/party/relationship/artifact/gate/financial subject or explicit unresolved subject. It is never merely a source object.
2. `sourceLineage` preserves the source objects that evidenced/projected the fact. It is separate from subject identity.
3. `ActorRef` identifies the requester/reviewer/mapping approver/service. It is never a `SourceObjectRef`.
4. Dimension, fact kind, assertion key, scope kind, subject kind, purpose, reason code, artifact kind, provenance, sensitivity, currency/unit, and layer/scope values use `HS-VOCAB-1` controlled vocabularies.
5. Display names, external IDs, provider labels, or convenience strings must not participate in canonical fact identity or digest identity.
6. Corrections share `correctionChainId` and link exact predecessors through `supersedesFactId`; competing chains conflict rather than selecting last-write-wins.

## 4. Deterministic resolution pipeline

Resolution must follow this sequence. Implementations may optimize internally only if externally indistinguishable.

### 4.1 Validate request and tenant scope

Reject malformed times, missing policy/grammar/vocabulary versions, missing subject selectors, composite/ambiguous selectors, unsupported purposes, missing/unauthenticated actor identity, unauthorized purpose/scope access, empty required-dimension sets, uncontrolled dimension values, and cross-tenant references. These are request errors, not `materially_incomplete` facts.

### 4.2 Resolve exactly one anchor

Resolve the subject anchor by canonical ID or exact source-object lineage. If the source object maps to multiple canonical anchors, no canonical anchor, or only a proposed/rejected/conflicted mapping, resolution must represent the ambiguity explicitly. Name, contact, VIN-fragment, or display-label similarity must not resolve the anchor.

### 4.3 Collect candidate facts

Collect authoritative versioned facts for the anchor and directly scoped associated arrangement/engagement/equipment/party dimensions. Collection is limited to the tenant, valid time, observation cutoff, actor/purpose entitlement, and source-authority matrix. Raw source rows are not consumed directly; they must already be projected into governed canonical facts through the hardened source-envelope contract with source lineage, provenance, sensitivity, controlled vocabulary, exact-unit validation, and correction congruence intact.

### 4.4 Apply correction and supersession lineage

For each fact identity, choose at most one current fact at the observation cutoff after explicit supersession. A correction is eligible only when it references the exact superseded fact/revision and preserves tenant/scope compatibility. Competing corrections without a single ordered lineage create conflict, not arbitrary selection.

### 4.5 Resolve each independent dimension

Resolve dimensions independently:

- operating arrangement family;
- observed worker relationship evidence;
- classification review status/artifact;
- compensation method and version;
- compensation/pay channel;
- payer/employing or contracting entity;
- asset title/possession/control/lease/lien/authority facts;
- party relationship/control/independence evidence;
- operating authority;
- work and governing-law jurisdiction;
- program enrollment/terms version;
- artifact/evidence validity.

A dimension may be resolved, explicitly unknown, governed not-applicable, conflicted, or blocked. No dimension may be silently omitted.

`not_applicable` is itself a governed fact/decision, not an absence shape. It is valid only when the fact-kind contract permits NA and the decision carries actor/authority, controlled reason code, factual/arrangement/jurisdiction scope, valid time, evidence/artifact lineage where required, supersession lineage, and provenance. NA must never be inferred from omission, convenience defaults, zero amounts, absent rows, labels, or consumer purpose. Unsupported NA is unknown or blocked for dependent readiness and cannot produce `domain_complete`. NA evidence participates in digest and replay verification.

### 4.6 Detect conflicts and blocked integrity states

After independent resolution, compare facts only within the same dimension/fact scope. Incompatible authoritative values produce conflict. Artifact/hash/scope/tenant/validity integrity failures produce blocked state. Cross-dimensional tension is usually risk/analytical signal, not automatically a domain conflict unless the controlling contract defines the facts as mutually inconsistent.

### 4.7 Project contract-canon readiness without deriving it

If requested, consume the compliance-controlled `ContractCanonReadiness` projection exactly. The resolver must not derive package applicability, signed elections, artifact sufficiency, material blank clearance, financing election completeness, TP-LP-048 matrix completeness, related-party execution permission, signing blockers, or counsel/business approval independently. Null/not-evaluated remains no readiness inference.

### 4.8 Project activation-gate decisions without executing them

If requested, consume gate-specific decisions from owning control planes. Every decision must carry tenant, jurisdiction scope, valid time, machine-readable required-evidence codes, exact evidence artifact lineage, owning authority, decision time, reason codes, and audit-event reference. Wrong-tenant, wrong-jurisdiction, stale, wrong-scope, missing-lineage, or hash-mismatched decisions are blocked/not usable rather than silently ignored.

### 4.9 Compute completeness and unresolved dimensions

Compute `domain_complete`, `materially_incomplete`, `conflicted`, or `blocked` according to section 6. Compute machine-readable unresolved dimension and conflict reason lists. Human-readable explanations may accompany but never replace machine codes.

### 4.10 Compute reproducibility digest

The snapshot must carry `snapshotDigest`, a lowercase SHA-256 digest over the exact `HS-CANON-JSON-1` canonical bytes of the versioned `HS-SNAPSHOT-DIGEST-1` input schema. The digest input includes:

1. resolution policy version, digest-input schema version, controlled vocabulary versions, access policy version, and all grammar versions;
2. tenant and canonical subject selector;
3. canonical valid/observed timestamps under `HS-TIME-1`;
4. exact input fact IDs/fact identity tuples/revisions/correction-chain IDs/payload hashes/provenance/supersession lineage;
5. exact artifact kind/ID/version/hash/canonical serialization/scope/valid-time references;
6. exact gate decision IDs/revisions/valid scopes where included;
7. resolved dimension values, NA evidence/decision lineage, completeness state, and controlled reason codes;
8. redaction/access-projection policy version where sensitive fields are purpose-limited.

Digest input schema rules:

- arrays have schema-declared deterministic ordering;
- null and absent fields remain distinct;
- exact decimal and integer representations follow `HS-UNITS-1`;
- timestamps use canonical `HS-TIME-1` UTC form;
- Unicode treatment follows the field-specific normalization profile before schema validation;
- artifact references are structured objects, not display strings;
- actor identity is not embedded unnecessarily in the evidence digest; purpose/access-policy identity is included, while exact actor access is captured in audit lineage.

Non-confidential synthetic digest test vectors are required before implementation acceptance. Independent implementations must produce identical canonical bytes/digests or fail closed. The digest is reproducibility/evidence infrastructure, not a substitute for database identity and not a certification hash.

## 5. Snapshot result contract

```ts
type DimensionResolutionState =
  | 'resolved'
  | 'unknown'
  | 'not_applicable'
  | 'conflicted'
  | 'blocked';

interface DimensionResolution<T> {
  dimension: ControlledDimensionKey;
  state: DimensionResolutionState;
  value: T | null;
  valueFactRefs: string[];
  unresolvedReasonCodes: ControlledReasonCode[];
  conflictReasonCodes: ControlledReasonCode[];
  blockingReasonCodes: ControlledReasonCode[];
  validFrom: string | null;
  validThrough: string | null;
  sourceLineage: SourceObjectRef[];
  provenanceClass: EvidenceProvenanceClass | null;
  sensitivityClass: EvidenceSensitivityClass | null;
  notApplicableDecisionRef: string | null;
}

interface ResolveDimensionSnapshotResult {
  outcome: 'resolved' | 'request_error';
  snapshot: DimensionSnapshot | null;
  dimensionResolutions: DimensionResolution<unknown>[];
  snapshotDigest: string | null;
  resolutionPolicyVersion: string;
  digestInputSchemaVersion: 'HS-SNAPSHOT-DIGEST-1';
  grammarVersions: ResolverGrammarVersions;
  accessProjectionDigest: string | null;
  readAuditEventRef: string | null;
  requestErrors: Array<{ code: ControlledReasonCode; message: string }>;
  explanationLineage: SourceObjectRef[];
}
```

Rules:

- `request_error` means the request itself was malformed or prohibited. It is distinct from valid domain incompleteness.
- A successful outcome may still produce a `blocked`, `conflicted`, or `materially_incomplete` snapshot. That is truthful resolution, not resolver failure.
- `DimensionSnapshot` remains the v0.3 canonical shape. The additional per-dimension explanation array is diagnostic/projection metadata and must not become a parallel truth model.
- `snapshotDigest` is mandatory for successful snapshots.
- Empty unresolved/conflict/blocking arrays mean explicitly none, not unknown.

## 6. Completeness decision table

| Snapshot state | Required condition | Consumer meaning |
|---|---|---|
| `domain_complete` | Every required dimension is `resolved` or governed/evidenced `not_applicable`; no required dimension is unknown/conflicted/blocked; artifact integrity, access, provenance, exact-unit, and time-scope checks used by the resolution pass | Hybrid dimensions are complete for this exact time/scope/purpose only. No legal/payroll/settlement/activation readiness is implied. |
| `materially_incomplete` | At least one required dimension is unknown or missing required evidence, and no higher-precedence conflict/blocked state applies | Missing information is material. Consumers must carry incompleteness or block dependent use. |
| `conflicted` | Two or more authoritative eligible facts disagree within a required dimension/fact scope and no explicit supersession resolves them | Consumers must not choose a side locally. Escalate/resolve through governed correction or evidence. |
| `blocked` | Artifact hash/kind/scope/tenant/validity mismatch, prohibited derivation, wrong-scope gate use, hard high-risk block, or other integrity condition makes use unsafe | Dependent use fails closed. This is stronger than incomplete/conflicted. |

Precedence when multiple states are present: `blocked` first, then `conflicted`, then `materially_incomplete`, then `domain_complete`. This precedence is for the summary state only; all underlying dimension states remain visible.

## 7. Dimension-specific resolution requirements

### 7.1 Operating model

Resolve from arrangement facts only. Worker relationship evidence, compensation method, equipment possession, tax form shape, or portal labels must not infer the operating model. Missing arrangement evidence is unknown/materially incomplete for arrangement-dependent uses.

### 7.2 Worker relationship evidence

Resolve observed W-2/1099/unknown/not-applicable from scoped worker-engagement evidence. A tax/payroll/contract document is observed evidence only. Classification review remains separate. Observed-1099 company-truck arrangements carry the high-risk design posture and new activation remains blocked pending qualified review.

### 7.3 Classification review

Resolve only exact review artifacts with reviewer identity/authority, factual scope, arrangement scope, jurisdiction, valid time, hash/canonical serialization, and supersession lineage. Signed elections, generated documents, financing elections, related-party matrices, payroll records, and management checkboxes are not classification review artifacts.

### 7.4 Compensation method/version and pay channel

Resolve method/version from authoritative terms, payroll, or source evidence according to the source-authority matrix. W-2 percentage pay remains wages. Contractor settlement and payroll channels never cross-post or merge. Null amount/coverage is unknown, not zero.

### 7.5 Asset arrangement

Resolve title owner, possession/control party, lessee, lessor, lienholder, and authority independently. Possession/control never implies ownership. Equipment arrangement facts never imply worker classification.

### 7.6 Party relationship/control/independence

Use tri-state-plus-NA facts. Evidenced absence requires evidence source/date/document lineage. Omission is unknown. Direct/indirect ownership, common control, family/proxy/nominee, support/guarantee/dependence, overlap roles, and leasing/pricing/credit/disposition independence remain independently visible. Conflicting or missing matrix party classes fail closed for dependent readiness.

### 7.7 Payer and jurisdiction

Resolve actual payer/employing or contracting entity and period-scoped work/governing-law jurisdiction independently. Dispatch control does not establish employer/payer. Domicile alone does not establish work jurisdiction.

### 7.8 Program enrollment/terms

Resolve exact immutable versioned program/pay terms effective at valid time. Current defaults must not replace historical signed/approved versions.

## 8. Supersession, correction, and replay rules

1. Exact duplicate facts with the same tenant/fact identity/revision/payload hash are idempotent corroboration, not conflicts.
2. Same fact identity with different payload hash and no explicit correction lineage is a conflict/integrity failure.
3. A correction must identify the exact superseded fact or source revision. It applies only within its declared scope and valid interval.
4. Competing corrections without a single ordered lineage produce conflict.
5. Historical snapshot replay uses facts visible at the original observation cutoff. Later corrections must not mutate that replay.
6. Authorized restatement is a new projection/version with its own digest and lineage. It never overwrites the original snapshot.
7. Artifact substitution after a snapshot decision creates detectable digest mismatch and dependent decisions must fail closed until re-evaluated.

## 8.1 Provenance, access control, purpose limitation, and read audit

Every governed fact, evidence reference, dimension resolution, snapshot, and digest input carries typed provenance and sensitivity classes under `HS-PROVENANCE-1`. Live external, sandbox, manual internal, imported CSV, synthetic mock, shadow replay, derived internal, restatement, and unknown provenance remain machine-distinguishable. Synthetic/mock/shadow/manual facts cannot masquerade as live or reviewed evidence.

Resolution is a data-access path. Implementations must authenticate the actor, enforce tenant/role/scope entitlement and purpose limitation, apply minimum-necessary projection/redaction/suppression for sensitive dimensions, and prevent cross-purpose reuse of legal/compliance-sensitive and relationship-sensitive evidence. Decision/AI consumption is explicitly non-authoritative and prohibited from automated legal, employment, payroll, settlement, contract, or activation decisions.

Read/replay audit lineage is required when sensitive dimensions are accessed. Audit lineage must include actor, purpose, tenant, subject class, snapshot digest, policy/grammar versions, sensitive-dimension access class, and access time without logging secrets or unnecessary sensitive payload content.

## 8.2 Persistence, retention, restatement, and privacy lifecycle

Whether snapshots are computed on demand, persisted as immutable projections, or both remains an implementation decision, but the evidence lifecycle is canonical:

1. Persisted snapshots are immutable/versioned projections with exact digest, valid/observation time, subject, policy, grammar, access-projection, provenance, and source lineage identity.
2. Stale persisted snapshots must not be used outside their declared valid/observation time, policy version, grammar versions, and access scope.
3. Artifact bytes, fact lineage, policy version, source-envelope canon, gate lineage, or grammar changes require re-resolution or explicit restatement; mutation of the original snapshot is prohibited.
4. Restatement creates a new projection linked to the original snapshot/correction lineage. It never overwrites the original.
5. Retention, legal hold, archival, deletion/privacy pressure, backup/restore, and export follow `HS-PROVENANCE-1`; immutable evidence under legal hold cannot be deleted or falsified, and privacy treatment must not break required lineage.
6. If snapshots remain purely computed on demand, replay evidence and sensitive-access audit lineage still require the same access/export/retention treatment.

## 9. Consumer obligations

| Consumer | Required use |
|---|---|
| Financial truth | Carry snapshot completeness and unresolved dimensions. W-2 wages use payroll/wage interfaces; LP settlement uses the restricted settlement engine; managed-OO modeled economics use approved versioned terms. Missing material coverage remains materially incomplete. |
| Opportunity/portfolio | Segment/deduplicate by dimension snapshot and stable benefit/opportunity IDs. Do not merge opportunities solely because worker or equipment IDs overlap. |
| Control/risk | Surface classification review, party relationship/independence, contract-canon readiness, activation gates, source freshness, tenant authority, and high-risk observed-1099 state independently. |
| Outcome/value ledger | Compare like-for-like snapshots or disclose mix/structure changes. Modeled, observed, attributable, and realized values remain distinct. |
| Decision/AI | Label unresolved/conflicted/blocked states explicitly. AI may summarize but may not decide classification, employment, payroll, settlement, contract generation, signing, or activation. |

Consumers must not inspect the per-dimension explanation payload to reconstruct a second resolver. If a consumer needs additional facts, the resolution policy or service catalog must be extended explicitly.

## 10. Error and reason-code vocabulary

Machine-readable reason codes are required. The following initial vocabulary is canonical for design review:

- `subject_ambiguous`
- `subject_unresolved`
- `cross_tenant_reference`
- `valid_time_unknown`
- `fact_not_observed_at_cutoff`
- `missing_required_dimension`
- `missing_required_evidence`
- `authoritative_fact_conflict`
- `competing_correction_lineage`
- `artifact_kind_mismatch`
- `artifact_hash_mismatch`
- `artifact_scope_mismatch`
- `artifact_expired_or_not_yet_valid`
- `gate_decision_stale`
- `gate_decision_wrong_scope`
- `gate_decision_missing_lineage`
- `contract_canon_not_evaluated`
- `classification_review_not_evaluated`
- `high_risk_observed_1099_activation_block`
- `prohibited_dimension_derivation`

CTO/architecture remains the owner for final reason-code enumeration/reuse across control planes. This design vocabulary does not close that open G1-DOM-00 condition.

## 11. Validation contract

`G1-DOM-02`/resolver implementation is not acceptable unless all of the following are true:

1. The same inputs and policy version produce the same dimension values, completeness state, source lineage, and snapshot digest.
2. Changing only observation cutoff correctly includes/excludes later-learned facts without changing their valid times.
3. Corrections supersede only exact prior lineage and preserve original replay behavior.
4. Competing corrections produce conflict rather than last-write-wins.
5. Missing worker/payer/jurisdiction/compensation/asset/authority/relationship facts produce explicit unknown or materially incomplete states.
6. Possession/control is not inferred as ownership; tax form/payroll evidence is not legal classification; percent pay is not worker status.
7. Payroll and contractor settlement channels remain separate in every case.
8. Artifact kind/version/hash/canonical serialization/scope/valid-time mismatch blocks dependent use.
9. Contract-canon readiness is consumed only from the compliance-controlled projection; resolver-local derivation attempts are absent.
10. Gate decisions are consumed with tenant/jurisdiction/valid-time/evidence/authority/audit lineage and never executed by the resolver.
11. `domain_complete` cannot be represented as legal readiness, payroll readiness, settlement-posting readiness, contract generation, signing readiness, or external activation.
12. Cross-tenant facts/mappings/artifacts fail closed even when external IDs match.
13. Ambiguous subject/source mappings remain unresolved and visible.
14. High-risk company-truck observed-1099 activation remains blocked pending qualified review.
15. Snapshot replay verifies digest mismatch when artifact bytes, fact lineage, policy version, or gate lineage changes.
16. Synthetic/mock source facts are visibly synthetic and cannot masquerade as live external evidence.
17. `SNAP-SOURCE-ENVELOPE-COMPOSE`: the resolver is pinned to the hardened source-envelope/grammar versions adopted by CTO/Compliance; correction, quarantine, artifact, valid-time, stale-scope, exact-unit, and unit-validation behavior compose without ambiguity.
18. `SNAP-FACT-ACTOR-IDENTITY`: canonical subjects, source lineage, actors/requesters, fact identity, controlled vocabularies, and digest identity are distinct and versioned.
19. `SNAP-NA-EVIDENCE-GATE`: `not_applicable` is a scoped/authorized/evidenced governed fact where permitted; unsupported NA cannot produce `domain_complete` or downstream readiness.
20. `SNAP-DIGEST-TIME-GRAMMAR`: interval boundaries, null semantics, timestamp normalization, canonical serialization, digest input schema, and non-confidential synthetic test vectors are exact and reproducible.
21. `SNAP-PROVENANCE-ACCESS-AUDIT`: synthetic/live provenance is machine-visible; actor/purpose/tenant/scope authorization, minimum-necessary projection, sensitive-data handling, and read/replay audit are enforced.
22. `SNAP-PERSISTENCE-RETENTION`: persisted or replayed snapshots have immutable identity, retention/legal-hold/privacy treatment, restatement lineage, backup/restore consistency, and stale-use prohibitions.

## 12. Open decisions requiring disposition

Before implementation, CTO/architecture must disposition:

1. final reason-code enumeration/reuse and owning control-plane vocabulary;
2. whether snapshots are purely computed on demand, persisted as immutable projections, or both, within the lifecycle constraints of this contract;
3. canonical persistence identity for fact IDs and resolution policy versions;
4. which default required-dimension sets apply to each consumer purpose;
5. exact audit-event emission boundary for read-only resolution and replay verification;
6. migration ordering/numbering, assigned only by the migration steward after freeze sequencing;
7. performance/caching rules that preserve digest reproducibility and observation-cutoff correctness.

## 13. Explicit non-goals

This contract does not authorize or design:

- resolver implementation, schema migration, database access, API routes, UI, or production deployment;
- payroll execution, settlement posting, contract generation, signature execution, worker classification, employment decisions, operational activation, or termination/correction execution;
- legal/document readiness derivation inside the hybrid resolver;
- modification of exact v0.3-reviewed domain-contract or implementation-plan artifacts;
- confidential oracle/fixture copying;
- live external connector activation or write-back;
- automation that overrides Compliance, CTO, payroll, settlement, legal, or external-operations control planes.
