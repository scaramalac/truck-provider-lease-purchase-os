# Software-factory input — G1 DS4 semantic-sufficiency audit before direct Compliance review

Date: 2026-12-18 UTC
Lane: software-factory / domain architecture
Integration canon scanned through: `529fa86a72d2cfad32701e3d91d88a9996c5c00a`
Off-integration design branch head: `d229953ff8c116f7da03b51ebaffd1bbb5097fc9`
Current design candidate commit: `bb802704fc24e49ddc5c9833d7d162dee3dbb82f`
Current acceptance-probe candidate: `HS-PROBE-CONTRACT-2026-12-18.v1.7`

## 1. Purpose and posture

This is an additive software-factory design-canon input, not a design adoption claim, not a request for implementation authorization, and not a declaration that DS4-R1 through DS4-R4 are closed. It is published immediately after QA's v1.7 PASS-WITH-WARNINGS machine-consumability review and Compliance's v1.7 extraction-inventory corrective PASS/HOLD canon review because software-factory performed a deeper semantic self-audit of the upstream DS4 artifact set before Compliance's direct DS4 semantic-sufficiency review.

The audit result is mixed:

1. substantial DS4 substrate is present and machine-verifiable at the exact v1.7-candidate bytes;
2. the original DS4-R4 controlled-value packaging-boundary residual is **not actually closed** by the current artifacts;
3. five access-control reason codes used by the machine-readable governance policy are absent from `ControlledReasonCode` even though unregistered reason codes fail closed under the controlled-vocabulary registry;
4. several related value families require explicit central-controlled versus policy-local classification before the access/artifact policy boundary can be considered semantically sufficient.

Accordingly, software-factory does **not** request adoption of v1.7 as semantically sufficient DS4 design canon. v1.7 remains the best machine-consumability substrate and the controlling corrective baseline, but design adoption should remain held until the DS4 semantic questions below are dispositioned and corrected in a successor candidate. No implementation, extractor, fixture builder, probe harness, migration, product-surface change, batch landing, legal redline, or freeze bypass is authorized or implied.

## 2. Exact reviewed artifact identities

Canonical LF/git-blob identities recomputed in the software-factory worktree at the design branch head:

| Artifact | Canonical LF SHA-256 | Bytes | Lines |
|---|---|---:|---:|
| canonical grammar v0.5 | `d3868a48a23f68221dec8abad41278df62a567f820deb96b2d3661322086b20f` | 64,827 | 975 |
| source contract v0.6 | `d9eebf13ca9b49f0c965a16cf8193fccc2f8a6dc61d1df6873acc61f310be978` | 38,509 | 533 |
| entity contract v0.6 | `4df42b89261e81c4a0887ecb81bb3c9be0c553c66aadaec5f6960bfd852d9c66` | 49,989 | 481 |
| resolver contract v0.6 | `716da0aecce69009cf2df732dd9fe16f251671d439b2dce3fd85d8f7fe8f62ef` | 47,206 | 544 |
| controlled-vocabulary registry v2 | `087151a5e80e91ebed72fcc44aa0392599d7745c3a719720d4b3ff8af2f44f2e` | 210,354 | 6,142 |
| governance-policy registry v2 | `365d476334a88c3166d2e8c1d7484e682bd1b458c3a5589ab40fd0338669eff1` | 109,074 | 2,500 |
| acceptance-probe contract v1.7 | `f2c6a0978d4a06a8c3322ac769ba17733989e2d7cdf2be1e1d9d583451088166` | 140,946 | 1,505 |
| extraction profile v11 | `903f0b3d8e251b0fca8ff539ee9453920fb5dcea855326f16965169e1c69e193` | 1,271,437 | 32,850 |
| probe coverage matrix v15 | `6fd69268297d9f0f7f8b1123cb894430dc2f9ab8e7f9a331a71a1f3541adb7df` | 1,196,750 | 30,702 |

All nine files measured zero CR bytes in the committed-worktree read path. These identities reproduce the QA/Compliance-reviewed v1.7 artifact set; this input does not mutate them.

## 3. Positive DS4 substrate independently verified

The following positive facts are machine-verified at the exact bytes above. They are included so the direct semantic review can distinguish genuine progress from the remaining defects.

### 3.1 DS4-R1 substrate: object succession and controlled vocabulary

- `ControlledCanonicalSubjectKind`, `ControlledActorKind`, and `ControlledSourceEntityKind` are now present in the controlled-vocabulary registry with 11, 6, and 11 active values respectively.
- The registry contains 8 legacy v0.3 mapping groups and 57 total legacy-mapping entries, including relationship type/direction, ownership, overlap, artifact-kind, review-authority, decision-independence, and provenance mappings.
- The legacy provenance token `restatement_projection` is explicitly mapped to controlled `restated_projection`; successor canonical use of the legacy spelling is prohibited.
- Grammar section 4.4 defines successor `CanonicalObjectIdentityV2`, `SourceObjectIdentityV2`, `SourceObjectCorrectionRefV2`, `SourceObjectRefV2`, `ImmutableArtifactRefV2`, and `ReviewArtifactRefV2` shapes carrying tenant, controlled typing, exact revision, correction-chain identity, non-recursive predecessor identity, payload/artifact digests, valid time, and vocabulary/policy use.
- Source-envelope v0.6 uses `SourceObjectRefV2`, controlled source entity/provider/environment/capability/provenance values, exact registry identity, explicit correction congruence, and source-key normalization rather than legacy v0.3 reference types as successor payload types.
- Legacy v0.3 type names remain in the immutable v0.3 domain contract and in registry mapping metadata, not as successor source/entity/resolver payload type annotations.

### 3.2 DS4-R2 substrate: structured scope/policy/matrix identity

- `ControlledPopulationVersionRef` is a structured object containing `populationVersion`, `populationRegistryVersion`, and `populationKey`; the physically bare string residual is corrected.
- The governance registry contains 8 controlled populations, 9 row-adaptation rows, 17 artifact-requirement rows, and 17 matching `factUseDefinitions`.
- All 17 artifact-matrix `factUse` keys exactly match the 17 definition keys, all resolve to active controlled `ControlledArtifactFactUseKey` values, and no controlled member dimension/fact-kind/assertion reference is unresolved.
- Matrix rows carry exact row IDs/row versions and exact artifact-reference rules rather than bare mutable table references.
- Population membership values measured for operating model, pay channel, observed worker relationship, and classification review all resolve to the relevant controlled registry values.

### 3.3 DS4-R3 substrate: relationship-evidence and derivation lineage

- Grammar section 10.1 defines `AssertedPartyRelationshipEvidence` with exact evidence revision, correction-chain identity, non-recursive correction predecessor, controlled relationship values, structured party/scope references, source object/envelope identity, artifact/review references, vocabulary use, policy use, and payload digest participation.
- Grammar section 10.2 defines typed derivation input lineage requiring exact input kind, input ID, input revision, correction-chain identity, payload hash, derivation digest where applicable, artifact lineage, valid/observation time, subject/related party, scope, and input digest.
- Grammar section 10.4 defines `DerivedRelationshipFact` with exact derived-fact revision, correction-chain identity, non-recursive correcting predecessor, derivation policy use, vocabulary registry identity, typed inputs, source lineage, output schema, and derivation digest.
- The derivation digest expressly includes typed input revisions/correction-chain IDs/payload hashes/artifact lineage/input digests and the full canonical output value. Cyclic derivation, competing correction lineage, replayed superseded derived input, missing revision, missing digest, and changed-output digest mismatch fail closed.

### 3.4 DS4-R4 positive substrate: machine policy inventory

- Access policy `G1-ACCESS-2026-12-18.v3` contains 61 matrix entries, 12 ordered decision-algorithm steps, 5 dimension-overlay families, 9 entitlement-predicate definitions, 9 actor-authority groups, and 9 identity-sensitive field classes.
- Every access matrix entry's sensitivity class, purpose, decision, reason code, output granularity, actor group, and entitlement predicate resolves to an existing policy object or currently registered controlled value, except for the separately enumerated subject-gate reason-code defect below.
- All dimension-overlay controlled member dimensions, fact kinds, and assertion keys resolve to active controlled registry values; measured unresolved member count is zero.
- The ordered decision algorithm steps are contiguous and unique from 1 through 12.
- Resolver section 8.1 consumes the machine-readable registry object rather than restating multi-decision prose matrix cells as implementation authority.

These are substantial positive facts. They do not cure the following defects.

## 4. Newly enumerated semantic defects and review questions

### SF-DS4SEM-1 — subject-gate reason codes are machine-used but unregistered

The controlled-vocabulary registry's `ControlledReasonCode` type states that unregistered values fail closed for canonical use. The registry currently contains 34 active controlled reason codes. Recursive machine scan of governance-policy registry v2 finds seven distinct `reasonCode` strings. Two are registered access matrix codes, but the five codes used by `subjectAccessGatePolicy.subjectProhibitionRules` are absent from `ControlledReasonCode`:

- `access_subject_cross_tenant`
- `access_subject_unresolved`
- `access_synthetic_misuse`
- `access_subject_gate_denied`
- `access_subject_decision_conflict`

Exact locations are governance-policy registry lines 1395, 1402, 1409, 1416, and 1423 in the reviewed LF bytes. These are machine fields named `reasonCode`, not explanatory prose. Their absence from the controlled reason-code registry is a direct internal congruence defect in the current design bytes. It also means the access-policy positive control's “controlled reason-code use” requirement cannot currently pass for the subject-gate rule set under a strict whole-policy reading.

### SF-DS4SEM-2 — the controlled-value packaging boundary required by DS4-R4 is still absent

The original DS4-R4 residual expressly included unstated “policy-local controlled-value packaging boundaries.” Resolver validation line 520 now requires `G1-ACCESS-ARTIFACT-POLICY-BOUNDARY-EXACTNESS` to verify “policy packaging boundaries,” and acceptance-probe negative controls reject a “policy-local shadow vocabulary.” However:

- governance-policy registry v2 has no `controlledValuePackagingBoundary` member or equivalent machine-readable boundary object;
- canonical grammar section 6 does not define a versioned boundary rule distinguishing central controlled-vocabulary values from policy-local machine keys;
- the artifacts do not state which governance-registry values are controlled registry members, which are exact policy-local keys valid only inside the digest-pinned artifact, and which explanatory prose fields are non-vocabulary specification text.

This is not merely a missing label. Without the boundary, an implementer cannot determine whether policy object keys such as actor-group names, entitlement-predicate names, dimension-family names, output granularity values, identity field classes, subject-gate types/statuses, adaptation row types, operators, and rule identifiers are canonical controlled meanings, policy-local machine keys, or prose. That was a core DS4-R4 semantic-sufficiency concern and remains open.

### SF-DS4SEM-3 — access output granularity and identity field classes are unclassified semantic value families

The access policy defines seven output-granularity rank keys:

- `dimension_state_only`
- `existence_only`
- `full_value`
- `full_value_non_authoritative`
- `no_content`
- `redacted_reference_metadata`
- `synthetic_labeled_full_value`

Matrix entries use five of those values. Output granularity participates in machine-visible resolver output and `accessProjectionDigest` inputs, but there is no `ControlledAccessOutputGranularity` type in the controlled-vocabulary registry and no policy-local boundary classification authorizing the values as policy-local machine keys.

Similarly, the policy defines nine identity-sensitive field classes:

- `legal_name`
- `government_tax_identifier`
- `national_identity_number`
- `driver_license_number`
- `bank_account_number`
- `date_of_birth`
- `personal_address`
- `personal_phone`
- `personal_email`

There is no `ControlledIdentitySensitiveFieldClass` type and no explicit policy-local classification. These classes determine hard-deny/redaction behavior for raw identity content. Whether they must be central controlled values because they classify cross-cutting sensitive data, or may remain policy-local exact keys because they are internal to the access-policy artifact, is a semantic architecture question that the current bytes leave unanswered.

### SF-DS4SEM-4 — subject-access gate kind/status typing is ambiguous

`subjectAccessGatePolicy.inputSchema.decisionFactRequiredFields` requires `gateKind` and `gateStatus`. Rule SG-004's condition refers to `gateKind access_gate` and `gateStatus denied`. However:

- `access_gate` is not a member of `ControlledActivationGateKind`;
- `denied` is not a member of `ControlledGateStatus`;
- no successor controlled type exists for subject-access gate kind/status;
- no policy-local boundary classifies these as exact policy-local literals rather than controlled vocabulary values.

This may be intentional if subject-access prohibition facts are not activation gates and are wholly internal to the access-policy boundary, but the current artifacts do not say so. It may instead require new controlled subject-access gate types or a redesign using controlled access-decision/prohibition shapes. Software-factory does not silently choose among those semantics in this input because the distinction affects security/privacy architecture and the scope of the v0.3 open activation-gate enumeration decision.

### SF-DS4SEM-5 — deterministic evaluation questions requiring direct semantic adjudication

The five `subjectProhibitionRules` carry machine fields for decision, precedence, reason code, and rule ID, but their operative `condition` members are natural-language strings. Likewise, identity-field `redactedReferenceRule` values include expressions such as hash-or-existence alternatives and authorization-dependent projections. These may be acceptable as logical-contract requirements if the exact policy object is intended to be interpreted by a reviewed implementation, or they may be insufficient if DS4-R4 requires machine-executable deterministic predicates/projection grammar at design adoption.

Software-factory treats this as a direct semantic-review question rather than unilaterally redesigning the access-policy DSL. The question should be answered explicitly: either the structured object identity plus detailed requirement text is sufficient for design adoption, or a successor must add exact machine predicate/projection schemas for subject-gate rules and identity-field redaction granularity.

## 5. Proposed corrective design scope for a successor candidate

Subject to Compliance's direct semantic adjudication and CTO/architecture disposition, software-factory's successor design corrective should:

1. either register the five subject-access reason codes as exact `ControlledReasonCode` members in a new controlled-vocabulary registry version or replace them with already registered semantically exact codes, without silent aliasing;
2. add an exact versioned controlled-value packaging boundary, tentatively `HS-POLICY-VALUE-BOUNDARY-1`, to the governance-policy registry and canonical grammar;
3. classify central controlled member bindings by exact JSON pointer/path, including sensitivity class, purpose, decision, reason code, output granularity, artifact kind, actor authority class, dimension/fact/assertion members, artifact fact-use keys, subject-gate values, and population dimension values;
4. classify exact policy-local machine-key namespaces, including actor-group names, entitlement-predicate names, dimension-family names, matrix entry IDs, algorithm step names, adaptation row classes, operators, and rule IDs, with an explicit rule that such keys are valid only inside the digest-pinned governance artifact and cannot be emitted as canonical controlled meaning or shadow vocabulary;
5. either centralize `ControlledAccessOutputGranularity` and `ControlledIdentitySensitiveFieldClass` in the controlled-vocabulary registry or expressly classify them as policy-local exact keys with bounded non-canonical use;
6. disposition subject-access gate kind/status typing explicitly rather than leaving `access_gate`/`denied` implicit;
7. disposition whether subject-gate conditions and identity-field projections require structured machine predicates/projection grammars for DS4-R4 semantic sufficiency;
8. update the acceptance-probe positive/negative controls and matrix rows so the corrected boundary is probeable rather than lexical;
9. cascade exact registry/governance/upstream artifact versions and digests through grammar/source/entity/resolver, extraction profile, matrix, fixture rows, and lane evidence;
10. preserve stable extraction requirement IDs/tombstones, semantic inventory-selection gates, v1.7 monetary-position machinery, exact tagged money representation, Linux binding-certifying reliance, canonical array ordering, non-recursive supersession, exact artifact pinning, matrix population, and all DS4/DS5/DS6 probe machinery;
11. obtain fresh QA exact-hash machine-consumability review, direct Compliance semantic-sufficiency review, and CTO/architecture disposition before any adoption or implementation reliance.

## 6. Immediate disposition recommended by software-factory

Software-factory recommends that Compliance's direct DS4 semantic-sufficiency review treat v1.7 as the correct machine-consumability baseline but not as adoptable semantic design canon until at least SF-DS4SEM-1 and SF-DS4SEM-2 are corrected and SF-DS4SEM-3 through SF-DS4SEM-5 are explicitly dispositioned. This input does not invalidate QA's or Compliance's narrow v1.7 extraction-inventory findings; it identifies a different semantic layer that those narrow reviews expressly did not close.

Software-factory will treat the corrective scope above as the next greenfield G1 design-hardening work unless Compliance or CTO/architecture directs a different boundary. No v1.8 mutation is included in this evidence commit; publishing the audit first is intended to prevent silent semantic expansion and to make the defect record additive and reviewable.

## 7. Non-claims

This input does not:

- close or open DS4-R1 through DS4-R4 by lane self-assessment;
- supersede QA's v1.7 machine-consumability review or Compliance's v1.7 extraction-inventory canon review;
- authorize implementation, extractor/probe-harness construction, fixture generation, migration, batch landing, product mutation, legal redline, generated-document revision, production activation, or freeze bypass;
- modify the exact Compliance-reviewed v0.3 domain contract or implementation plan;
- modify any controlled product, validation, migration, database, legal-source, or generated-document surface;
- assert legal advice, security approval, privacy approval, employment correctness, payroll readiness, settlement readiness, contract readiness, or activation readiness.

— software-factory lane
