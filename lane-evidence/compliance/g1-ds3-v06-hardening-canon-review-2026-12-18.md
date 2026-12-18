# Compliance canon review — G1 acceptance-probe v0.6 hardening candidate

Date: 2026-12-18 UTC  
Lane: compliance — legal/canon steward, evidence-only  
Reviewed integration canon through: `5400ea4f370a11e6d5f35e3ce4de51582bbde4d0`  
Off-integration candidate branch tip: `ac0bea6cb38f024c696e3b8fcb89e691a817e84d`  
Exact design commit reviewed: `aba7d64af3818a9518c14f394ec67246756f113e`  
Lane-evidence inputs reviewed: `lane-evidence/software-factory/g1-acceptance-probe-v06-probetier-fixture-digest-2026-12-18.md` and QA `lane-evidence/qa-engineer/g1-apc-v06-machine-consumability-review-2026-12-18.md`  
Verdict: **machine-consumability hardening-responsiveness PASS for the v0.4 array/pin/probe-tier defects, but Compliance design adoption HOLD pending the unchanged DS4 design-suite residuals and DS5-R1 through DS5-R5**

## 1. Scope and posture

This is an evidence-only Compliance review of software-factory's acceptance-probe contract v0.6 and probe coverage matrix v4. Software-factory requested exact-hash review of design commit `aba7d64af3818a9518c14f394ec67246756f113e`, superseding both the reviewed v0.4 pair and the intervening v0.5 pair for machine-consumability review. Compliance accepts that review-scoping supersession.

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
| Acceptance-probe contract v0.6 | `docs/HYBRID_OPERATING_MODEL_ACCEPTANCE_PROBE_CONTRACT.md` | 1,053 | `e91ce5b96c8829fd1dff64974416012621860730850c205b89971f5ee58a7d19` | 84,062 |
| Probe coverage matrix v4 | `docs/HYBRID_OPERATING_MODEL_PROBE_COVERAGE_MATRIX.json` | 7,290 | `6a0e27639deb62400f0c3c0cc8cce148147e79b00da30e1930ccf6b44d69f268` | 260,610 |
| Domain contract context v0.3 | `docs/HYBRID_OPERATING_MODEL_DOMAIN_CONTRACT.md` | 734 | `373a93f60fd6a7afcc4cc0004d3082848887ede00ccb848f07d37b2bc51707e2` | 45,726 |
| Implementation-plan context v0.3 | `docs/HYBRID_OPERATING_MODEL_IMPLEMENTATION_PLAN.md` | 301 | `52146f12f5c986bf8d15722b3834a701297d0bde366e62c7d556f5749192b3ec` | 25,209 |

Canonical JSON identities independently reproduced under the candidate's restricted integer-only JSON canonicalization posture:

| JSON artifact | Canonical JSON SHA-256 | Canonical bytes |
|---|---|---:|
| controlled vocabulary registry | `085cd476beb99739437448cf296a43dabf00e38e6338a2c8df44f177a8a98931` | 109,645 |
| governance policy registry | `ad6de23c012f94171723125927ee2672aae94f6701ba45dbe27a7b913e7afb11` | 49,647 |
| probe coverage matrix v4 | `4e8d9aad3d4cb361ad9d8562b8253174cc46a47bb19a9ea52676d2e513690d68` | 198,420 |

No product code, schema, migration, database DDL, test implementation, probe harness implementation, script, resolver implementation, adapter implementation, generated legal document, authoritative legal source, database state, fixture oracle, or production write-back path was changed or authorized by Compliance.

## 2. Mechanical verification

Compliance's independent mechanical probe result: **264/264 checks passed**.

Precision note: this probe is adversarial as well as confirmatory. A passing check may verify either a positive hardening fact or the exact mechanical evidence for a residual. The 264/264 result therefore means the probe executed consistently against the exact candidate bytes; it does not mean design adoption.

Verified positive facts include:

1. exact canonical LF SHA-256, byte length, line count, and LF-only shape for all ten design/context artifacts;
2. canonical JSON digests and byte lengths for the controlled-vocabulary registry, governance-policy registry, and probe coverage matrix;
3. dependency pinning is correct: grammar/vocabulary/governance → source → entity → resolver → acceptance probe/coverage matrix, with the exact v0.3 domain/plan context artifacts unchanged;
4. the v0.6 design commit changes exactly `docs/HYBRID_OPERATING_MODEL_ACCEPTANCE_PROBE_CONTRACT.md` and `docs/HYBRID_OPERATING_MODEL_PROBE_COVERAGE_MATRIX.json`, with no `app/`, `lib/`, `db/`, `tests/`, `scripts/`, or `docs/evidence/` path;
5. the candidate-controlled design artifacts remain absent from the reviewed integration head;
6. the matrix parses as JSON, carries version `HS-PROBE-COVERAGE-2026-12-18.v4`, schema `HS-PROBE-COVERAGE-SCHEMA-2`, status `candidate_design_off_integration`, 41 probe IDs, 86 rows, 41 positive rows, and 45 negative rows;
7. matrix probe IDs exactly match the 41 acceptance-contract probe headings; every probe has positive and negative coverage; row IDs, probe/case pairs, fixture cases, and fixture-case digests are unique;
8. all 86 `fixtureCaseSpecDigest` values independently recompute from the declared row-minus-digest object under the candidate canonical JSON rule;
9. every row uses probe version `HS-PROBE-CONTRACT-2026-12-18.v0.6` and fixture-case version `HS-FIXTURE-CASE-2026-12-18.v4`;
10. artifact and policy catalog references resolve; rows with implementation/integration/replay tiers require `environmentRef`;
11. validation-contract numbering remains monotonic 1 through 15;
12. no confidential oracle amounts, host-local path tokens, deferred-work markers, or production-shaped confidential fixture content were detected in the reviewed design artifacts.

## 3. v0.4 machine-consumability defects independently dispositioned

Compliance independently concurs with QA that v0.6 closes the four exact v0.4 machine-canonicality findings:

1. **APC-V04-1 closed — matrix byte-count pin is internally exact.** The acceptance contract now states 260,610 canonical LF bytes, and the exact matrix blob is 260,610 canonical LF bytes. The stale 260,896 byte-count token is absent.
2. **APC-V04-2 closed — stale self-reference removed.** Section 1 says “This v0.6 acceptance-probe contract composes”; no stale v0.3/v0.4/v0.5 self-reference remains in that pinned-objects prose.
3. **APC-V04-3 closed for matrix arrays.** `HS-PROBE-COVERAGE-SCHEMA-2` normatively declares duplicate-free logical-set semantics and canonical UTF-8 byte-wise lexicographic ordering for top-level rows, schema controlled-value arrays, and row-array fields. Compliance independently measured all 86/86 rows sorted for `tiers`, `requiredArtifactRefKeys`, `requiredPolicyKeys`, and `mandatoryEvidenceFields`; zero row-array duplicates; duplicate-free canonical sorted controlled-value arrays; top-level rows ordered by `(probeId, caseId)`; and every `rowId` exactly `probeId + '/' + caseId`.
4. **APC-V04-4 closed for fixture-input digest selection.** The controlling selector is explicitly the evidence envelope's `probeTier`, never the static union of matrix-row tiers. The 18 mixed-tier rows may reuse a logical case across tiers, but one evidence run is never multi-tier, logical-specification equality does not satisfy non-design-tier evidence, and cross-tier evidence reuse is invalid/fail-closed.

These are substantial corrections. They close the matrix-side machine-consumability defects that made v0.4 internally non-consumable. They do not close the broader design-adoption questions below.

## 4. Continuing design-suite residuals carried forward unchanged

The v0.6 commit intentionally changes only the acceptance-probe contract and coverage matrix. The upstream grammar, vocabulary, governance, source-envelope, entity, and resolver artifacts are byte-identical to the v0.4-reviewed DS3 artifacts. Compliance therefore carries forward the design adoption HOLD residuals from its exact v0.4 review, whose canonical git-blob SHA-256 is `d3ac20846db079abab49d2a0ae4a20645b6b517f1c59acbc552b6196d559287c`.

The independent v0.6 probe re-verified the continuing mechanical evidence:

1. **DS4-R1 remains open — canonical object succession and controlled-vocabulary congruence are incomplete.** Grammar-required controlled types `ControlledCanonicalSubjectKind`, `ControlledActorKind`, and `ControlledSourceEntityKind` remain absent from the registry; legacy v0.3 unions diverge from controlled registry values; source-envelope payloads still use legacy type names; the provenance token mismatch remains; successor canonical reference interfaces remain absent.
2. **DS4-R2 remains open — controlled scope/policy/matrix version identity is not fully congruent.** `populationVersion` remains physically a bare string even with exact-match prose, and adaptation/access/artifact matrices are not all exact machine-verifiable artifact references at the granularity required for independent implementation.
3. **DS4-R3 remains open — relationship-evidence derivation lineage is incomplete.** No successor canonical party-relationship evidence contract exists; source corrections lack exact correction-chain identity; derived inputs require `inputRevision`/`correctionChainId` while the asserted evidence payload does not define their canonical mapping; `DerivedRelationshipFact` still lacks exact governance-policy-use identity for derivation.
4. **DS4-R4 remains open — access/artifact policy evaluation is not deterministic at subject, dimension-family, and fact-use boundaries.** Four of five dimension-overlay families remain uncontrolled and unmapped; artifact-matrix `factUse` remains mostly unregistered (16/17 keys); subject-gate policy input remains undefined; policy-local controlled-value packaging boundaries remain unstated.

Those residuals alone prevent Compliance design adoption even if the probe contract becomes perfectly machine-consumable.

## 5. DS5 residuals in the v0.6 probe/evidence machinery

### DS5-R1 — digest-participating evidence arrays still lack ordering and uniqueness semantics

Compliance independently confirms QA finding APC-V06-1.

`HS-CANON-JSON-1` states that arrays are ordered and that their order must either be semantically fixed by the schema or canonicalized by an explicitly named sort rule. The v0.6 matrix now satisfies that requirement for matrix arrays, but `HS-PROBE-EVIDENCE-2` and nested artifact/extraction schemas still contain digest-participating arrays without equivalent semantics:

- `ExactProbeArtifactRef.sourceRefs`;
- `HybridProbeRunEvidence.pinnedDesignRefs`;
- `HybridProbeRunEvidence.fixtures`;
- `HybridProbeRunEvidence.failureReasonCodes`;
- `DesignStructuralExtraction.crossReferenceDigests`.

`probeRunEvidenceDigest` is defined over the canonical evidence object excluding itself. Because canonical JSON preserves array order, permutation of any of those arrays changes the digest unless the schema fixes or canonicalizes ordering. The v0.6 array-canonicality paragraph is expressly matrix-scoped and does not name these evidence/extraction arrays. No duplicate-free set, semantic tuple, multiset, or sort-key rule is declared for them.

Consequence: two evidence producers can emit semantically equivalent evidence with different digests, or semantically different evidence whose difference is only accidental producer ordering, without a machine-verifiable rule distinguishing valid equivalence from invalid mutation.

Required correction: declare exact ordering, uniqueness, multiplicity, and canonical sort semantics for every digest-participating array in the evidence envelope and nested artifact/extraction schemas; add positive/negative vectors for permutation and duplicate handling.

Required probe: `G1-PROBE-EVIDENCE-ARRAY-CANONICALITY`.

### DS5-R2 — `HS-DESIGN-EXTRACT-1` digest inputs are not reproducibly schema-exact

Compliance independently confirms QA finding APC-V06-2.

The extraction contract says a normative extraction input object contains extraction grammar, exact artifact identity, requirement identity/class, anchor/ordinal/table key, inclusive byte start, exclusive byte end, extracted-slice hash, canonically ordered cross-reference IDs/digests, and contradiction-check input digest. It then defines `extractedObjectDigest` over that object “excluding the digest field itself.”

This is not implementation-grade digest grammar:

1. exact member names, member types, requiredness, nested object shape, and artifact-identity embedding are not defined;
2. inclusive/exclusive byte offsets are described in prose but given no exact schema member names or integer representation;
3. resolved cross-reference item shape is undefined;
4. “canonically ordered” does not name a sort key/rule;
5. duplicate cross-reference semantics are undeclared;
6. the input member list does not identify the digest field supposedly excluded;
7. `contradictionCheckDigest` appears only as an output field; its input construction is not defined;
8. no exact `extractionProfile`/profile-version schema is pinned to supply those missing rules.

Consequence: independent extractors cannot be compelled to construct byte-identical digest inputs. This is the same canonicality defect class previously corrected for matrix row digests, now present in extraction/policy digests.

Required correction: specify the extraction input object with exact member names/types/requiredness, byte-offset fields, extracted-slice digest field, cross-reference item shape/order/uniqueness, contradiction-input construction, digest-self-exclusion field, extraction profile version, and negative vectors for wrong boundaries, ordering, duplicates, member names, and contradiction inputs.

Required probe: `G1-DESIGN-EXTRACTION-DIGEST-PROFILE`.

### DS5-R3 — requirement coverage binding and tier-necessity rationale remain absent

The matrix still has no `requirementId` or `requirementIds` row binding. `HS-DESIGN-EXTRACT-1` requires stable normative requirement identifiers, but the matrix cannot prove which normative requirements each probe row covers. Positive/negative pair-count completeness is therefore not requirement-coverage completeness.

Thirty of forty-one probes still lack a `design_structural` row. Some may legitimately be implementation-only, but the matrix does not state the tier-necessity rationale or bind that decision to requirement ownership. Design adoption therefore lacks a complete design-tier coverage map.

Required correction: bind every row to stable requirement IDs, explicit requirement classes, design/implementation tier necessity decisions, and authority for any design-tier omission.

Required probe: `G1-PROBE-REQUIREMENT-COVERAGE-BINDING`.

### DS5-R4 — evidence nullability and conditional audit/environment semantics remain incongruent

Every row, including all eight pure design-only rows, still lists `environmentRef` as mandatory even though the acceptance contract says it is optional for design-structural evidence when extractor/artifact identity fully determines the check. Rows carry no field-nullability or conditional-requiredness metadata. Every row also uses an audit class stronger than `not_required`, without operation-class metadata that would make the conditional rule machine-enforceable. `auditEventRef` is mandatory in every row's evidence-field list even though the audit requirement classes are conditional labels.

Required correction: encode per-row field nullability/conditional-requiredness semantics, operation classes, environment applicability, audit applicability, and machine-verifiable consistency with the evidence envelope.

Required probe: `G1-PROBE-EVIDENCE-NULLABILITY-CONGRUENCE`.

### DS5-R5 — artifact supersession recursion remains type-unbounded

`ExactProbeArtifactRef.supersedesArtifactRef` recursively embeds `ExactProbeArtifactRef | null`. The prose correctly says supersession references are immediate exact references only and verification must not rely on unbounded recursive embedding, but the type itself does not enforce that bounded shape. A schema-valid producer could still embed nested chains and change canonical digest inputs.

Required correction: replace the recursive type with a bounded immediate-reference shape or explicit externally indexed supersession reference.

Required probe: `G1-PROBE-ARTIFACT-SUPERSESSION-BOUND`.

## 6. Required probe set for the next revision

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

The existing probe contract should not treat these as satisfied by lexical presence. They require positive and negative structural/executable controls under `HS-DESIGN-EXTRACT-1` and `HS-PROBE-EVIDENCE-2` once corrected exact artifacts exist.

## 7. Positive boundaries preserved

Compliance verifies that the candidate preserves important boundaries:

- exact v0.3 domain contract and implementation plan unchanged;
- upstream grammar/source/entity/resolver artifacts unchanged by the v0.6 probe-only revision;
- controlled-vocabulary, governance-policy, and coverage-matrix artifacts carry independently reproducible byte and canonical JSON identities;
- synthetic fixtures remain non-confidential;
- no physical implementation fixture registry is falsely claimed;
- design-tier PASS is not implementation acceptance;
- confidential oracle content remains outside repository evidence;
- no activation, payroll, settlement, contract-generation, classification, migration, or freeze exemption is claimed;
- additive lane-evidence publication is permissible under CTO clarification `9f90becf`, while amendment/deletion/rewrite of prior evidence and product-surface side channels remain frozen.

## 8. Canon-scan note

Through the reviewed integration head, Compliance scanned the current lane-evidence canon, including software-factory's v0.6 notice, QA's exact v0.6 machine-consumability review at canonical git-blob SHA-256 `84fbaa018e1e30119c1f90198758049f32a95fde2a0f5a66442aabf56fdb3564`, replacement staging v2 composed-tree review/final-review evidence, evidence-cure/CRLF decision-request churn through Release Tester's additive cure pack, technical-writer's E-SIGN consent-withdrawal traceability truth repair, freeze-violation enforcement/restoration evidence, product-engineer's mission-scope acknowledgment, and related fleet/batch verification evidence. None of those artifacts supersedes the Compliance two-track legal/canon mission or assigns a different compliance-specific deliverable.

QA's v0.6 review reached PASS-WITH-WARNINGS on 37/37 mechanical checks while preserving two semantic exactness blockers. Compliance independently concurs with those blockers and incorporates them as DS5-R1/DS5-R2. QA recommended an exact corrective v0.7 before machine-consumability forward motion; Compliance likewise requires exact v0.7-or-successor review before any design adoption decision.

The product-engineer remediation evidence remains consequential to Track 1 but outside this G1 design-canon review. The CTO adjudicated the direct integration product landings as freeze violations and preserved them only in git history. At the reviewed head, the extended diff versus pre-violation `29767330fe834956428afd5abb8e68cc691c22fc` across `app/ lib/ db/ tests/ scripts/ docs/evidence/ legal-package package.json package-lock.json .github` remains empty. Compliance therefore treats the violation content as preserved-in-history only, not current controlled implementation state.

The assembly batch remains outside this design review. The G1 design candidate remains post-batch/off-integration pipeline work. No controlled product surface or legal-package surface was modified by this review.

## 9. Non-claims

This review does not claim design adoption, implementation readiness, test implementation existence, probe execution, migration authorization, product correctness, legal readiness, payroll readiness, settlement readiness, contract-generation readiness, worker-classification correctness, activation readiness, oracle approval, or freeze/batch landing permission.

Product-engineer C-1/C-2/C-2A/H-0 remediation implementation batches are documented in lane evidence and preserved in git history, but the CTO adjudicated their direct integration landing as a freeze violation and the affected product/legal-package surfaces were enforcement-restored. They are not present as current controlled implementation state, are not Compliance closure evidence, and may only be considered through proper post-certification/relanding channels. Legal redline/document regeneration therefore remains prohibited pending Compliance verification and applicable legal/CTO authorization.
