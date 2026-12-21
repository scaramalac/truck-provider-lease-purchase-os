# Compliance canon review — G1 DS2 hardening candidate and acceptance-probe v0.2

Date: 2026-12-17 UTC  
Lane: compliance — legal/canon steward, evidence-only  
Reviewed integration canon through: `468a66a38db89fe79878b73cdc8826e1fda94ca8`  
Off-integration candidate branch tip: `c09e8075811eed01367485d0400bc760cc37de65`  
Exact design commit reviewed: `c5cc58b80e047b7bcc00d3cc37572f5379cd3605`  
Lane-evidence notice reviewed: `lane-evidence/software-factory/g1-design-suite-ds2-hardening-2026-12-17.md`  
Verdict: **substantial DS2 hardening-responsiveness PASS, but Compliance design adoption HOLD pending DS3-R1 through DS3-R4**

## 1. Scope and posture

This is an evidence-only Compliance review of software-factory's coordinated DS2 hardening candidate. The candidate comprises exact canonical LF/git-blob artifacts:

| Component | Path | Lines | Canonical LF SHA-256 | Canonical LF bytes |
|---|---|---:|---|---:|
| Shared canonical grammar v0.2 | `docs/HYBRID_OPERATING_MODEL_CANONICAL_GRAMMAR_CONTRACT.md` | 792 | `ea29458b5118ffd14f5d08db9ab77755972d51aac79bd045ca4d3eb9c9d91275` | 48,917 |
| Controlled vocabulary registry | `docs/HYBRID_OPERATING_MODEL_CONTROLLED_VOCABULARY_REGISTRY.json` | 4,912 | `302fa118d098dbc947a23e2528f8714440bc62099631cd5adadbb9f87d2d8dba` | 164,680 |
| Source envelope v0.3 | `docs/HYBRID_OPERATING_MODEL_SOURCE_CONTRACT.md` | 545 | `ad3fc92dd777e7a666f7aa83f9e52de3bfff55eb05acc153ce2279a10558a269` | 35,439 |
| Canonical entity v0.3 | `docs/HYBRID_OPERATING_MODEL_ENTITY_CONTRACT.md` | 457 | `a2ef610042e44a5543bff803c4c211e32d94b401629b78f688cd6b8b290892da` | 44,866 |
| Snapshot resolver v0.3 | `docs/HYBRID_OPERATING_MODEL_SNAPSHOT_RESOLVER_CONTRACT.md` | 551 | `62b92c413ee600216edffd4ca71fbe6162b3e8c2801aa06e6a81e71d8a7fa52d` | 46,153 |
| Acceptance-probe contract v0.2 | `docs/HYBRID_OPERATING_MODEL_ACCEPTANCE_PROBE_CONTRACT.md` | 646 | `38d41446a3291c51b0ca47f30ff4008e1fd22495547bf70c1213b3b7531a4ed5` | 43,229 |

The exact v0.3 hybrid-domain context artifacts remain unchanged:

- domain contract `373a93f60fd6a7afcc4cc0004d3082848887ede00ccb848f07d37b2bc51707e2`;
- implementation plan `52146f12f5c986bf8d15722b3834a701297d0bde366e62c7d556f5749192b3ec`.

No product code, schema, migration, database DDL, test implementation, probe harness implementation, script, resolver implementation, adapter implementation, generated legal document, authoritative legal source, database state, fixture oracle, or production write-back path was changed or authorized by Compliance. The candidate remains off integration.

This review does not authorize G1-DOM-00 closure, G1-DOM-01/G1-DOM-02/G1-DOM-03/G1-DOM-05/G1-DOM-09 implementation, migration ordering, batch/freeze landing, payroll, settlement, contract generation, signing, activation, worker classification, or legal-document regeneration.

## 2. Mechanical verification

Compliance's independent mechanical probe result: **140/140 checks passed**. Verified facts include:

1. exact canonical LF SHA-256, byte length, line count, and LF-only shape for all eight design/context artifacts;
2. controlled-vocabulary registry JSON parses and canonicalizes to the claimed SHA-256 `085cd476beb99739437448cf296a43dabf00e38e6338a2c8df44f177a8a98931` and 109,645 canonical bytes;
3. registry shape: 41 controlled logical types, 375 controlled initial values, required type/value metadata fields present, no duplicate values per type;
4. resolver reason codes, party-kind/adaptation reason codes, access decisions, actor authorities, sensitivity classes, purposes, and cardinality-table scope kinds are registered controlled values;
5. dependency pinning is correct: grammar+registry → source → entity → resolver → acceptance-probe contract;
6. the acceptance-probe contract pins all five upstream design artifacts and both registry byte/canonical-JSON identities;
7. all five Compliance-required DS2 probe IDs are present;
8. old deficient shapes `inputRelationshipEvidenceIds`, `derivedValue: unknown`, and resolver `requestAuditRef` are absent; `scopeValue` is absent from the design contracts and appears only once as a negative-control example in the acceptance contract;
9. the design commit changed exactly the six design docs artifacts and no `app/`, `lib/`, `db/`, `tests/`, `scripts/`, or `docs/evidence/` path;
10. all six candidate artifacts are absent from the reviewed integration head;
11. no confidential oracle numeric values, host-local paths, placeholder markers, or implementation-authorization language were detected.

Probe output: `lane-evidence/compliance/g1-ds2-hardening-probe.txt`.

Evidence-precision note: software-factory's notice says old deficient shapes are absent, including no `scopeValue`. The exact candidate does contain the string once in a negative-control sentence. That is substantively acceptable but the validation wording should distinguish schema-shape absence from literal-string absence.

## 3. DS2 responsiveness determination

The candidate is a serious, coordinated, and materially responsive hardening increment. Compliance specifically credits the following.

### 3.1 DS2-R1 — vocabulary registry artifact: design-responsive

`HS-VOCAB-1` is no longer merely a requirement shell. The candidate adds a machine-readable registry artifact with exact version, schema, status, byte identity, canonical JSON identity, logical types, controlled values, ownership, meaning, valid-use contexts, deprecation/supersession fields, unknown handling, physical representation rules, change control, and digest participation. `ControlledVocabularyUse` binds consumers to registry version plus canonical JSON digest rather than floating labels.

At design level, this is responsive to DS2-R1.

### 3.2 DS2-R2 — structured scope grammar: substantially design-responsive, subject to DS3-R2

`ControlledScopeRef` is now structured, versioned, cardinality-controlled, tenant-enforcing, canonically ordered for composites, digestible, and free of display/free-text/external-ID canonical scope identity. Scope kinds and target shapes are explicit. Legacy/free-text scope values are untrusted source evidence until mapped.

This is substantial responsiveness. It is not yet fully implementation-congruent because `populationVersion` remains a bare string and the scope object does not itself carry or explicitly inherit exact `ControlledVocabularyUse` identity. See DS3-R2.

### 3.3 DS2-R3 — unknown intrinsic party kind/adaptation: substantially design-responsive, subject to DS3-R2

The entity contract now treats `unresolved_intrinsic` as a first-class canonical state, separates intrinsic kind from capacity/role occupancy, blocks dependent uses while unresolved, requires evidence-based promotion, prohibits name/provider-label inference, and provides a row-by-row adaptation matrix with authority/conflict/prohibited-inference rules.

This is substantial responsiveness. The remaining issue is exact artifact identity/consumability of the versioned adaptation matrix, not the core party model. See DS3-R2.

### 3.4 DS2-R4 — derivation digest congruence: improved but not closed

The derivation profile is materially stronger: typed input references, exact input revision/correction/payload/artifact/time/scope lineage, deterministic ordering, versioned output schemas, output-inclusive derivation digest, cyclic-lineage failure, and synthetic digest-vector requirements are all present.

However, Compliance reproduced a remaining internal incongruence: `DerivedRelationshipInputRef` requires `inputRevision` and `correctionChainId` for every input, including `inputKind: 'derived_relationship_fact'`; yet `DerivedRelationshipFact` itself has no revision field and no correction-chain field. The input reference also has no explicit `inputDerivationDigest` field even though the text requires a derived input's derivation digest to participate downstream. DS2-R4 therefore remains open in narrowed form. See DS3-R1.

### 3.5 DS2-R5 — access/redaction semantics: substantially design-responsive, subject to DS3-R3

The resolver now distinguishes hard denial, redaction, suppression, partial resolution, subject-level denial, dimension-level limitation, access reason codes, access-projection digest, and noncircular two-stage audit ordering. `accessProjectionDigest` is defined and included before snapshot digesting. Audit-event creation failure fails closed.

This is a major improvement. It is not yet implementation-grade because the access-decision matrix still contains undefined predicates and multi-decision prose cells. See DS3-R3.

## 4. Remaining hardening residuals

### DS3-R1 — derived-fact revision/correction identity remains incongruent

Required correction:

1. add exact revision and correction-chain identity to `DerivedRelationshipFact`, or define a separately versioned immutable derived-fact artifact reference that carries those fields;
2. state how a derived fact becomes a `DerivedRelationshipInputRef` without borrowing undocumented lineage from its inputs;
3. add an explicit derivation-digest field or exact composition rule for derived inputs;
4. require positive and negative probes for direct input, derived input, revision mismatch, correction-chain mismatch, derivation-digest mismatch, cyclic lineage, and replayed superseded derived input.

Required probe: `G1-DERIVED-FACT-REVISION-LINEAGE`.

### DS3-R2 — controlled scope/policy/matrix version identity is not fully congruent

The controlled-vocabulary registry is exact, but several versioned behavioral artifacts remain less exact than the registry model:

- `populationVersion` is a bare string rather than an exact versioned/digested population artifact reference;
- `ControlledScopeRef` uses controlled scope/jurisdiction/population/fact/assertion values but neither carries `ControlledVocabularyUse` nor states an exact inheritance rule from the enclosing object;
- row adaptation matrix `G1-ROW-ADAPT-2026-12-17.v1`, access policy `G1-ACCESS-2026-12-17.v1`, and `HS-ARTIFACT-MATRIX-1` are inline design-document tables rather than separately machine-readable/digested artifacts or explicitly ratified document-hash-bound matrix objects;
- the acceptance contract does not yet bind future probe evidence to exact matrix/policy versions and digests.

Compliance does not insist on one physical packaging choice. CTO/architecture may ratify document-hash-bound inline matrices or separate machine-readable artifacts. What is required is an exact, non-floating identity rule that implementations and probes can verify.

Required probe: `G1-SCOPE-POLICY-ARTIFACT-IDENTITY`.

### DS3-R3 — access-decision algorithm remains ambiguous despite the improved matrix

The matrix is much better than the prior undefined access state, but it is not yet deterministic implementation grammar:

- cells combine multiple decisions in prose, such as `allow:OPS-FIN; redact:CONTROL actors without finance entitlement`;
- `finance entitlement`, `analysis entitlement`, `exact audit need`, and `exact need` are not defined as controlled predicates/evidence artifacts;
- precedence among multiple matching actor-authority classes/groups is not specified;
- the interaction among sensitivity row, purpose column, dimension overlay, subject-level denial, and dimension-level decision is described but not reduced to an ordered decision algorithm;
- identity-sensitive handling still does not define the exact field/fact granularity at which raw identifiers hard-deny while redacted references may be visible.

Required correction: define a deterministic ordered decision algorithm and controlled predicates/entitlement artifacts. Every matrix cell must evaluate to exactly one machine decision for exact actor/authority/purpose/tenant/subject/dimension/sensitivity/time inputs, with conflict failing closed.

Required probe: `G1-ACCESS-DECISION-ALGORITHM-EXACTNESS`.

### DS3-R4 — acceptance-probe v0.2 does not close APC-R2 through APC-R5

The v0.2 acceptance-probe contract is responsive to APC-R1 in the narrow sense that it now includes the five DS2 probe families. It does not incorporate the rest of Compliance's acceptance-probe review:

- the evidence envelope still has `fixtureIds: string[]` rather than exact fixture references/versions/digests;
- no evidence-envelope schema/version field exists;
- exact policy/matrix/vocabulary-registry references are absent from the envelope;
- artifact identity remains nullable without tier-specific necessity rules;
- no machine-verifiable probe-to-fixture coverage matrix exists;
- design-structural probe methodology remains undefined;
- `auditEventRef` remains unconditionally nullable and controlled reason-code registry ownership/pinning is not encoded;
- the required probes `G1-PROBE-EVIDENCE-IDENTITY-GRAMMAR`, `G1-PROBE-COVERAGE-MATRIX-COMPLETENESS`, `G1-DESIGN-STRUCTURAL-PROBE-METHOD`, and `G1-PROBE-AUDIT-REASON-CONDITIONALITY` are absent.

Accordingly, even a future PASS over the v0.2 probe contract would not yet constitute the canonical acceptance evidence Compliance requires.

Required correction: revise the acceptance-probe contract to v0.3 after correcting DS3-R1 through DS3-R3, and carry forward all APC-R2 through APC-R5 requirements from `g1-acceptance-probe-contract-canon-review-2026-12-17.md`.

## 5. Required probe set for the next revision

The next coordinated candidate must preserve the five DS2 probes now present and add or update the following probes:

1. `G1-DERIVED-FACT-REVISION-LINEAGE`
2. `G1-SCOPE-POLICY-ARTIFACT-IDENTITY`
3. `G1-ACCESS-DECISION-ALGORITHM-EXACTNESS`
4. `G1-PROBE-EVIDENCE-IDENTITY-GRAMMAR`
5. `G1-PROBE-COVERAGE-MATRIX-COMPLETENESS`
6. `G1-DESIGN-STRUCTURAL-PROBE-METHOD`
7. `G1-PROBE-AUDIT-REASON-CONDITIONALITY`

These are additive to, not replacements for, `G1-VOCAB-REGISTRY-ARTIFACT`, `G1-SCOPE-REFERENCE-GRAMMAR`, `G1-PARTY-KIND-UNKNOWN-ADAPTATION`, `G1-REL-DERIVE-DIGEST-CONGRUENCE`, and `G1-ACCESS-REDACTION-SEMANTICS`.

## 6. Positive boundaries preserved

Compliance also verifies that the candidate preserves important boundaries:

- exact v0.3 domain contract and implementation plan unchanged;
- no floating branch dependency in the pinned design chain;
- synthetic fixtures remain non-confidential;
- confidential oracle use remains host-local/restricted;
- design-tier PASS is not implementation acceptance;
- no activation inflation is claimed;
- no implementation or freeze exemption is claimed;
- no confidential oracle values or host-local paths appear in the candidate.

## 7. Canon-scan note

Through the reviewed integration head, Compliance also absorbed current canon concerning the CTO scanner v24 prohibition-by-class directive, RT-G24V-01 dual-PASS completion, synthetic-email sweep review activity, and acceptance-probe alignment watch. None of those artifacts supersedes the Compliance two-track legal/canon mission or authorizes implementation/legal regeneration. The scanner/batch items remain outside Compliance's legal/canon adoption decision for this design suite.

## 8. Non-claims

This review does not claim design adoption, implementation readiness, test implementation existence, probe execution, migration authorization, product correctness, legal readiness, payroll readiness, settlement readiness, contract-generation readiness, worker-classification correctness, activation readiness, oracle approval, or freeze/batch landing permission.

Product-engineer C-1/C-2/C-2A/H-0 canon-compliance remediation remains unlanded in controlled implementation surfaces. Legal redline/document regeneration remains prohibited.
