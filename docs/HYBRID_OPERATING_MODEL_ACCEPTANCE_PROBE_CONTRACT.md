# Hybrid Operating Model Acceptance Probe Contract

**Status:** G1 design contract, v0.2 — queued off-integration additive acceptance-probe candidate responsive to Compliance DS2-R1 through DS2-R5.
**Date:** 2026-12-17 UTC
**Lane:** software-factory / domain architecture
**Binding posture:** design-only. This document authorizes no schema migration, product-code implementation, test implementation, resolver implementation, adapter implementation, production activation, payroll execution, settlement posting, contract generation, worker classification, employment decision, money movement, or live external adapter write.
**Candidate relationship:** additive companion candidate. It does not amend the exact Compliance-reviewed v0.3 domain-contract/implementation-plan artifacts or the pinned source/entity/resolver/grammar candidates. Adoption requires its own CTO/architecture and Compliance review under the current freeze/batch posture.

## 0. Purpose

Compliance review of the G1 design suite requires named acceptance probes before design adoption or implementation acceptance. This contract defines what those probes must prove, what evidence they must emit, which synthetic fixtures are required, which negative controls must fail closed, and how design-stage structural verification differs from future implementation-stage executable verification.

This is a probe contract, not a test implementation. It exists so future probes cannot be reduced to presence-of-text checks, happy-path demonstrations, or confidential oracle comparisons that cannot be independently reproduced.

## 1. Pinned design objects

This v0.2 acceptance-probe contract composes the following exact canonical LF/git-blob design objects:

| Design object | Version | Canonical LF SHA-256 |
|---|---|---|
| `docs/HYBRID_OPERATING_MODEL_CANONICAL_GRAMMAR_CONTRACT.md` | v0.2 candidate | `ea29458b5118ffd14f5d08db9ab77755972d51aac79bd045ca4d3eb9c9d91275` |
| `docs/HYBRID_OPERATING_MODEL_CONTROLLED_VOCABULARY_REGISTRY.json` | `HS-VOCAB-REG-2026-12-17.v1` | `302fa118d098dbc947a23e2528f8714440bc62099631cd5adadbb9f87d2d8dba` |
| `docs/HYBRID_OPERATING_MODEL_SOURCE_CONTRACT.md` | v0.3 candidate | `ad3fc92dd777e7a666f7aa83f9e52de3bfff55eb05acc153ce2279a10558a269` |
| `docs/HYBRID_OPERATING_MODEL_ENTITY_CONTRACT.md` | v0.3 candidate | `a2ef610042e44a5543bff803c4c211e32d94b401629b78f688cd6b8b290892da` |
| `docs/HYBRID_OPERATING_MODEL_SNAPSHOT_RESOLVER_CONTRACT.md` | v0.3 candidate | `62b92c413ee600216edffd4ca71fbe6162b3e8c2801aa06e6a81e71d8a7fa52d` |

Context objects whose exact v0.3 hashes must remain unchanged:

| Context object | Canonical LF SHA-256 |
|---|---|
| `docs/HYBRID_OPERATING_MODEL_DOMAIN_CONTRACT.md` | `373a93f60fd6a7afcc4cc0004d3082848887ede00ccb848f07d37b2bc51707e2` |
| `docs/HYBRID_OPERATING_MODEL_IMPLEMENTATION_PLAN.md` | `52146f12f5c986bf8d15722b3834a701297d0bde366e62c7d556f5749192b3ec` |

If any pinned design object changes, this probe contract must either be revised/repinned or explicitly review the newer exact object. A probe result against one artifact hash must never be represented as a result against another hash. The controlled-vocabulary registry also has canonical JSON SHA-256 `085cd476beb99739437448cf296a43dabf00e38e6338a2c8df44f177a8a98931` under `HS-CANON-JSON-1`; both repository byte identity and canonical JSON identity must be verified.

## 2. Probe canon

1. **Two evidence tiers are distinct.** Design-tier probes verify that exact reviewed documents contain implementable, internally consistent controls. Implementation-tier probes execute behavior against code/schema/resolver/adapter artifacts after implementation is separately authorized. A design-tier PASS is never implementation acceptance.
2. **Positive and negative controls are paired.** Every probe must include at least one case expected to pass within scope and at least one case expected to remain unknown, unresolved, conflicted, blocked, quarantined, or fail closed.
3. **Independent recomputation is mandatory.** Payload hashes, control totals, artifact hashes, snapshot digests, derivation digests, normalization outputs, and canonical LF hashes must be recomputed by the probe. Producer-emitted values are inputs to verify, never proof.
4. **Synthetic fixtures must be non-confidential.** Repository fixtures use synthetic identities, synthetic source keys, synthetic artifact bytes, and synthetic amounts. They must not copy confidential V4/V5 oracle values, production-shaped emails, real tax IDs, real customer/worker names, real VINs, or host-local paths.
5. **Machine-readable outputs are required.** Human explanations may accompany but never replace machine-visible probe IDs, case IDs, input/output digests, expected/actual outcome classes, and failure reason codes.
6. **Unknown is a valid expected outcome.** Probes must distinguish unknown/unresolved from false, zero, empty, independent, approved, ready, or not applicable.
7. **Fail-closed behavior is evidence.** A negative control that errors, quarantines, blocks, or refuses projection in the specified way is a PASS for that control. Silent acceptance, silent omission, or fallback defaulting is failure.
8. **No cross-tier inflation.** Adapter capability, source observation, artifact existence, domain completeness, contract readiness, payroll readiness, settlement readiness, and activation readiness remain separate outcomes.
9. **No confidential oracle leakage.** Host-local oracle files may be used only in separately authorized host-local harnesses. Repository evidence may carry approved manifest/version/hash/provenance references, not confidential content.
10. **Freeze discipline remains binding.** Probe implementation inside `app/`, `lib/`, `db/`, `tests/`, or `scripts/` requires separate CTO/freeze authorization. This document does not create that authorization.

## 3. Probe evidence envelope

Every future executable or structural probe run must be representable in this logical evidence envelope:

```ts
interface HybridProbeRunEvidence {
  probeRunId: string;
  probeId: string;
  probeVersion: string;
  probeTier: 'design_structural' | 'implementation_executable' | 'integration_negative' | 'replay_verification';
  organizationScope: 'synthetic' | 'tenant_test' | 'host_local_authorized';
  artifactUnderTest: {
    artifactKind: 'design_document' | 'schema_migration' | 'domain_module' | 'resolver' | 'adapter' | 'database_constraint' | 'probe_harness' | 'integration_candidate';
    artifactId: string;
    artifactVersion: string;
    canonicalLFSha256: string | null;
    gitCommitSha: string | null;
  };
  pinnedDesignRefs: ImmutableArtifactRef[];
  grammarVersions: ResolverGrammarVersions;
  fixtureIds: string[];
  inputDigest: string;
  outputDigest: string;
  expectedOutcomeClass: ProbeOutcomeClass;
  actualOutcomeClass: ProbeOutcomeClass;
  result: 'pass' | 'fail' | 'inconclusive' | 'not_applicable';
  failureReasonCodes: ControlledReasonCode[];
  actor: ActorRef;
  startedAt: string;
  completedAt: string;
  confidentialityPosture: 'synthetic_repository_safe' | 'host_local_restricted' | 'unknown';
  auditEventRef: string | null;
}

type ProbeOutcomeClass =
  | 'accepted_within_scope'
  | 'unknown'
  | 'unresolved'
  | 'conflicted'
  | 'blocked'
  | 'quarantined'
  | 'rejected'
  | 'not_applicable'
  | 'request_error';
```

Rules:

1. `inputDigest` and `outputDigest` use `HS-CANON-JSON-1` lowercase SHA-256 over schema-valid canonical probe input/output objects.
2. `not_applicable` probe results require explicit scoped rationale; they cannot be used to bypass a required probe family.
3. `inconclusive` means evidence cannot support a verdict. It does not count as PASS.
4. Probe logs must minimize sensitive data. Digests and references are preferred to raw payloads.
5. Repository-safe evidence must remain synthetic. Host-local restricted evidence must not be copied into the repository merely because it is hashed or summarized.

## 4. Synthetic fixture canon

Fixture identifiers are logical labels. Implementations must generate deterministic synthetic keys/IDs through a reviewed fixture-builder mechanism rather than hard-coding production-shaped values.

Minimum synthetic fixture families:

| Fixture family | Required shape | Purpose |
|---|---|---|
| `SRC-REPLAY-1` | one valid payroll evidence envelope replayed byte-identically | idempotency/no duplicate effect |
| `SRC-CORRECT-1` | original plus exact forward correction lineage | correction congruence and replay preservation |
| `SRC-CORRECT-BAD-*` | dangling, cyclic, cross-tenant, wrong-entity, duplicate, and conflicting correction references | fail-closed correction controls |
| `SRC-ARTIFACT-WRONGKIND-*` | signed election, generated document, financing election, related-party matrix, ordinary evidence document substituted into qualified review slot | review-artifact separation |
| `SRC-TIME-*` | stale, not-yet-valid, null-start, null-end, equal-boundary, wrong-scope, source-event/ingestion mismatch cases | temporal scope enforcement |
| `SRC-UNITS-*` | valid integer-minor-unit money, missing currency, unitless money, floating money, exponent money, missing hours/miles, exact decimal measurements | exact-unit behavior |
| `ENT-CAPACITY-1` | one natural person simultaneously worker, owner/officer/control person, and guarantor through distinct capacity/role occupancy evidence | party/capacity separation |
| `ENT-CAPACITY-CONFLICT` | same real-world party duplicated as pseudo-parties or merged by name-only evidence | no unsafe duplication/merging |
| `ENT-OVERLAP-*` | boundary-touching, nested, open-ended, null-bound, same-layer conflict, distinct-layer layering, correction-superseded overlaps | temporal/overlap grammar |
| `ENT-RELCHAIN-*` | direct, indirect, beneficial/mixed ownership, circular, broken, conflicting, corroborating relationship chains | asserted/derived separation and fail-closed chains |
| `ENT-SENSITIVE-*` | relationship-sensitive and identity-sensitive evidence under authorized/unauthorized purposes | access/audit/privacy lifecycle |
| `SNAP-NA-*` | valid governed NA, unsupported NA, reviewerless NA, wrong-scope NA, stale NA | NA evidence gate |
| `SNAP-ACCESS-*` | same subject under authorized minimum-necessary purpose and unauthorized/cross-purpose access | provenance/access/read audit |
| `SNAP-REPLAY-*` | original observation replay, later correction visibility, artifact substitution, policy-version change, grammar-version change | reproducibility/restoration behavior |

Fixture rules:

1. Every fixture declares synthetic provenance and sensitivity class.
2. Expected outcomes must be independent of insertion order, wall-clock time, database ordering, display ordering, and random UUID generation except where deterministic fixture identity generation is part of the test.
3. Fixture input/output examples used for digest vectors must be canonical JSON objects, not database dumps or presentation snapshots.
4. If a test needs confidential oracle parity, it belongs only in an authorized host-local harness and is outside repository-safe probe evidence.

## 5. Shared grammar probes

### 5.1 `HS-CANON-BYTE-REPRO`

Required proof:

- independent implementations produce byte-identical `HS-CANON-JSON-1` output for the same schema-valid object;
- object key reordering does not change canonical bytes;
- prohibited host types fail validation before canonicalization;
- null and absent fields remain distinct;
- independent SHA-256 recomputation matches the declared digest.

Negative controls: malformed Unicode, unpaired surrogate, non-finite number, binary floating-point money, raw `Date`, raw buffer, wrong array order where ordering is semantic, unsupported grammar version.

### 5.2 `HS-CONTROL-TOTAL-RECOMPUTE`

Required proof:

- batch control totals include tenant/provider/environment/batch metadata and canonical tuple objects;
- tuple ordering is deterministic and schema-declared;
- count/hash mismatch, missing metadata, wrong ordering, malformed tuple, or cross-implementation disagreement blocks reliance.

### 5.3 `HS-TIME-BOUNDARY-NULL`

Required proof:

- timestamps normalize to canonical UTC form only through explicit source profile rules;
- inclusive-start/exclusive-end comparison is exact;
- equal non-null bounds are empty/invalid for state facts;
- date-only values are not silently compared with timestamps;
- null bounds follow the central registry exactly;
- unknown nulls never satisfy dependent facts/gates;
- observation time and valid time remain independent.

### 5.4 `HS-SRCKEY-NORMALIZATION`

Required proof:

- exact UTF-8, trim/NFC, and trim/NFC/casefold profiles produce distinct documented outcomes;
- normalization version is mandatory;
- provider rotation requires explicit evidence;
- provider key reuse after retirement conflicts absent authoritative evidence;
- exact source-key idempotency does not prove cross-key real-world identity;
- ambiguous cross-key identity remains unresolved/conflicted.

### 5.5 `HS-EXACT-UNITS`

Required proof:

- valid money is integer minor units plus controlled uppercase ISO-4217 currency;
- null money remains unknown;
- missing currency, unitless money, floating money, exponent notation, and ambiguous precision fail closed;
- exact decimal measurements carry controlled unit/scale;
- missing measurements are unknown, not zero.

### 5.6 `HS-ARTIFACT-MATRIX-APPLICABILITY`

Required proof:

- raw evidence, review artifact, approval decision, gate decision, and readiness projection remain distinct;
- wrong-kind artifacts cannot satisfy qualified review slots;
- reviewerless, unknown-authority, wrong-scope, stale, hash-mismatched, or superseded review artifacts fail closed;
- unknown applicability fails closed for dependent readiness;
- implementation matrices are keyed at minimum by fact kind, use, jurisdiction scope where jurisdiction affects sufficiency, and risk class where risk affects review requirements. The v0.2 grammar matrix is the minimum logical baseline, not permission to omit those implementation keys.

### 5.7 `HS-REL-DERIVE-LINEAGE`

Required proof:

- asserted relationship evidence remains distinct from derived aggregate facts;
- derivation policy/version, exact input evidence IDs/revisions/artifact hashes, valid/observation times, and canonical subject identity participate in derivation digest;
- circular/conflicting/incomplete chains produce unknown/conflicted/blocked derived states;
- raw evidence remains preserved under correction/restatement;
- derived aggregates do not become legal independence, related-party permission, or contract-canon readiness.

### 5.8 `HS-PROVENANCE-ACCESS-AUDIT`

Required proof:

- synthetic/manual/imported/live/sandbox/shadow/derived/restatement provenance is machine-visible;
- sensitive classes enforce actor/purpose/tenant/scope entitlement;
- minimum-necessary redaction/suppression is purpose-aware;
- sensitive reads, export, replay, merge/split, correction, artifact use, and review use emit audit lineage;
- audit avoids secrets and unnecessary raw sensitive payloads;
- legal hold/privacy pressure/backup/restore/archival do not falsify lineage.

### 5.9 `G1-VOCAB-REGISTRY-ARTIFACT`

Purpose: prove controlled vocabularies are exact versioned/digested registry artifacts rather than scattered strings.

Required positive controls:

1. recompute the registry artifact canonical LF/git-blob SHA-256 and canonical JSON SHA-256 independently;
2. verify registry version/schema/status, owning control plane, semantic meaning, valid-use context, state, deprecation/supersession fields, unknown-value handling, logical-vs-physical rule, migration/restatement rule, raw-value preservation rule, and digest-participation rule for every initial type/value;
3. verify downstream grammar/source/entity/resolver digest identity carries registry version/digest where controlled meaning affects output.

Required negative controls:

- unregistered value represented as canonical meaning fails closed;
- deprecated value used for a new write fails closed unless registry expressly permits it;
- raw external value is preserved only as restricted lineage and never becomes canonical meaning;
- modified registry bytes or canonical JSON digest mismatch invalidates dependent facts/digests;
- TypeScript/UI/database labels cannot form a parallel registry.

Synthetic corpus: `VOCAB-REGISTRY-1`, `VOCAB-UNKNOWN-1`, `VOCAB-DEPRECATED-1`, `VOCAB-DIGEST-MISMATCH-1`.

### 5.10 `G1-SCOPE-REFERENCE-GRAMMAR`

Purpose: prove scope targets are structured, typed, tenant-safe, versioned, digestible, and free of display-name/free-text canonical identity.

Required positive controls:

1. every scope kind enforces exact target cardinality and target shape;
2. arrangement/worker/asset/party/artifact/program/gate scopes use canonical subject references;
3. population/jurisdiction/fact-class scopes use controlled keys/versions;
4. composite scopes are conjunctive, duplicate-free, canonically ordered, and reproducibly digested;
5. artifact, fact, capacity, NA, gate, overlap, readiness, and resolver uses consume the same structured grammar.

Required negative controls:

- raw string/display name/external ID/free text as `scopeValue` or equivalent fails closed;
- wrong target cardinality, wrong target kind, duplicate composite target, cross-tenant subject, contradictory jurisdiction projection, malformed population/fact-class target, or missing scope version fails closed;
- producer ordering of composite targets does not alter canonical digest;
- legacy/free-text scope values remain untrusted source evidence until explicitly mapped.

Synthetic corpus: `SCOPE-VALID-1`, `SCOPE-COMPOSITE-ORDER-1`, `SCOPE-FREETEXT-NEG`, `SCOPE-CROSS-TENANT-NEG`, `SCOPE-CARDINALITY-NEG`.

### 5.11 `G1-REL-DERIVE-DIGEST-CONGRUENCE`

Purpose: prove derived relationship inputs carry exact revision/hash lineage, derived outputs are schema-controlled, and output/input/policy/time/subject all participate reproducibly in derivation digests.

Required positive controls:

1. typed input references carry input kind/ID/revision/correction-chain/payload hash/artifact refs/valid/observation time/tenant/subject/related party/scope/input digest;
2. every derivation kind has an exact versioned output schema and `derivedValue` is never `unknown`;
3. derivation digest includes canonical derived output, typed inputs, artifact lineage, policy/grammar/vocabulary versions, subject/scope, and valid/observation times;
4. canonical input ordering and exact-duplicate deduplication are deterministic;
5. non-confidential synthetic digest vectors reproduce identical digests independently.

Required negative controls:

- missing input revision/hash/artifact/time/scope lineage fails closed;
- same input identity with changed payload hash or competing correction lineage conflicts;
- changed derived output changes derivation digest;
- output outside the derivation-kind schema fails closed;
- cyclic/recursive derivation lineage fails closed;
- artifact hash mismatch or unordered producer-dependent digest behavior fails closed.

Synthetic corpus: `REL-DERIVE-VALID-1`, `REL-DERIVE-OUTPUT-MISMATCH-1`, `REL-DERIVE-MISSING-REV-NEG`, `REL-DERIVE-CORRECTION-CONFLICT-NEG`, `REL-DERIVE-CYCLE-NEG`.

## 6. Source-envelope probes

### 6.1 `G1-SRC-REVIEW-ARTIFACT-TYPE-SEPARATION`

Required cases:

1. exact valid review artifact with reviewer identity, non-unknown authority, structured factual/arrangement/jurisdiction scope, valid time, hash, canonical serialization, and supersession lineage is accepted only for review/approval use within scope;
2. ordinary immutable evidence document remains evidence but cannot satisfy the qualified review slot;
3. signed election, generated document, financing election, related-party matrix, payroll record, intake document, template, and gate evidence are each substituted into the review slot and must fail closed;
4. reviewerless, unknown-authority, wrong-kind, wrong-scope, stale, not-yet-valid, hash-mismatched, and superseded artifacts fail closed.

### 6.2 `G1-SRC-CANONICAL-HASH-GRAMMAR`

Required cases:

1. recompute payload hash from canonical payload bytes and match declared hash;
2. recompute batch control total from canonical metadata/tuple objects and match declared total;
3. replay same envelope as no-op reconciliation;
4. mutate semantic payload content without correction lineage and detect hash/correction conflict;
5. reorder presentation/database JSON without semantic change and confirm canonical hash stability only where canonical schema semantics say the order is irrelevant;
6. wrong tuple ordering, missing batch metadata, unsupported canonicalization version, malformed tuple, or count mismatch blocks projection.

### 6.3 `G1-SRC-VALID-TIME-SCOPE`

Required cases:

1. evidence valid at requested valid time may satisfy scoped observation;
2. stale/expired evidence remains historical but cannot satisfy current dependent use;
3. not-yet-valid evidence cannot satisfy current use;
4. wrong arrangement/jurisdiction/factual scope cannot satisfy use;
5. null/open-ended semantics follow the registry exactly;
6. source-event time, ingestion time, and valid time mismatches are independently visible;
7. observation cutoff excludes later-learned corrections while preserving their valid-time meaning.

### 6.4 `G1-SRC-EXACT-UNITS`

Required cases:

1. valid payroll money with integer minor units and controlled currency projects exactly;
2. null amount remains unknown rather than zero;
3. missing currency, unitless amount, floating amount, exponent representation, or ambiguous precision fails closed;
4. exact hours/miles decimal strings preserve scale/unit;
5. correction and replay paths preserve exact-unit behavior;
6. cost coverage remains materially incomplete when coverage is missing.

### 6.5 `G1-SRC-CORRECTION-CONGRUENCE`

Required cases:

1. congruent envelope/payload correction references resolve exactly once and preserve lineage;
2. missing payload-specific reference is acceptable only where the source payload schema does not define one;
3. disagreement, dangling reference, cross-tenant reference, wrong-entity reference, cycle, duplicate, or competing lineage quarantines/fails closed;
4. original replay remains unchanged;
5. authorized restatement creates separate projection lineage.

## 7. Canonical entity probes

### 7.1 `ENT-PARTY-ROLE-CAPACITY`

Required cases:

1. one natural person holds worker, owner/officer/control-person, and guarantor capacities through one canonical party plus distinct capacity/role occupancy evidence;
2. one organization holds contractor-business, equipment-owner, lessor, and related-party capacities without becoming a worker person;
3. overlap actor identity is exact enough to show which canonical party occupies which role at which organization context;
4. same-principal multi-capacity/self-dealing risk is represented without duplicate pseudo-parties and without automatic approval/disapproval;
5. merge/split preserves exact before/after lineage, actor/authority/evidence/audit, and replay visibility;
6. `partyType` compatibility projection alone cannot establish classification, independence, ownership, control, authority, payer, or employer status.

### 7.2 `ENT-IDENTITY-SOURCEKEY-GRAMMAR`

Required cases:

1. canonical IDs are opaque immutable lowercase UUID-form IDs and external IDs never become canonical identity;
2. normalization profiles/versions produce deterministic distinct keyspaces;
3. provider key rotation requires explicit evidence;
4. provider key reuse after retirement conflicts absent authoritative evidence;
5. exact source-key replay is idempotent;
6. cross-key real-world party/worker/equipment identity requires governed evidence and remains unresolved/conflicted when ambiguous;
7. same normalized key with changed payload hash follows declared correction/revision semantics rather than silent overwrite.

### 7.3 `ENT-TEMPORAL-OVERLAP-GRAMMAR`

Required cases:

1. boundary-touching intervals under inclusive-start/exclusive-end semantics do not overlap;
2. nested, partial, open-ended, null-bound, and equal-boundary cases evaluate reproducibly;
3. distinct controlled layers may overlap truthfully;
4. same-layer/same-scope overlaps conflict unless exact supersession resolves them or the controlled overlap matrix expressly permits multiplicity;
5. observation time controls visibility independently of valid time;
6. no newest/longest/shortest/most-specific implicit precedence exists.

Minimum logical overlap matrix for implementation probes:

| Layer/scope | Default overlap rule |
|---|---|
| business arrangement, same carrier+subject+arrangement scope | conflict unless exact supersession/correction resolves |
| worker engagement, same worker+engaging party+scope | conflict when incompatible; separate engagements remain distinct when scope/facts are compatible |
| asset title, same equipment+scope | conflicting owners fail closed; correction lineage required |
| asset possession/control, same equipment+scope | incompatible control assertions conflict; distinct scope/layer facts remain separate |
| asset lease, same equipment+lease scope | incompatible lessee/lessor assertions conflict; distinct lease scopes must be explicit |
| asset lien, same equipment+lien position/scope | same position/scope conflicts; multiple liens require explicit distinct priority/scope evidence |
| operating authority, same equipment/arrangement+jurisdiction scope | incompatible authority assertions conflict; distinct jurisdiction scopes may layer |
| program enrollment, same arrangement+terms scope | conflict unless exact supersession/effective boundary resolves |
| party relationship evidence, same subject+related+type+scope | compatible evidence may corroborate; incompatible tri-state/ownership/independence assertions conflict |
| capacity assignment, same party+capacity+scope | conflict only for incompatible facts, not merely because one party holds multiple capacities |

### 7.4 `ENT-RELATIONSHIP-DERIVATION-LINEAGE`

Required cases:

1. raw asserted edges remain unchanged while derived ownership/control/independence projections are generated separately;
2. direct-plus-indirect ownership aggregation carries exact input lineage/digest;
3. beneficial/mixed ownership does not collapse to a single unqualified control claim;
4. circular chains fail closed rather than recurse indefinitely;
5. broken/incomplete chains produce unknown/materially incomplete states;
6. conflicting chains produce conflict rather than majority vote or last-write-wins;
7. derived facts never satisfy raw evidence or legal readiness artifact requirements;
8. compliance-controlled TP-LP-048/readiness projections remain separate.

### 7.5 `ENT-ARTIFACT-REQUIREMENT-MATRIX`

Required cases:

1. implementation matrix rows are keyed by exact fact kind, use, jurisdiction scope where relevant, and risk class where relevant;
2. raw evidence, review artifact, approval decision, gate decision, and readiness projection are distinct columns/outcomes;
3. explicit negative/zero/empty relationship facts require evidence source/date/document lineage;
4. party merge/split, high-risk observed-1099, review-dependent verified states, and lifecycle transitions follow exact matrix rows;
5. unknown applicability fails closed;
6. wrong-kind artifact substitutions fail closed;
7. no implementation mapping may use discretionary applicability logic outside the versioned matrix.

### 7.6 `ENT-EVIDENCE-ACCESS-RETENTION`

Required cases:

1. relationship-sensitive and identity-sensitive evidence requires actor/purpose/tenant/scope entitlement;
2. unauthorized purpose receives denial, redaction, or suppression according to policy rather than silent absence-as-unknown;
3. sensitive reads/exports/replay/review use emit audit lineage;
4. merge/split/correction/lifecycle transitions emit mutation audit lineage;
5. legal hold prevents deletion/mutation of required evidence;
6. privacy pressure uses governed redaction/tombstoning/access restriction without falsifying lineage;
7. backup/restore preserves hashes, tenant scope, correction lineage, and audit consistency;
8. synthetic/manual/imported evidence cannot masquerade as live/reviewed evidence.

### 7.7 `G1-PARTY-KIND-UNKNOWN-ADAPTATION`

Purpose: prove unknown intrinsic party kind cannot be falsified and that existing-row adaptation is exact/versioned/fail-closed.

Required positive controls:

1. a source can establish that a party exists while intrinsic kind remains `unresolved_intrinsic`;
2. promotion to person/business/legal/external organization requires the exact evidence class in adaptation matrix `G1-ROW-ADAPT-2026-12-17.v1`;
3. unresolved intrinsic kind blocks dependent classification/independence/readiness/activation uses;
4. existing-row adaptations carry actor/authority/evidence/audit/source lineage and forward-only correction;
5. capacity multiplicity does not duplicate pseudo-parties or bypass unresolved intrinsic identity.

Required negative controls:

- display name, corporate suffix, email domain, phone/address, tax-ID fragment, provider label, or driver label alone cannot promote intrinsic kind;
- forced person/organization selection without evidence fails closed or remains unresolved as specified;
- ambiguous `performance_drivers`/`contractors`/provider adaptation remains quarantined/conflicted;
- unresolved intrinsic party cannot satisfy worker-person-dependent topology use;
- blanket backfill is absent.

Synthetic corpus: `ENT-CAPACITY-1`, `PARTY-UNKNOWN-1`, `PARTY-PROMOTE-PERSON-1`, `PARTY-PROMOTE-ORG-1`, `PARTY-NAME-ONLY-NEG`, `PARTY-ADAPT-CONFLICT-NEG`.

## 8. Snapshot resolver probes

### 8.1 `SNAP-SOURCE-ENVELOPE-COMPOSE`

Required proof:

1. resolver rejects/raw-row bypass attempts and consumes only governed facts satisfying the pinned source-envelope/entity/grammar chain;
2. source correction, quarantine, artifact mismatch, stale/out-of-scope valid time, exact-unit failure, and correction-congruence failure propagate as absent evidence, unknown, conflicted, or blocked states exactly as specified;
3. resolver input pins match the exact adopted upstream artifact hashes/versions;
4. no floating branch/version resolution occurs at runtime.

### 8.2 `SNAP-FACT-ACTOR-IDENTITY`

Required proof:

1. `CanonicalSubjectRef`, source lineage, actor/requester, fact identity, controlled vocabulary, and digest identity remain distinct;
2. same display name/external ID does not merge subjects or actors;
3. fact identity tuple collisions/ambiguity are visible;
4. controlled dimension/fact/assertion/scope/purpose/reason vocabularies reject unregistered values;
5. digest input uses canonical IDs and structured references, not display strings.

### 8.3 `SNAP-NA-EVIDENCE-GATE`

Required proof:

1. valid governed NA includes permission by fact-kind contract, actor/authority, controlled reason, exact scope, valid time, evidence/artifact lineage where required, supersession lineage, and provenance;
2. unsupported NA is unknown or blocked and cannot produce `domain_complete`;
3. NA cannot be inferred from omission, zero, empty arrays, absent rows, labels, or consumer purpose;
4. wrong-scope/stale/unauthorized NA fails dependent use;
5. NA evidence participates in digest/replay verification.

### 8.4 `SNAP-DIGEST-TIME-GRAMMAR`

Required proof:

1. canonical timestamps and interval semantics obey `HS-TIME-1`;
2. independent implementations produce identical `HS-SNAPSHOT-DIGEST-1` bytes/digests for the same inputs;
3. digest input includes policy, grammar, vocabulary, access-projection, subject, valid/observed times, fact identity/correction/provenance lineage, artifact lineage, gate lineage, resolved values, NA lineage, completeness, and reason codes;
4. array ordering is schema-declared and deterministic;
5. null and absent fields remain distinct;
6. non-confidential synthetic digest test vectors exist and pass independently;
7. artifact bytes, fact lineage, policy version, gate lineage, grammar version, or redaction-policy changes produce detectable digest changes.

Canonical digest array ordering refinement:

- facts sort by `(factId, correctionChainId)` using canonical UTF-8 byte-wise ordering;
- artifact references sort by `(artifactKind, artifactId, artifactVersion, artifactHash)`;
- gate decisions sort by `(gateDecisionId, decisionTime)`;
- dimension resolutions sort by controlled dimension key byte-wise ordering;
- source lineage references sort by `(sourceSystem, sourceObjectType, normalizedSourceObjectId, sourceRevision)`;
- duplicate exact entries are not collapsed by sorting. Corroboration must use explicit evidence multiplicity/count semantics; accidental duplicates are schema-invalid before digesting.

### 8.5 `SNAP-PROVENANCE-ACCESS-AUDIT`

Required proof:

1. live, sandbox, manual internal, imported CSV, synthetic mock, shadow replay, derived internal, restatement, and unknown provenance remain machine-visible;
2. synthetic/manual/shadow facts cannot masquerade as live/reviewed evidence;
3. actor/purpose/tenant/scope entitlement is enforced before sensitive resolution output;
4. minimum-necessary projection/redaction/suppression varies by purpose without changing underlying truth;
5. unauthorized access cannot silently convert sensitive facts into unknowns in a way that hides access-policy effect;
6. sensitive read/replay audit lineage records actor, purpose, tenant, subject class, snapshot digest, policy/grammar versions, sensitivity class, and access time without raw secrets/unnecessary payload content.

### 8.6 `SNAP-PERSISTENCE-RETENTION`

Required proof:

1. persisted snapshots are immutable/versioned and carry exact digest/lineage;
2. stale snapshots cannot be used outside valid/observation time, policy, grammar, or access scope;
3. corrections/restatements create new linked projections and never overwrite originals;
4. replay uses original observation cutoff;
5. artifact substitution after a snapshot creates detectable digest mismatch and dependent decisions fail closed pending reevaluation;
6. retention, legal hold, privacy pressure, backup/restore, archival, and export preserve required lineage;
7. purely computed-on-demand deployments still retain replay/access audit evidence as required.

### 8.7 `G1-ACCESS-REDACTION-SEMANTICS`

Purpose: prove hard denial, redaction, suppression, partial resolution, machine states/reason codes, access-projection digest, and audit lifecycle are exact and non-ambiguous.

Required positive controls:

1. subject-level prohibited access produces hard `request_error`/`access_hard_denied` with no partial resolution;
2. dimension-level sensitivity produces exact `redacted` or `suppressed` state plus machine-readable reason codes where partial resolution is permitted;
3. consumers can distinguish redacted/suppressed evidence from genuinely absent/unknown evidence;
4. `accessProjectionDigest` recomputes independently from access policy, purpose, actor authority class/kind, tenant/subject, dimension decisions, sensitivity classes, reasons, and times;
5. access-decision audit is created before sensitive fact access; resolution/read audit is created after digest computation; replay creates a new audit event and cannot expand authority;
6. suppressed required dimensions prevent `domain_complete`; redacted dimensions resolve only where redacted detail is unnecessary to the dimension value.

Required negative controls:

- unknown/mismatched access policy, unknown actor authority, cross-tenant subject, synthetic-as-live misuse, or raw identity-sensitive access without exact need hard-denies;
- redacted/suppressed facts are never silently treated as absent evidence;
- audit-event creation failure fails closed rather than permitting unaudited access;
- request-supplied audit refs cannot authorize access or create circular ordering;
- altered access decisions alter access projection digest and snapshot digest.

Synthetic corpus: `ACCESS-ALLOW-1`, `ACCESS-REDACT-1`, `ACCESS-SUPPRESS-1`, `ACCESS-HARD-DENY-NEG`, `ACCESS-DIGEST-MISMATCH-NEG`, `AUDIT-ORDER-1`, `AUDIT-FAIL-CLOSED-NEG`.

## 9. Cross-suite composition probes

### 9.1 `G1-DESIGN-HASH-PINNING`

Required proof:

- exact canonical LF SHA-256 values of the design artifacts match the adopted/reviewed values;
- source pins grammar;
- entity pins grammar+source;
- resolver pins grammar+source+entity;
- no dependency inversion or floating branch reference exists;
- exact v0.3 domain contract and implementation-plan hashes remain unchanged unless separately re-reviewed.

### 9.2 `G1-FROZEN-SURFACE-BOUNDARY`

Required proof:

- off-integration design increments contain no `app/`, `lib/`, `db/`, `tests/`, `scripts/`, `docs/evidence/`, legal-package generation surface, settlement/escrow/finance internals, migration, or product-code changes;
- integration publication contains lane evidence only;
- any future implementation PR has an explicit CTO-approved allowlist.

### 9.3 `G1-CONFIDENTIAL-ORACLE-BOUNDARY`

Required proof:

- no long confidential oracle lines/descriptions or production-shaped sensitive identifiers appear in design docs, fixtures, probe output, or lane evidence;
- repository fixture identities are synthetic;
- host-local oracle use is separately authorized, restricted, and represented only by approved hash/provenance metadata in repository evidence.

### 9.4 `G1-NO-ACTIVATION-INFLATION`

Required proof:

- domain completeness cannot be represented as legal readiness, payroll readiness, settlement readiness, contract generation, signing readiness, or external activation;
- source observation, synthetic analysis, contract generation, signing, payroll, settlement posting, external operations, termination, suspension, and correction transitions remain separate gates;
- company-truck observed-1099 activation remains blocked absent exact scoped qualified review and owning gate evidence.

## 10. Probe result lifecycle

1. Probe evidence is immutable once emitted. Corrections create new probe runs linked to prior runs.
2. Probe evidence carries exact artifact hashes, fixture versions, policy/grammar versions, actor, purpose, time, and confidentiality posture.
3. Probe evidence retention/export/access follows `HS-PROVENANCE-1` according to sensitivity. Synthetic repository-safe probe outputs may be broadly visible inside the tenant/engineering review process; host-local restricted outputs must not be copied into repository evidence.
4. A later code/design change invalidates prior implementation/probe evidence only for the changed scope. The probe contract must not claim broader currentness than the exact artifact hash supports.
5. Probe PASS does not close legal, employment, payroll, settlement, contract, activation, or professional-review gates.

## 11. Acceptance sequencing

Before implementation adoption, the minimum sequence is:

1. design-tier structural probes pass against exact candidate hashes;
2. Compliance re-reviews exact revised design artifacts;
3. CTO/architecture dispositions reason-code ownership, persistence policy, required dimensions, audit boundaries, adoption, freeze/batch landing, and implementation sequencing;
4. migration steward assigns migration ordering/numbering only after implementation authorization;
5. implementation-tier probes are implemented under approved file allowlists;
6. positive and negative implementation-tier probes pass on exact implementation commits;
7. independent review confirms probe evidence is executable, not merely textual;
8. G1-DOM-09 exit evidence composes the exact probe run lineage.

A missing implementation-tier probe cannot be waived merely because the design document describes the behavior. Conversely, executable happy-path tests cannot waive missing negative controls.

## 12. Validation contract

This acceptance-probe contract is not acceptable unless all of the following are true:

1. Every Compliance-required source probe family is represented with positive and negative controls.
2. Every Compliance-required entity probe family is represented with positive and negative controls.
3. Every Compliance-required resolver probe family is represented with positive and negative controls.
4. Shared grammar probes cover canonical bytes/hashes, control totals, time/null semantics, source-key normalization, exact units, artifact applicability, controlled vocabulary registry artifact, structured scope grammar, relationship derivation digest congruence, provenance/access/audit, and retention/privacy behavior.
5. Probe evidence distinguishes design structural verification from future executable implementation verification.
6. Synthetic fixtures are non-confidential and cannot masquerade as live/reviewed evidence.
7. Digest/time/source-key/artifact/vocabulary behaviors require independent recomputation.
8. Unknown, unsupported NA, conflicted, blocked, quarantined, and rejected outcomes remain distinct.
9. Exact pinned design hashes are present and mutation requires repinning/re-review.
10. No activation, payroll, settlement, contract generation, worker classification, legal readiness, production connector, migration, or freeze exemption is claimed.

## 13. Open decisions requiring disposition

Before implementation, CTO/architecture and Compliance must disposition:

1. final ownership of probe harness implementation and review responsibility;
2. exact repository location/naming for future probe fixtures once implementation is authorized;
2A. whether the logical controlled-vocabulary registry JSON remains a docs artifact, moves to a generated product-owned registry artifact after authorization, or both with exact digest equivalence;
3. whether design-tier probes are maintained by Compliance, software-factory, QA, or jointly;
4. final artifact requirement matrix rows keyed by jurisdiction/risk/fact/use beyond the minimum logical baseline;
5. final controlled vocabularies/reason-code ownership across control planes;
6. authorized host-local oracle harness boundary and approved hash/provenance reporting format;
7. migration ordering/numbering, assigned only by the migration steward after freeze sequencing;
8. which probe evidence must be persisted for legal/compliance audit versus ordinary engineering validation.

## 14. Explicit non-goals

This contract does not authorize or design:

- test harness implementation, product implementation, schema migration, resolver implementation, adapter implementation, API routes, UI, or production deployment;
- payroll execution, settlement posting, contract generation, signature execution, worker classification, employment decisions, operational activation, or termination/correction execution;
- copying confidential oracle/fixture values into repository fixtures or evidence;
- use of probe PASS as legal/compliance/professional approval;
- modification of exact v0.3-reviewed domain-contract or implementation-plan artifacts;
- mutation of settlement, escrow, ledger, finance-engine, payroll, legal-generation, or ancillary consent internals;
- automation that overrides Compliance, CTO, QA, payroll, settlement, legal, migration-steward, or external-operations control planes.
