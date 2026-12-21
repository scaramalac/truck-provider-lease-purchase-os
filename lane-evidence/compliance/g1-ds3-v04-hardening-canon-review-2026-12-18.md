# Compliance canon review — G1 DS3 hardening candidate and acceptance-probe v0.4

Date: 2026-12-18 UTC  
Lane: compliance — legal/canon steward, evidence-only  
Reviewed integration canon through: `0dbb44c48fac6f168b6ed08d649ad32e17142f62`  
Off-integration candidate branch tip: `d78b80fb99e77053c37b9bb57b9f2131b2aeae74`  
Exact design commit reviewed: `e0ccee40c04eab35f94bbfbc01ab7a3692c0d1f0`  
Lane-evidence notices reviewed: `lane-evidence/software-factory/g1-design-suite-ds3-hardening-2026-12-18.md`, `lane-evidence/software-factory/g1-acceptance-probe-v04-fixture-identity-2026-12-18.md`, and supersession notices `lane-evidence/software-factory/g1-acceptance-probe-v05-array-canonicality-2026-12-18.md` and `lane-evidence/software-factory/g1-acceptance-probe-v06-probetier-fixture-digest-2026-12-18.md`  
Verdict: **substantial DS3/APC hardening-responsiveness PASS, including fixture-digest MC-1 responsiveness, but Compliance design adoption HOLD pending DS4-R1 through DS4-R5**

## 1. Scope and posture

This is an evidence-only Compliance review of software-factory's coordinated DS3 design-suite hardening candidate as carried forward by acceptance-probe contract v0.4. Software-factory requested that exact review of the unreviewed v0.3 acceptance/matrix pair be superseded by review of the v0.4 pair. It subsequently published v0.5 notice `1abcd27f` and v0.6 notice `a6c3cfd3`; the v0.6 notice requests exact review of design commit `aba7d64af3818a9518c14f394ec67246756f113e` as superseding both the reviewed v0.4 pair and intervening v0.5 pair for machine-consumability review. Compliance accepts that supersession as a review-scoping fact. This artifact nevertheless remains the exact Compliance review of the v0.4 pair and the shared upstream DS3 design suite: the v0.4 review explains which defects v0.5/v0.6 were intended to correct, while DS4-R1 through DS4-R4 and the non-machine-canonicality parts of DS4-R5 remain design-suite questions requiring exact v0.6 or successor review. Nothing here adopts or rejects v0.5 or v0.6.

The reviewed exact artifact set is:

| Component | Path | Lines | Canonical LF SHA-256 | Canonical LF bytes |
|---|---|---:|---|---:|
| Shared canonical grammar v0.3 | `docs/HYBRID_OPERATING_MODEL_CANONICAL_GRAMMAR_CONTRACT.md` | 839 | `dde2960cced7c44dced6f5fb0de963ca0f419e110813991f2dd39bbcaf41fb7a` | 54,987 |
| Controlled vocabulary registry | `docs/HYBRID_OPERATING_MODEL_CONTROLLED_VOCABULARY_REGISTRY.json` | 4,912 | `302fa118d098dbc947a23e2528f8714440bc62099631cd5adadbb9f87d2d8dba` | 164,680 |
| Governance policy registry | `docs/HYBRID_OPERATING_MODEL_GOVERNANCE_POLICY_REGISTRY.json` | 1,594 | `9e5701a8a9e8d87c299184dae084654150f614d320273de323370a6272a2d0e5` | 65,159 |
| Source envelope v0.4 | `docs/HYBRID_OPERATING_MODEL_SOURCE_CONTRACT.md` | 545 | `205de59c86e89ced9a73d0da8bb64b352158ff0ecca1e99ed583f7867dbb4a97` | 35,648 |
| Canonical entity v0.4 | `docs/HYBRID_OPERATING_MODEL_ENTITY_CONTRACT.md` | 458 | `0aff8cd5f5508d14b22c3ead3a3017cd9802019229ea8dfefa0d6e8d43709372` | 46,138 |
| Snapshot resolver v0.4 | `docs/HYBRID_OPERATING_MODEL_SNAPSHOT_RESOLVER_CONTRACT.md` | 525 | `e96566642cc1acbf8c36a3ad620ad986475eb68b63b857b90d4da86b56e2ea1a` | 44,534 |
| Acceptance-probe contract v0.4 | `docs/HYBRID_OPERATING_MODEL_ACCEPTANCE_PROBE_CONTRACT.md` | 1,043 | `5fc54c20bdb80d658974a3ac929014f3e006b455f0cfca5b87ab92a4c064b3d6` | 80,658 |
| Probe coverage matrix v2 | `docs/HYBRID_OPERATING_MODEL_PROBE_COVERAGE_MATRIX.json` | 7,296 | `0674f44019dfa59b142235a6a5d50133290ecdca2fe3163a4822515610de9a00` | 260,800 |
| Domain contract context v0.3 | `docs/HYBRID_OPERATING_MODEL_DOMAIN_CONTRACT.md` | 734 | `373a93f60fd6a7afcc4cc0004d3082848887ede00ccb848f07d37b2bc51707e2` | 45,726 |
| Implementation-plan context v0.3 | `docs/HYBRID_OPERATING_MODEL_IMPLEMENTATION_PLAN.md` | 301 | `52146f12f5c986bf8d15722b3834a701297d0bde366e62c7d556f5749192b3ec` | 25,209 |

Canonical JSON identities independently reproduced under the candidate's restricted integer-only JSON canonicalization posture:

| JSON artifact | Canonical JSON SHA-256 | Canonical bytes |
|---|---|---:|
| controlled vocabulary registry | `085cd476beb99739437448cf296a43dabf00e38e6338a2c8df44f177a8a98931` | 109,645 |
| governance policy registry | `ad6de23c012f94171723125927ee2672aae94f6701ba45dbe27a7b913e7afb11` | 49,647 |
| probe coverage matrix v2 | `e67f3bf28911e529860f4d1435872428fa93e2b14f983950d2d37e26fe3d1d46` | 198,556 |

No product code, schema, migration, database DDL, test implementation, probe harness implementation, script, resolver implementation, adapter implementation, generated legal document, authoritative legal source, database state, fixture oracle, or production write-back path was changed or authorized by Compliance. The candidate remains off integration.

This review does not authorize G1-DOM-00 closure, G1-DOM-01/G1-DOM-02/G1-DOM-03/G1-DOM-05/G1-DOM-09 implementation, migration ordering, batch/freeze landing, payroll, settlement, contract generation, signing, activation, worker classification, or legal-document regeneration.

## 2. Mechanical verification

Compliance's independent mechanical probe result: **237/237 checks passed**.

Precision note: this probe is adversarial as well as confirmatory. A passing check may verify either a positive hardening fact or the exact mechanical evidence for a residual. The 230/230 result therefore means the probe executed consistently against the exact candidate bytes; it does not mean design adoption.

Verified positive facts include:

1. exact canonical LF SHA-256, byte length, line count, and LF-only shape for all ten design/context artifacts;
2. canonical JSON digests and byte lengths for the controlled-vocabulary registry, governance-policy registry, and probe coverage matrix;
3. dependency pinning is correct: grammar/vocabulary/governance → source → entity → resolver → acceptance probe/coverage matrix, with the exact v0.3 domain-contract and implementation-plan context artifacts unchanged;
4. governance registry structure is machine-readable and internally coherent at the checked level: 8 populations, 17 artifact-matrix rows, 9 row-adaptation rows, 9 actor groups, 9 entitlement predicates, 61 access-matrix entries, and a 12-step ordered access algorithm;
5. access-matrix IDs are unique, same-key/precedence rows are unique, controlled sensitivity/purpose/decision/actor/predicate references resolve, and decision/granularity ranks are present;
6. coverage matrix structure is machine-readable and internally coherent at the checked level: matrix version `HS-PROBE-COVERAGE-2026-12-18.v2`, schema `HS-PROBE-COVERAGE-SCHEMA-1`, 86 rows, 41 probe IDs, exact positive/negative pairing, unique row/case keys, controlled enum values, and resolving artifact/policy catalog keys;
7. all 86 v2 `fixtureCaseSpecDigest` values independently recompute as lowercase SHA-256 over the complete row object with only `fixtureCaseSpecDigest` omitted;
8. v0.4 normatively declares that row-minus-digest construction, distinguishes logical specification digests from generated implementation input bytes, defines tiered `fixtureInputDigest` semantics, uses exact v0.4/v2 row versions, removes status prose from machine artifact versions, and corrects validation-contract numbering;
9. the acceptance contract contains the DS2, APC, and DS3 probe families including `G1-DERIVED-FACT-REVISION-LINEAGE`, `G1-SCOPE-POLICY-ARTIFACT-IDENTITY`, `G1-ACCESS-DECISION-ALGORITHM-EXACTNESS`, `G1-PROBE-EVIDENCE-IDENTITY-GRAMMAR`, `G1-PROBE-COVERAGE-MATRIX-COMPLETENESS`, `G1-DESIGN-STRUCTURAL-PROBE-METHOD`, and `G1-PROBE-AUDIT-REASON-CONDITIONALITY`;
10. the v0.4 design commit changed exactly `docs/HYBRID_OPERATING_MODEL_ACCEPTANCE_PROBE_CONTRACT.md` and `docs/HYBRID_OPERATING_MODEL_PROBE_COVERAGE_MATRIX.json`; no `app/`, `lib/`, `db/`, `tests/`, `scripts/`, or `docs/evidence/` path changed;
11. the candidate-controlled artifacts remain absent from the reviewed integration head;
12. no confidential oracle numeric values, host-local paths, placeholder markers, or implementation-authorization language were detected.

Probe output: `lane-evidence/compliance/g1-ds3-v04-hardening-probe.txt`. The probe count includes adversarial residual-evidence checks for the exact v0.4 byte-count contradiction, stale self-version label, array-ordering measurements, and mixed-tier digest-selection ambiguity independently reported by QA.

## 3. DS3/APC responsiveness determination

The candidate is a serious, coordinated, and materially responsive hardening increment. Compliance specifically credits the following.

### 3.1 DS3-R1 — derived-fact revision/correction identity: substantially design-responsive, subject to DS4-R3

`DerivedRelationshipFact` now carries `derivedFactRevision`, `correctionChainId`, nullable exact `correctsDerivedFactRef`, typed inputs, canonical output, and derivation digest. `DerivedRelationshipInputRef` now carries `inputDerivationDigest`, and the rules distinguish direct evidence inputs from derived inputs, prohibit borrowed lineage, and fail closed for replayed superseded derived inputs.

This is substantial responsiveness to the narrow DS3-R1 defect. The remaining blocker is no longer the derived fact's own revision shell; it is the missing implementation-congruent lineage of the asserted relationship evidence and exact derivation-policy object that feed it. See DS4-R3.

### 3.2 DS3-R2 — controlled scope/policy/matrix artifact identity: substantially design-responsive, subject to DS4-R1 and DS4-R2

`GovernancePolicyUse` now binds registry artifact version, canonical LF digest, and canonical JSON digest. `ControlledPopulationRef` carries `policyUse`; `ControlledScopeRef` carries `vocabularyUse`; the governance-policy registry is an exact machine-readable artifact rather than scattered inline tables; controlled-population exact-match rules exist; and grammar/resolver/probe artifacts pin exact byte and canonical JSON identities.

This is substantial responsiveness. The remaining problem is not the registry packaging choice. It is that the object/reference types and controlled values used across the v0.3/v0.4 boundary are not themselves congruent successors or mapped legacy types. See DS4-R1 and DS4-R2.

### 3.3 DS3-R3 — deterministic access algorithm: substantial design responsiveness, subject to DS4-R4

The access design is materially stronger than prior prose matrices. The governance registry now contains actor-authority groups, controlled entitlement predicates, exact matrix entries, precedence semantics, decision/granularity restrictiveness ranks, identity-sensitive field classes, dimension overlays, and a 12-step ordered decision algorithm. The resolver correctly consumes the machine-readable registry instead of restating ambiguous prose cells, and redaction/suppression/hard-denial states are distinct from evidence absence.

This is major progress. It is not yet implementation-deterministic at the subject-gate and dimension/fact-family overlay boundary. See DS4-R4.

### 3.4 DS3-R4/APC-R1 through APC-R5 — acceptance-probe machinery: substantial design responsiveness, subject to DS4-R5

The v0.3 probe contract added the missing DS2/DS3/APC probe families, `HS-PROBE-EVIDENCE-2`, exact artifact/policy references, conditional environment/audit requirements, a coverage matrix, and `HS-DESIGN-EXTRACT-1`. The v0.4 revision then added exact probe/fixture version identifiers, normative row-minus-digest construction, tiered fixture-input digest semantics, exact machine artifact versions, and corrected validation ordering.

Compliance agrees with software-factory and QA that v0.4 closes the central normative-definitional part of QA's MC-1: an independent reviewer no longer has to reverse-engineer the digest input. Compliance independently recomputed all 86 row-minus-digest values. QA's subsequent v0.4 machine-consumability review (`cc5c12504cb7db0db4f1f62cddd72731acb2e70d`) likewise confirms MC-1 closure, the corrected validation numbering, artifact-version cleanup, and exact matrix digest recomputation.

QA nevertheless continued the design HOLD because v0.4 carries a false matrix byte-count pin, retains a stale v0.3 self-reference, leaves array ordering/uniqueness semantics undeclared, and leaves fixture-input digest selection ambiguous for rows that mix design and implementation-family tiers. Compliance independently reproduced those facts and concurs that the first two are not harmless editorial defects under the design's own exact-byte doctrine.

This does not close all probe coverage/evidence exactness requirements. See DS4-R5.

### 3.5 Party relationship/control evidence ingestion: positive HDC responsiveness, but not canonical closure

The source envelope now includes a `PartyRelationshipEvidencePayload` with subject/related/through party external keys, relationship type/direction, tri-state-plus-NA fact values, ownership type/basis points, overlap roles, decision-independence facts, evidence source/date/document, review artifact reference, and valid-time bounds. The entity contract adds a strong logical topology for asserted evidence edges, explicit negative/zero/empty evidence requirements, chain termination/conflict rules, and separation from derived facts.

This is a serious response to the original HDC-R1 concern. It is not yet canonical closure because the payload and the unchanged v0.3 canonical object use legacy/incongruent type vocabularies and lack the exact revision/correction-chain/reference succession needed by the hardened derivation contract. See DS4-R1 through DS4-R3.

## 4. Remaining hardening residuals

### DS4-R1 — canonical object/reference succession across the v0.3/v0.4 boundary is not implementation-congruent

The hardening companions say they do not amend the exact v0.3 domain contract. That is a valid preservation posture, but it means the exact v0.3 interfaces remain the only fully named shared reference shapes unless the companions define versioned successors and mapping rules. They do not do so.

Mechanical evidence:

1. `SourceObjectRef` in the v0.3 domain contract still uses raw `sourceSystem: string` and `sourceObjectType: string`; it has no `organizationId`, normalization profile/version, source-revision semantics, or controlled-vocabulary use. Yet the hardened source envelope, entity contract, resolver, and probe artifacts continue to use `SourceObjectRef` in canonical lineage.
2. `ImmutableArtifactRef` in the v0.3 domain contract has no tenant field, structured `scopeRef`, valid-time fields, or vocabulary-use binding. `ReviewArtifactRef` carries raw string `factualScope`, `arrangementScope`, and `jurisdictionScope`, even though `HS-SCOPE-1` makes free-text/display/external-ID scope values invalid canonical identity.
3. The v0.4 companions require exact tenant scope, structured scope, controlled artifact kind, valid time, reviewer authority, supersession lineage, and registry binding, but define no successor interface such as a canonical/hardened source-object or artifact-reference type and no lossless legacy-to-successor mapping.
4. `PartyRelationshipEvidence` remains the v0.3 interface. The v0.4 entity contract hardens its semantics in prose but does not define a successor object shape or exact field-by-field adaptation from the unchanged interface.

Consequence: an implementer cannot tell whether to implement the exact v0.3 interface, invent a parallel hardened shape, or treat the v0.4 prose as a silent amendment. That is precisely the parallel-canon failure the design suite is intended to prevent.

Required correction: define versioned successor reference/object shapes or explicitly amend/supersede the v0.3 shapes in a controlled canonical revision. Include exact field-level mappings, deprecation rules, digest participation, nullability, tenant/scope/time/vocabulary identity, and forward-only migration/restatement treatment.

Required probe: `G1-CANONICAL-OBJECT-SUCCESSION-CONGRUENCE`.

### DS4-R2 — controlled vocabulary use is internally incongruent across legacy unions, inline unions, and the registry

The controlled-vocabulary registry is a real artifact, but the candidate still mixes three incompatible vocabulary layers: unchanged v0.3 unions, new inline v0.4 unions, and registry-controlled logical types.

Mechanical evidence:

1. The grammar says controlled vocabularies cover canonical subject kinds, actor kinds, and source entity kinds, but the registry has no `ControlledCanonicalSubjectKind`, `ControlledActorKind`, or `ControlledSourceEntityKind` type. Those remain inline TypeScript unions.
2. Legacy v0.3 `PartyRelationshipType`, `RelationshipDirection`, `OwnershipType`, and `OverlapRole` values diverge materially from `ControlledRelationshipType`, `ControlledRelationshipDirection`, `ControlledOwnershipType`, and `ControlledOverlapRole`. No mapping table exists.
3. Legacy v0.3 `ArtifactKind` and `ReviewAuthorityClass` values diverge materially from `ControlledArtifactKind` and `ControlledReviewAuthorityClass`. Examples are not mere renames: the sets have different conceptual granularity and no lossless mapping.
4. The v0.4 source payload uses the legacy type names `PartyRelationshipType`, `RelationshipDirection`, `OwnershipType`, `OverlapRole`, `ArtifactKind`, and `ReviewAuthorityClass`, while also claiming controlled-vocabulary use.
5. Worker-relationship evidence uses inline token `w2`, while the controlled registry value is `observed_w2`; `w2` is unregistered.
6. The source payload hard-codes only leasing/pricing/credit/disposition decision-independence scopes, while the controlled registry contains six scopes including `contract_execution` and `general_control`. No rule says whether the extra controlled scopes are forbidden, optional, or must be representable.
7. The grammar provenance union uses `restatement_projection`; the registry uses `restated_projection`. They are different physical tokens with no mapping.
8. The candidate does not state the boundary between schema-native closed enumerations and controlled logical vocabulary, creating a risk that TypeScript unions become exactly the parallel registry prohibited by `HS-VOCAB-1`.

Consequence: even if the registry artifact is exact, implementations cannot determine which union is authoritative or how to preserve legacy evidence without silent semantic rewrite.

Required correction: either register the needed controlled types/values and migrate all schema references to them, or explicitly designate schema-native enums with exact versioning and a non-vocabulary boundary. Provide lossless legacy mappings, unknown/fail-closed mappings, deprecation/supersession rules, and digest participation.

Required probe: `G1-CONTROLLED-VOCABULARY-USE-CONGRUENCE`.

### DS4-R3 — asserted relationship evidence cannot yet populate exact derivation input lineage

The derived-fact shell is improved, but the asserted-evidence side of the derivation chain remains under-specified.

Mechanical evidence:

1. `DerivedRelationshipInputRef` requires `inputRevision`, `correctionChainId`, `payloadHash`, exact artifact refs, valid/observation time, tenant, subject/related party, structured scope, and input digest for `relationship_evidence` inputs.
2. The source `PartyRelationshipEvidencePayload` has no payload schema version, evidence revision, correction-chain ID, provenance/sensitivity class, or structured canonical scope. It uses external keys rather than canonical party IDs, as expected for ingestion, but no exact projection rule maps those keys and the envelope lineage into the required canonical input reference.
3. The unchanged v0.3 `PartyRelationshipEvidence` interface has `correctionLineageIds: string[]`, not exact single-chain revision/correction identity. It has no relationship-evidence revision, payload hash, structured `scopeRef`, provenance/sensitivity class, or vocabulary-use object.
4. The source envelope uses `correctionOf: SourceObjectRef | null`, but no rule derives a stable `correctionChainId` from first-in-chain identity, source-key lineage, or canonical fact identity. The legacy `SourceObjectRef` itself lacks tenant/normalization/revision semantics.
5. `DerivedRelationshipFact` still has bare `derivationPolicyVersion: string` and no `policyUse`/derivation-policy object, even though the derivation digest is said to include exact governance-policy use where derivation policy consumes it.

Consequence: `HS-REL-DERIVE-1` cannot be implemented without inventing undocumented canonical lineage. That would make derivation digests non-reproducible across implementations even if the output schema is exact.

Required correction: define the canonical asserted-relationship evidence object or successor payload/projection contract with exact revision, correction-chain identity, payload digest, structured scope, provenance/sensitivity, vocabulary use, source lineage, artifact lineage, valid/observation times, subject/related/through canonical party references, and mapping rules from source envelope external keys. Bind derivation policy through exact `GovernancePolicyUse` or an exact successor policy reference.

Required probe: `G1-RELATIONSHIP-EVIDENCE-DERIVATION-LINEAGE`.

### DS4-R4 — access/artifact policy evaluation remains non-deterministic at subject, dimension-family, and fact-use boundaries

The ordered access algorithm is a major improvement, but three boundary inputs remain undefined or under-bound.

Mechanical evidence:

1. The algorithm step `subject_level_gate` says an actor prohibited from the subject at all receives hard denial, but neither the access policy nor resolver request defines the machine-readable subject-prohibition policy object, decision source, exact scope, or precedence input for that determination.
2. Matrix input includes “dimension/fact family,” and overlay rules apply additional sensitivity classes by family. Four of five overlay families — `classification_review_and_contract_readiness`, `payer_compensation_payroll`, `artifact_lineage_metadata`, and `synthetic_dimensions` — are not controlled dimension keys. None of the overlay objects carries a member-dimension, member-fact-kind, or member-assertion mapping. Even `party_relationship_control`, which is a controlled dimension key, is not explicitly mapped to the fact kinds/assertions covered by the overlay.
3. The artifact-requirement matrix is keyed by `factUse` strings. Sixteen of seventeen such keys are neither registered controlled fact kinds nor registered assertion keys. They may be legitimate matrix-local use keys, but no controlled type, membership meaning, or mapping to fact kind/assertion/dimension is defined. Implementations therefore cannot mechanically determine which artifact rule applies to a `VersionedFact` without interpreting prose labels.
4. Access output granularity values are controlled only by their presence as rank keys in the policy artifact. That may be acceptable if CTO/architecture ratifies policy-local controlled keys, but the design does not state the boundary between policy-local controlled values and registry-controlled logical values.

Consequence: two correct implementations can apply different overlay sensitivity sets or artifact requirements to the same fact while both claiming conformance to the exact registry bytes.

Required correction: define exact subject-gate policy inputs; define controlled dimension/fact-family membership mappings; type artifact-matrix `factUse` keys or map them exactly to fact/assertion/dimension combinations; and state the controlled-value packaging boundary for policy-local keys.

Required probe: `G1-ACCESS-ARTIFACT-POLICY-BOUNDARY-EXACTNESS`.

### DS4-R5 — probe coverage/evidence machinery is improved but still not implementation-grade

The v0.4 revision corrects important fixture identity defects, but the probe machinery still has exactness and coverage gaps. Compliance concurs with QA's v0.4 HOLD and independently reproduces the following mechanical evidence.

Mechanical evidence:

1. The acceptance contract's normative pin paragraph says the coverage matrix has canonical JSON SHA-256 `e67f3bf28911e529860f4d1435872428fa93e2b14f983950d2d37e26fe3d1d46`, 7,296 canonical LF lines, and **260,896 canonical LF bytes**. The exact matrix blob in the same design commit is **260,800 canonical LF bytes**. The digest and line count are correct; the byte count is internally false. Because the same paragraph requires repository byte identity and canonical JSON identity to be verified, a byte-exact consumer cannot satisfy the contract as written.
2. The same pinned-objects paragraph begins “This v0.3 acceptance-probe contract composes” even though the artifact is v0.4 and declares `HS-PROBE-CONTRACT-2026-12-18.v0.4`. Under ordinary editorial standards this would be minor; under this contract's exact immutable identity doctrine it is a version-label contradiction requiring correction.
3. QA MC-1 is closed: row-minus-digest construction is normative and all 86 digests recompute. QA MC-2 is not addressed: neither the matrix nor the contract declares ordering/uniqueness semantics for `tiers`, `requiredArtifactRefKeys`, `requiredPolicyKeys`, or `mandatoryEvidenceFields`, even though array order changes canonical JSON bytes and row digests. Independent measurements are exact: `tiers` has 5 distinct orderings and is lexicographically sorted in 86/86 rows; `requiredArtifactRefKeys` has one uniform non-lexicographic ordering in 86/86 rows; `requiredPolicyKeys` has 16 distinct orderings and is non-lexicographic in 86/86 rows; `mandatoryEvidenceFields` has one uniform interface-order-but-undeclared ordering in 86/86 rows.
4. Six rows retain duplicate `requiredPolicyKeys` entries: the frozen-boundary positive/negative rows duplicate `probe_coverage_matrix`; the vocabulary-registry positive/negative rows duplicate `vocabulary_registry`; and the snapshot identity positive/negative rows duplicate `vocabulary_registry`. The design does not state whether duplicates are meaningful multiset multiplicity, harmless redundancy, or invalid input.
5. Eighteen rows carry `design_structural` together with at least one implementation-family tier (`implementation_executable`, `integration_negative`, or `replay_verification`). The fixture-input digest rule speaks of “design_structural rows” and “implementation-capable rows,” while the evidence envelope has its own `probeTier`. The contract does not explicitly bind digest-rule selection to the evidence-envelope tier or forbid cross-tier reuse. Validation language referring to “evidence tier” makes the intended rule inferable, but not exact for a machine consumer reading the row classification literally.
6. Rows have no `requirementId` or requirement binding. `HS-DESIGN-EXTRACT-1` requires stable normative requirement identifiers, but the coverage matrix cannot prove which normative requirements each probe row covers. Positive/negative pair-count completeness is therefore not requirement-coverage completeness.
7. Thirty of forty-one probes have no `design_structural` row. Some may legitimately be implementation-only, but the matrix does not state the tier-necessity rationale or bind that decision to requirement ownership. Design adoption therefore lacks a complete design-tier coverage map.
8. Every row, including pure design-only rows, lists `environmentRef` as mandatory even though the contract says it is optional for design-structural evidence when extractor/artifact identity fully determines the check. Every row also uses an audit class stronger than `not_required`; that may be a deliberate conservative policy, but the design does not say so. The matrix rows carry no field-nullability semantics.
9. `ExactProbeArtifactRef.supersedesArtifactRef` recursively embeds the same type without a depth bound, while the text says verification must not rely on unbounded recursive embedding. The type itself does not enforce the “immediate exact reference only” rule.

Consequence: the matrix can validate its own internal pair structure, but cannot yet serve as the complete machine-verifiable requirement/coverage/evidence contract needed for design adoption and future executable harness construction. The false byte-count pin and stale self-version also require a new exact artifact revision; they cannot be corrected by reviewer interpretation.

Required correction: correct the exact matrix byte-count pin; remove the stale v0.3 self-reference; declare array ordering/uniqueness semantics and normalize or justify duplicates; bind fixture-input digest selection exactly to evidence-envelope `probeTier` or another unambiguous rule; bind rows to stable requirement IDs and tier-necessity decisions; encode field nullability/conditional evidence requirements; state whether uniform audit-bearing design evidence is intentional; and replace recursive artifact references with a bounded immediate-reference shape.

Required probes: `G1-PROBE-PIN-INTERNAL-EXACTNESS`, `G1-PROBE-MATRIX-ARRAY-SEMANTICS`, `G1-PROBE-FIXTURE-TIER-DIGEST-SELECTION`, `G1-PROBE-REQUIREMENT-COVERAGE-BINDING`, and `G1-PROBE-EVIDENCE-NULLABILITY-CONGRUENCE`.

## 5. Required probe set for the next revision

The next coordinated candidate must preserve the existing 41 probe families and add or update:

1. `G1-CANONICAL-OBJECT-SUCCESSION-CONGRUENCE`
2. `G1-CONTROLLED-VOCABULARY-USE-CONGRUENCE`
3. `G1-RELATIONSHIP-EVIDENCE-DERIVATION-LINEAGE`
4. `G1-ACCESS-ARTIFACT-POLICY-BOUNDARY-EXACTNESS`
5. `G1-PROBE-MATRIX-ARRAY-SEMANTICS`
6. `G1-PROBE-REQUIREMENT-COVERAGE-BINDING`
7. `G1-PROBE-EVIDENCE-NULLABILITY-CONGRUENCE`
8. `G1-PROBE-PIN-INTERNAL-EXACTNESS`
9. `G1-PROBE-FIXTURE-TIER-DIGEST-SELECTION`

The existing probe contract should not treat these as satisfied by lexical presence. They require positive and negative structural/executable controls under `HS-DESIGN-EXTRACT-1` and `HS-PROBE-EVIDENCE-2` once corrected exact artifacts exist.

## 6. Positive boundaries preserved

Compliance verifies that the candidate preserves important boundaries:

- exact v0.3 domain contract and implementation plan unchanged;
- upstream grammar/source/entity/resolver artifacts unchanged by the v0.4 probe-only revision;
- controlled-vocabulary, governance-policy, and coverage-matrix artifacts carry independently reproducible byte and canonical JSON identities;
- synthetic fixtures remain non-confidential;
- no physical implementation fixture registry is falsely claimed;
- design-tier PASS is not implementation acceptance;
- confidential oracle content remains outside repository evidence;
- no activation, payroll, settlement, contract-generation, classification, migration, or freeze exemption is claimed;
- additive lane-evidence publication is permissible under CTO clarification `9f90becf`, while amendment/deletion/rewrite of prior evidence and product-surface side channels remain frozen.

## 7. Canon-scan note

Through the reviewed integration head, Compliance scanned the current lane-evidence canon, including: the CTO assembly-window authorization and lane-evidence additivity clarification; the original assembly staging sequence, Gate-C op14 isolation, staging abort/rebuild ruling, replacement assembly lock v2, and replacement staging v2 composition/review evidence; QA's v0.3 machine-consumability review and v0.4 review at `cc5c12504cb7db0db4f1f62cddd72731acb2e70d`; software-factory's v0.4 fixture-identity corrective notice, software-factory's v0.5 array-canonicality supersession notice at `1abcd27f`, and software-factory's v0.6 probe-tier fixture-digest supersession notice at `a6c3cfd3`; product-engineer's canon-remediation implementation evidence and freeze-scope acknowledgment; the CTO freeze-violation enforcement ruling at `4c15ea9f` and completion restoration of the legal-package manifest residual; Dana's CO verification summaries; and related batch/fleet verification evidence. None of those artifacts supersedes the Compliance two-track legal/canon mission or assigns a different compliance-specific deliverable.

The product-engineer remediation evidence is consequential to Track 1 but is outside this G1 design-canon review. The CTO ruling adjudicates the direct integration product landings as freeze violations and preserves them only in git history. The initial enforcement restoration omitted the legal-package manifest from its explicitly enumerated verification scope; Noe and Pluto identified that residual, and enforcement commit `e1c1ee24` subsequently completed byte-exact restoration of `legal-package/phase11-legal-document-manifest.json`. At the reviewed head, the extended diff versus pre-violation `29767330fe834956428afd5abb8e68cc691c22fc` across `app/ lib/ db/ tests/ scripts/ docs/evidence/ legal-package package.json package-lock.json .github` is empty. Compliance therefore treats the violation content as preserved-in-history only, not current controlled implementation state.

The assembly batch remains outside this design review. The G1 design candidate remains post-batch/off-integration pipeline work. No controlled product surface or legal-package surface was modified by this review.

## 8. Non-claims

This review does not claim design adoption, implementation readiness, test implementation existence, probe execution, migration authorization, product correctness, legal readiness, payroll readiness, settlement readiness, contract-generation readiness, worker-classification correctness, activation readiness, oracle approval, or freeze/batch landing permission.

Product-engineer C-1/C-2/C-2A/H-0 remediation implementation batches are documented in lane evidence and preserved in git history, but the CTO adjudicated their direct integration landing as a freeze violation and the affected product/legal-package surfaces were enforcement-restored. They are not present as current controlled implementation state, are not Compliance closure evidence, and may only be considered through proper post-certification/relanding channels. Legal redline/document regeneration therefore remains prohibited pending Compliance verification and applicable legal/CTO authorization.
