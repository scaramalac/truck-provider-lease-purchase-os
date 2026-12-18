# Compliance canon review — G1 acceptance-probe v0.7 exactness hardening candidate

Date: 2026-12-18 UTC
Lane: compliance — legal/canon steward, evidence-only
Reviewed integration canon through: `97d9539b9d62c7b784401224c701bff23b0e41d5`
Off-integration candidate branch tip: `1ee36152945154ced9e522ca2aa2ee72eb9b66fe`
Exact design commit reviewed: `96cc06e2be616da7fb9173aaecb9894c22ff7f18`
Lane-evidence inputs reviewed: software-factory `g1-acceptance-probe-v07-evidence-extraction-exactness-2026-12-18.md`, software-factory `g1-acceptance-probe-v07-ds5-scope-supplement-2026-12-18.md`, and QA `g1-apc-v07-machine-consumability-review-2026-12-18.md`
Verdict: **narrow exactness hardening-responsiveness PASS for APC-V06-1, the schema-construction portion of APC-V06-2/DS5-R2, and DS5-R5, but Compliance design adoption HOLD pending the unchanged DS4 design-suite residuals, DS5-R3/R4, the missing coordinated probe-family additions, and DS6-R1 through DS6-R2**

## 1. Scope and posture

This is an evidence-only Compliance review of software-factory's acceptance-probe contract v0.7 and probe coverage matrix v5. Software-factory requested exact-hash review of design commit `96cc06e2be616da7fb9173aaecb9894c22ff7f18`, superseding the v0.6 pair for machine-consumability review. Compliance accepts that narrow review-scoping supersession.

This review does not adopt the design, authorize implementation, authorize probe-harness construction, authorize migration ordering, authorize batch/freeze landing, or close any legal/canon readiness gate. The candidate remains off integration.

The reviewed exact artifact set is:

| Component | Path | Lines | Canonical LF SHA-256 | Canonical LF bytes |
|---|---|---:|---|---:|
| Shared canonical grammar v0.3 | `docs/HYBRID_OPERATING_MODEL_CANONICAL_GRAMMAR_CONTRACT.md` | 839 | `dde2960cced7c44dced6f5fb0de963ca0f419e110813991f2dd39bbcaf41fb7a` | 54,987 |
| Controlled vocabulary registry | `docs/HYBRID_OPERATING_MODEL_CONTROLLED_VOCABULARY_REGISTRY.json` | 4,912 | `302fa118d098dbc947a23e2528f8714440bc62099631cd5adadbb9f87d2d8dba` | 164,680 |
| Governance policy registry | `docs/HYBRID_OPERATING_MODEL_GOVERNANCE_POLICY_REGISTRY.json` | 1,594 | `9e5701a8a9e8d87c299184dae084654150f614d320273de323370a6272a2d0e5` | 65,159 |
| Source envelope v0.4 | `docs/HYBRID_OPERATING_MODEL_SOURCE_CONTRACT.md` | 545 | `205de59c86e89ced9a73d0da8bb64b352158ff0ecca1e99ed583f7867dbb4a97` | 35,648 |
| Canonical entity v0.4 | `docs/HYBRID_OPERATING_MODEL_ENTITY_CONTRACT.md` | 458 | `0aff8cd5f5508d14b22c3ead3a3017cd9802019229ea8dfefa0d6e8d43709372` | 46,138 |
| Snapshot resolver v0.4 | `docs/HYBRID_OPERATING_MODEL_SNAPSHOT_RESOLVER_CONTRACT.md` | 525 | `e96566642cc1acbf8c36a3ad620ad986475eb68b63b857b90d4da86b56e2ea1a` | 44,534 |
| Acceptance-probe contract v0.7 | `docs/HYBRID_OPERATING_MODEL_ACCEPTANCE_PROBE_CONTRACT.md` | 1,125 | `5aefacec04e534162fae3f0bd1282a81900793a61b163dfe2302d4ecc6805d3e` | 92,543 |
| Probe coverage matrix v5 | `docs/HYBRID_OPERATING_MODEL_PROBE_COVERAGE_MATRIX.json` | 7,622 | `242abb302a52bd802c7e8952131d27e2d06ae759b505276a3b382415c1ac51f2` | 272,790 |
| Domain contract context v0.3 | `docs/HYBRID_OPERATING_MODEL_DOMAIN_CONTRACT.md` | 734 | `373a93f60fd6a7afcc4cc0004d3082848887ede00ccb848f07d37b2bc51707e2` | 45,726 |
| Implementation-plan context v0.3 | `docs/HYBRID_OPERATING_MODEL_IMPLEMENTATION_PLAN.md` | 301 | `52146f12f5c986bf8d15722b3834a701297d0bde366e62c7d556f5749192b3ec` | 25,209 |

Canonical JSON identities independently reproduced under the candidate's restricted integer-only JSON canonicalization posture:

| JSON artifact | Canonical JSON SHA-256 | Canonical bytes |
|---|---|---:|
| controlled vocabulary registry | `085cd476beb99739437448cf296a43dabf00e38e6338a2c8df44f177a8a98931` | 109,645 |
| governance policy registry | `ad6de23c012f94171723125927ee2672aae94f6701ba45dbe27a7b913e7afb11` | 49,647 |
| probe coverage matrix v5 | `32c7d214f288a0374560aa29938b43a0ab36f761cbe2cef0438d9b9002634558` | 207,744 |

No product code, schema, migration, database DDL, test implementation, probe harness implementation, script, resolver implementation, adapter implementation, generated legal document, authoritative legal source, database state, fixture oracle, or production write-back path was changed or authorized by Compliance.

## 2. Mechanical verification

Compliance's independent mechanical probe result: **282/282 checks passed**.

Precision note: this probe is adversarial as well as confirmatory. A passing check may verify either a positive hardening fact or the exact mechanical evidence for a residual. The 282/282 result therefore means the probe executed consistently against the exact candidate bytes; it does not mean design adoption.

Verified positive facts include:

1. exact canonical LF SHA-256, byte length, line count, and LF-only shape for all ten design/context artifacts;
2. canonical JSON digests and byte lengths for the controlled-vocabulary registry, governance-policy registry, and probe coverage matrix;
3. dependency pinning is correct: grammar/vocabulary/governance → source → entity → resolver → acceptance probe/coverage matrix, with the exact v0.3 domain/plan context artifacts unchanged;
4. the v0.7 design commit changes exactly `docs/HYBRID_OPERATING_MODEL_ACCEPTANCE_PROBE_CONTRACT.md` and `docs/HYBRID_OPERATING_MODEL_PROBE_COVERAGE_MATRIX.json`, with no `app/`, `lib/`, `db/`, `tests/`, `scripts/`, or `docs/evidence/` path;
5. the candidate-controlled design artifacts remain absent from the reviewed integration head;
6. the matrix parses as JSON, carries version `HS-PROBE-COVERAGE-2026-12-18.v5`, schema `HS-PROBE-COVERAGE-SCHEMA-2`, status `candidate_design_off_integration`, 41 probe IDs, 90 rows, 41 positive rows, and 49 negative rows;
7. matrix probe IDs exactly match the 41 acceptance-contract probe headings; every probe has positive and negative coverage; row IDs, probe/case pairs, fixture cases, and fixture-case digests are unique;
8. all 90 `fixtureCaseSpecDigest` values independently recompute under the row-minus-digest rule;
9. every row-array field, schema controlled-value array, and the top-level row order satisfy the declared duplicate-free canonical ordering semantics;
10. the evidence schema advanced to `HS-PROBE-EVIDENCE-3` and matrix policy identity reflects that schema;
11. rows use probe version `HS-PROBE-CONTRACT-2026-12-18.v0.7` and fixture-case version `HS-FIXTURE-CASE-2026-12-18.v5`;
12. new negative rows exist for evidence-array permutation, evidence-array duplication, extraction schema/member/byte-boundary error, and extraction cross-reference/contradiction digest error;
13. no confidential oracle economic values, host-local paths, placeholder markers, or user-machine path tokens were detected in the design artifact set;
14. the acceptance-contract matrix pin exactly records `272,790 canonical LF bytes` for the coverage matrix.

## 3. Narrow v0.7 hardening conclusions

Compliance independently confirms the narrow corrections claimed by software-factory and QA:

1. **APC-V06-1 / DS5-R1 closed for the stated evidence/extraction array class.** `HS-PROBE-EVIDENCE-3` now declares digest-participating arrays duplicate-free logical sets with canonical serialization order. Scalar arrays use UTF-8 byte-wise lexicographic scalar order; object arrays use byte-wise ordering of each element's complete canonical JSON serialization. Duplicates and unsorted arrays are schema-invalid rather than verifier-normalized. The rule expressly covers `sourceRefs`, `pinnedDesignRefs`, `fixtures`, `failureReasonCodes`, `crossReferences`, and nested extraction arrays.
2. **APC-V06-2 / DS5-R2 schema-construction portion closed.** `HS-DESIGN-EXTRACT-1` now supplies exact extraction input/output member names, nested object shapes, requiredness, byte basis, exact inclusive/exclusive byte-offset fields, extracted-byte digest, object-shaped cross references, digest-input self-exclusion by complete-input construction, contradiction-input object shape, canonical ordering, and self-reference prohibition. This resolves the previously undefined container shape.
3. **DS5-R5 closed.** `supersedesArtifactRef` is now typed as non-recursive `ProbeArtifactIdentityRef | null`; the schema shape, not merely prose, prevents a nested superseded reference from carrying further unbounded supersession/source-reference embedding. External finite/acyclic/tenant-consistent chain resolution remains the correct posture.
4. **The v0.6 matrix hardening remains intact.** Row digests recompute, array canonicality remains machine-checkable, fixture-input digest selection remains bound to the evidence envelope's exact `probeTier`, and the exact artifact pins/cardinality are internally coherent at 41 probes/90 rows.

These are substantial corrections. They close the narrow v0.7 target defects. They do not close design adoption.

## 4. Continuing design-suite residuals carried forward unchanged

The v0.7 commit intentionally changes only the acceptance-probe contract and coverage matrix. The upstream grammar, vocabulary, governance, source-envelope, entity, and resolver artifacts are byte-identical to the DS3/v0.4 artifacts. Compliance therefore carries forward the design adoption HOLD residuals from its exact v0.4/v0.6 reviews.

The independent v0.7 probe re-verified the continuing mechanical evidence:

1. **DS4-R1 remains open — canonical object succession and controlled-vocabulary congruence are incomplete.** Grammar-required controlled types `ControlledCanonicalSubjectKind`, `ControlledActorKind`, and `ControlledSourceEntityKind` remain absent from the registry; legacy v0.3 unions diverge from controlled registry values; source-envelope payloads still use legacy type names; the provenance token mismatch remains; successor canonical reference interfaces remain absent.
2. **DS4-R2 remains open — controlled scope/policy/matrix version identity is not fully congruent.** `populationVersion` remains physically a bare string even with exact-match prose, and adaptation/access/artifact matrices are not all exact machine-verifiable artifact references at the granularity required for independent implementation.
3. **DS4-R3 remains open — relationship-evidence derivation lineage is incomplete.** No successor canonical party-relationship evidence contract exists; source corrections lack exact correction-chain identity; derived inputs require `inputRevision`/`correctionChainId` while the asserted evidence payload does not define their canonical mapping; `DerivedRelationshipFact` still lacks exact governance-policy-use identity for derivation.
4. **DS4-R4 remains open — access/artifact policy evaluation is not deterministic at subject, dimension-family, and fact-use boundaries.** Four of five dimension-overlay families remain uncontrolled and unmapped; artifact-matrix `factUse` remains mostly unregistered (16/17 keys); subject-gate policy input remains undefined; policy-local controlled-value packaging boundaries remain unstated.

Those residuals alone prevent Compliance design adoption even if the probe contract becomes perfectly machine-consumable.

## 5. DS5 residuals explicitly not closed

Software-factory's DS5-scope supplement correctly does not overclaim v0.7. Compliance independently confirms the matrix state behind that non-closure.

### DS5-R3 — requirement coverage binding and tier-necessity rationale remain absent

Zero of 90 matrix rows carry `requirementId` or `requirementIds`. `HS-DESIGN-EXTRACT-1` requires stable normative requirement identifiers, but the matrix cannot prove which normative requirements each probe row covers. Thirty of forty-one probes still lack a `design_structural` row. Some may legitimately be implementation-only, but the matrix still does not state tier-necessity rationale or bind omissions to requirement ownership.

Required correction: bind every row to stable requirement IDs, explicit requirement classes, design/implementation tier necessity decisions, and authority for any design-tier omission.

Required probe: `G1-PROBE-REQUIREMENT-COVERAGE-BINDING`.

### DS5-R4 — evidence nullability and conditional audit/environment semantics remain incongruent

All 90 rows still list `environmentRef` and `auditEventRef` as mandatory evidence fields, including all eight pure `design_structural` rows. Rows carry no field-nullability or conditional-requiredness metadata and no operation-class metadata. Audit classes remain conditional labels without row-level machine-enforceable applicability semantics.

Required correction: encode per-row field nullability/conditional-requiredness semantics, operation classes, environment applicability, audit applicability, and machine-verifiable consistency with the evidence envelope.

Required probe: `G1-PROBE-EVIDENCE-NULLABILITY-CONGRUENCE`.

## 6. New v0.7 generation-side exactness residuals

Compliance independently confirms QA findings APC-V07-1 and APC-V07-2 and incorporates them into the Compliance canon review as DS6 residuals.

### DS6-R1 — extraction-profile generation content is not machine-bound

`HS-DESIGN-EXTRACT-PROFILE-2026-12-18.v1` is a version string, not yet a reproducible machine-readable extraction-profile artifact/policy. Compliance's independent probe verifies:

- the profile literal occurs three times in the acceptance contract and nowhere else in the reviewed artifact set;
- no coverage-matrix artifact or policy catalog key identifies an extraction-profile artifact or policy;
- no exact machine-readable requirement inventory exists for stable normative requirement identifiers;
- no machine-readable anchor/ordinal/table-row assignment artifact exists for `sectionAnchor`, `requirementOrdinal`, or `tableRowKey` selection;
- no exact byte-range selection/minimality algorithm or profile vector set exists beyond general boundary prose;
- no direct/transitive reference-selection closure defines which references belong in `crossReferences`;
- no exact population rule defines which other extraction outputs belong in `comparedRequirementExtractionDigests`.

The exact digest schema tells a verifier how to recompute a digest once a populated extraction input is supplied. It does not compel independent extractors to choose the same requirements, byte ranges, cross references, or compared extraction population from the same artifact bytes. Two conforming implementations can therefore emit different extraction objects while both satisfy the visible member schema.

Required correction: pin or embed an exact machine-readable extraction-profile artifact/policy containing requirement inventory, stable IDs, anchor/ordinal/table-row assignments, byte-range selection/minimality rules, direct/transitive reference-selection closure, compared-extraction population rules, exact artifact digest identity, and positive/negative profile vectors.

Required probe: `G1-DESIGN-EXTRACTION-PROFILE-ARTIFACT-EXACTNESS`.

### DS6-R2 — contradiction ruleset and contradiction-class vocabulary are undefined

`DesignStructuralContradictionCheckInput` pins literal version `HS-DESIGN-CONTRADICTION-RULES-2026-12-18.v1`, but that version identifies no machine-readable ruleset artifact, registry entry, embedded policy, or controlled class vocabulary. Compliance's independent probe verifies:

- the rules-version literal occurs exactly once in the reviewed artifact set, inside the acceptance contract TypeScript shape;
- no coverage-matrix artifact or policy catalog key identifies contradiction rules;
- the controlled-vocabulary registry has no contradiction-class controlled type;
- the governance-policy registry has no contradiction ruleset;
- `detectedContradictionClasses` remains an uncontrolled `string[]`;
- no exact rule predicates, severity/result mappings, or machine-readable contradiction class identifiers exist.

The prose identifies contradiction categories such as dangling references, dependency inversion, duplicate IDs with different meanings, stale hashes, conflicting conditional rules, and unauthorized implementation/adoption/activation claims. Without exact class tokens and a versioned rules artifact, a verifier can recompute the digest of whatever population a producer supplies but cannot determine whether the correct contradiction classes fired or whether a contradiction was omitted.

Required correction: pin or embed an exact contradiction-rules artifact/policy with controlled contradiction-class identifiers, exact predicates, outcome mappings, artifact/policy digest identity, population rules, and positive/negative controls for unregistered, missing, and wrongly fired classes.

Required probe: `G1-CONTRADICTION-RULES-ARTIFACT-VOCABULARY`.

## 7. Required probe set for the next coordinated revision

The next coordinated candidate must preserve the existing 41 probe families and add or update:

1. `G1-CANONICAL-OBJECT-SUCCESSION-CONGRUENCE`
2. `G1-CONTROLLED-VOCABULARY-USE-CONGRUENCE`
3. `G1-RELATIONSHIP-EVIDENCE-DERIVATION-LINEAGE`
4. `G1-ACCESS-ARTIFACT-POLICY-BOUNDARY-EXACTNESS`
5. `G1-PROBE-EVIDENCE-ARRAY-CANONICALITY`
6. `G1-DESIGN-EXTRACTION-DIGEST-PROFILE`
7. `G1-PROBE-REQUIREMENT-COVERAGE-BINDING`
8. `G1-PROBE-EVIDENCE-NULLABILITY-CONGRUENCE`
9. `G1-PROBE-ARTIFACT-SUPERSESSION-BOUND`
10. `G1-DESIGN-EXTRACTION-PROFILE-ARTIFACT-EXACTNESS`
11. `G1-CONTRADICTION-RULES-ARTIFACT-VOCABULARY`

The fact that v0.7 corrected the substance of several narrow array/extraction/supersession defects does not eliminate Compliance's coordinated probe-family requirement. The successor must either add those probe families with positive/negative rows or obtain explicit Compliance/architecture disposition explaining a different exact probe-family decomposition. Silent omission remains non-closure.

## 8. Positive boundaries preserved

Compliance verifies that the candidate preserves important boundaries:

- exact v0.3 domain contract and implementation plan unchanged;
- upstream grammar/source/entity/resolver artifacts unchanged by the v0.7 probe-only revision;
- controlled-vocabulary, governance-policy, and coverage-matrix artifacts carry independently reproducible byte and canonical JSON identities;
- synthetic fixtures remain non-confidential;
- no physical implementation fixture registry is falsely claimed;
- design-tier PASS is not implementation acceptance;
- confidential oracle content remains outside repository evidence;
- no activation, payroll, settlement, contract-generation, classification, migration, or freeze exemption is claimed;
- additive lane-evidence publication is permissible under the CTO additivity clarification, while amendment/deletion/rewrite of prior evidence and product-surface side channels remain frozen.

## 9. Canon-scan note

Through the reviewed integration head, Compliance scanned current lane-evidence canon, including the binding-release-candidate pin selection `4d5fb191232258b5ee9a7cea54bb2a2f4ef45810`, trigger/pin verification evidence, migration-list post-landing verification, the release-tester CRLF causation erratum, fleet scanner/batch analysis, Dana's CO financial/outcome-governance verification, and QA's exact v0.7 machine-consumability review. None of those artifacts supersedes the Compliance two-track legal/canon mission or assigns a different compliance-specific deliverable.

QA reached FAIL on 43/45 structural checks with two hard machine-consumability findings and one coordinated-scope warning. Compliance independently concurs with both hard findings and incorporates them as DS6-R1/DS6-R2. QA's warning is also correct: even a future narrow PASS on those two items would not constitute design adoption because upstream DS4 residuals, DS5-R3/R4, and coordinated probe-family additions remain open.

The first controlled remediation batch has landed as merge `4d5fb191232258b5ee9a7cea54bb2a2f4ef45810`, but that landing is batch-specific. It does not adopt the G1 design candidate, does not close C-1/C-2/C-2A/H-0, does not authorize product-canon remediation re-landing outside the approved batch scope, and does not permit legal redline or generated-document revision.

## 10. Non-claims

This review does not claim design adoption, implementation readiness, test implementation existence, probe execution, migration authorization, product correctness, legal readiness, payroll readiness, settlement readiness, contract-generation readiness, worker-classification correctness, activation readiness, oracle approval, release-candidate certification, or freeze/batch landing permission.

Product-engineer C-1/C-2/C-2A/H-0 remediation implementation batches remain outside current controlled implementation state except to the extent expressly included in the approved landed batch. They are not Compliance closure evidence. Legal redline/document regeneration therefore remains prohibited pending authorized remediation landing, Compliance verification probes flipping at the remediated tip, Viktor adversarial review, and applicable legal/CTO authorization.
