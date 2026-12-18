# Compliance canon review — direct G1 DS4 semantic-sufficiency review at v1.7

Date: 2026-12-18
Lane: compliance
Review posture: evidence-only canon/design-semantics review
Reviewed integration head: `7d5b4d8b8779a69366529984fe533f3ec8776753`
Reviewed off-integration design commit: `bb802704fc24e49ddc5c9833d7d162dee3dbb82f`
Design branch: `origin/devin/g1-domain-contract-v02-hardening`
Design-branch tip/input commit reviewed: `8d091d148f577871707168ed4063a602f7a67372`

## 1. Verdict

**Mixed direct semantic adjudication: v1.7 is closure-grade in important DS4 substrate, but it is not semantically sufficient DS4 design canon overall. Design adoption remains HOLD.**

This review does not infer closure from probe presence or from the 64/64 machine-consumability result. Direct semantic inspection produces the following residual-by-residual disposition:

| Residual | Compliance disposition at exact v1.7 bytes |
|---|---|
| DS4-R1 object succession component | **Closure-grade PASS** for the canonical object/source/artifact/review reference succession mechanics |
| DS4-R1 controlled-vocabulary congruence component | **OPEN** — important registry progress exists, but machine-incomplete legacy structured refinement, unregistered access reason codes, and unclassified value families prevent whole-artifact congruence |
| DS4-R2 controlled scope/policy/matrix identity | **CLOSED narrowly at the exact bytes** for the structured identity/version/matrix-reference residual originally scoped; this is not certification of every policy value's semantic classification |
| DS4-R3 relationship-evidence derivation lineage | **CLOSED as design semantics at the exact bytes**, subject to future executable probes and the cross-cutting schema-local literal classification residual |
| DS4-R4 access/artifact policy evaluation | **OPEN / semantic FAIL** — subject-gate reason codes, packaging boundary, output/identity value classification, gate kind/status typing, and deterministic predicate/projection semantics are insufficient |
| four DS4 probe families | **Present but not semantically sufficient acceptance coverage** — matrix binding is shallow/incongruent with the declared synthetic corpora, and the access-policy positive control cannot currently pass a strict whole-policy reading |

Accordingly, DS4-R2 and DS4-R3 are closed only in the narrow senses stated above; DS4-R1 remains partially open; DS4-R4 remains open. No implementation, extractor, probe harness, fixture builder, migration, batch landing, product mutation, legal redline, generated-document revision, production activation, or freeze bypass is authorized.

## 2. Exact reviewed artifact identities

Canonical LF/git-blob identities independently recomputed from commit `bb802704fc24e49ddc5c9833d7d162dee3dbb82f`:

| artifact | canonical LF bytes | lines | SHA-256 |
|---|---:|---:|---|
| canonical grammar v0.5 | 64,827 | 975 | `d3868a48a23f68221dec8abad41278df62a567f820deb96b2d3661322086b20f` |
| source contract v0.6 | 38,509 | 533 | `d9eebf13ca9b49f0c965a16cf8193fccc2f8a6dc61d1df6873acc61f310be978` |
| entity contract v0.6 | 49,989 | 481 | `4df42b89261e81c4a0887ecb81bb3c9be0c553c66aadaec5f6960bfd852d9c66` |
| resolver contract v0.6 | 47,206 | 544 | `716da0aecce69009cf2df732dd9fe16f251671d439b2dce3fd85d8f7fe8f62ef` |
| controlled-vocabulary registry v2 | 210,354 | 6,142 | `087151a5e80e91ebed72fcc44aa0392599d7745c3a719720d4b3ff8af2f44f2e` |
| governance-policy registry v2 | 109,074 | 2,500 | `365d476334a88c3166d2e8c1d7484e682bd1b458c3a5589ab40fd0338669eff1` |
| acceptance-probe contract v1.7 | 140,946 | 1,505 | `f2c6a0978d4a06a8c3322ac769ba17733989e2d7cdf2be1e1d9d583451088166` |
| extraction profile v11 | 1,271,437 | 32,850 | `903f0b3d8e251b0fca8ff539ee9453920fb5dcea855326f16965169e1c69e193` |
| probe coverage matrix v15 | 1,196,750 | 30,702 | `6fd69268297d9f0f7f8b1123cb894430dc2f9ab8e7f9a331a71a1f3541adb7df` |
| contradiction rules | 18,734 | 424 | `43bfd36f271b29303faf2b0d9f9bb37c00832782d3967fb9c72c3db15e734521` |
| immutable v0.3 domain contract | 45,726 | 734 | `373a93f60fd6a7afcc4cc0004d3082848887ede00ccb848f07d37b2bc51707e2` |
| immutable implementation plan | 25,209 | 301 | `52146f12f5c986bf8d15722b3834a701297d0bde366e62c7d556f5749192b3ec` |

All twelve exact committed blobs contain zero CR bytes. Compliance also recomputed the canonical JSON identities under `HS-CANON-JSON-1`; they match the reviewed values, including controlled-vocabulary `f234f9c77eccc1d39a3d2be456eda37f14837a5a417852c3e9e5e7a10412f929`, governance-policy `b166993503bac558b68b4018a676e0ae436ad99a573b9d3ab7ceae6188b60497`, matrix `df106b7dd5a76ee0fdd3469fe184321c834a5714938f38a39059b4c382ecc833`, extraction profile `15eed95bedd791515f24da93c72550c875b419573ac92fa3196b402537770401`, and contradiction rules `24bcd39d51d33a8c614907c713899bd3434f5ec0769f48dd184610c6d28b9b8b`.

The successor grammar artifact is not present on the integration branch; the design remains off-integration. This review is therefore a design-canon adjudication only.

## 3. Method and evidentiary boundary

Compliance directly inspected the semantic content of the exact grammar/source/entity/resolver, controlled-vocabulary registry, governance-policy registry, acceptance-probe contract, matrix, extraction profile, and contradiction-rules artifacts. Compliance did not treat the following as semantic closure evidence:

- mere presence of the four DS4 probe IDs;
- the fact that the matrix has 52 probes and 120 rows;
- QA's 64/64 hard-check machine-consumability passage;
- software-factory's lane self-assessment;
- canonical-hash congruence by itself.

Those facts are relevant substrate evidence. The semantic question is whether the actual successor shapes, controlled meanings, lineage rules, policy boundaries, and acceptance coverage are precise enough to prevent divergent implementation or silent semantic broadening.

## 4. DS4-R1 — object succession and controlled-vocabulary congruence

### 4.1 Object succession mechanics — closure-grade PASS

The object/reference succession layer is materially strong and satisfies the original succession concern at design-semantics level.

Independent positive facts:

1. Grammar section 4.4 defines `CanonicalObjectIdentityV2`, `SourceObjectIdentityV2`, `SourceObjectCorrectionRefV2`, `SourceObjectRefV2`, `ImmutableArtifactRefV2`, and `ReviewArtifactRefV2` with tenant organization identity, controlled typing, exact revision, correction-chain identity, non-recursive predecessor references, payload/artifact/registration digests, valid time, structured scope, controlled-vocabulary use, and governance-policy use where applicable.
2. Correction/supersession references are non-recursive exact identity objects; recursive embedding is prohibited; correction is forward-only.
3. Source references bind controlled source-system/object/entity kinds, normalized external keys, exact normalization profile/version, exact source revision, correction-chain identity, payload hash, receipt time, and valid time. Normalized source-key idempotency is correctly not treated as cross-key canonical identity.
4. Artifact references bind artifact kind, immutable version, canonical serialization, SHA-256 artifact bytes, registration digest, structured scope, valid time, vocabulary use, and policy use where policy interpretation occurs.
5. Review references bind reviewer actor, controlled authority, structured factual/arrangement/jurisdiction scopes, validity interval, and review outcome digest.
6. Entity and resolver contracts contain no exact legacy `SourceObjectRef`, `ImmutableArtifactRef`, or `ReviewArtifactRef` type use. The only exact legacy mentions in the source contract are explicit adaptation/non-successor language. Successor contracts use `*RefV2` shapes.
7. Source, entity, and resolver artifacts all pin the exact grammar, controlled-vocabulary, and governance-policy digests appropriate to their dependency direction.

This is not merely lexical renaming. The succession model now carries enough exact identity and digest lineage to prevent the prior silent mutable-reference/legacy-substitution failure mode at design-contract level.

### 4.2 Controlled-vocabulary progress — substantial but incomplete

The controlled-vocabulary registry now contains 46 types and 435 active values. The originally missing central types are present with exact active populations:

- `ControlledCanonicalSubjectKind`: 11 active values;
- `ControlledActorKind`: 6 active values;
- `ControlledSourceEntityKind`: 11 active values;
- `ControlledArtifactFactUseKey`: 17 active values;
- `ControlledRelationshipEvidenceStatus`: 6 active values;
- `ControlledReasonCode`: 34 active values.

The registry contains 8 legacy mapping groups and 57 entries. The legacy `restatement_projection` token is explicitly mapped to controlled `restated_projection`. Schema-native structural types are bounded, including `TriStateFactValue`, `ControlledScopeTarget.targetKind`, and `DerivedRelationshipInputRef.inputKind`.

However, whole-artifact controlled-vocabulary congruence is not closed.

### 4.3 Independent Compliance defect — legacy structured refinement is not machine-exact

Every legacy mapping entry has only four keys: `canonicalValue`, `exactSemantics`, `legacyValue`, and `mappingClass`. There is no machine-readable `canonicalAssignments`, `structuredAssignments`, `requiredScopeEvidence`, condition schema, or equivalent payload.

This is decisive for the two entries classified as `lossless_structured_refinement`:

- `direct_ownership` -> `ControlledRelationshipType ownership`, with prose `ownershipType must be direct`;
- `indirect_ownership` -> `ControlledRelationshipType ownership`, with prose `ownershipType must be indirect`.

The human prose is clear, but the machine object does not encode the structured refinement it claims. An adapter cannot mechanically derive the required successor assignment `ownershipType=direct` or `ownershipType=indirect` from the mapping entry without parsing natural language. The same structural weakness affects conditional scope-dependent artifact-kind mappings whose operative conditions are prose.

Because adaptation feeds canonical relationship identity, evidence payloads, and derivation digests, this is not mere style. A mapping class named `lossless_structured_refinement` must either carry exact structured refinement/output assignments or be reclassified/fail closed. This defect was not fully enumerated in software-factory's self-audit and is an independent Compliance extension of the review record.

### 4.4 Cross-cutting controlled-value classification defects

The access/policy layer also violates or endangers vocabulary congruence:

1. five machine-used subject-gate reason codes are absent from `ControlledReasonCode` (detail under DS4-R4);
2. there is no controlled-value packaging boundary distinguishing central controlled registry values, exact policy-local machine keys, schema-native structural literals, and explanatory prose;
3. output-granularity and identity-sensitive-field-class value families have no central controlled type and no policy-local classification;
4. derived output discriminator literals exactly duplicate `ControlledDerivationKind` today but are represented as hard-coded output-schema unions outside the schema-native boundary; derived output state literals such as `evidenced_independent`, `evidenced_not_independent`, `complete`, `incomplete`, `detected`, and `not_detected` likewise have no controlled type or explicit schema-local classification.

Some of those literals may legitimately be schema-local or policy-local. The defect is not necessarily that they must all become central controlled values. The defect is that the current bytes do not say which they are, under what bounded authority they may exist, or how an implementer distinguishes valid local machine keys from prohibited shadow vocabulary.

### 4.5 DS4-R1 disposition

- Object succession mechanics: **closure-grade PASS**.
- Controlled-vocabulary congruence as a whole: **OPEN**.

Because DS4-R1 combines those concerns, it cannot be treated as fully closed. A successor can close it by preserving the succession mechanics while correcting the machine-incomplete legacy refinement mappings and completing the cross-cutting controlled-value boundary.

## 5. DS4-R2 — controlled scope/policy/matrix identity

**CLOSED narrowly at the exact bytes for the identity/version/matrix-reference residual originally scoped.**

Positive semantic facts:

1. `ControlledPopulationVersionRef` is a structured object containing `populationVersion`, `populationRegistryVersion`, and `populationKey`; the prior physically bare mutable population-version string residual is corrected.
2. `ControlledPopulationRef` carries controlled key, exact structured version, and exact `GovernancePolicyUse`.
3. `GovernancePolicyUse` carries registry artifact version plus canonical LF and canonical JSON digests.
4. Governance registry v2 contains exactly 8 controlled populations, 9 row-adaptation rows, 17 artifact-requirement rows, and 17 matching fact-use definitions.
5. All 9 measured population membership conditions use registered controlled dimension keys, and their dimension values resolve to the relevant controlled value sets.
6. The 17 artifact-matrix `factUse` keys exactly match the 17 fact-use definition keys; all are active controlled `ControlledArtifactFactUseKey` values.
7. Controlled member dimensions, fact kinds, and assertion keys in artifact fact-use definitions and access dimension overlays all resolve to active controlled registry values.
8. Population, adaptation, artifact, and access rows carry exact row/object versions and exact artifact-reference rules; Markdown tables are expressly nonauthoritative excerpts, contradiction fails closed, and implementation must consume the machine-readable registry object.

This is sufficient for the controlled scope/policy/matrix **identity** residual. It does not certify all policy content as semantically classified; that distinct defect remains within DS4-R1/DS4-R4.

## 6. DS4-R3 — relationship-evidence derivation lineage

**CLOSED as design semantics at the exact bytes**, subject to future executable probes and the cross-cutting schema-local literal classification residual.

Independent positive facts:

1. `AssertedPartyRelationshipEvidence` is an exact canonical evidence object, not a loose payload bag. It carries evidence ID, exact evidence revision, correction-chain identity, non-recursive correction predecessor, tenant, subject/related party references, controlled relationship type/direction/overlap/ownership/status/decision-independence values, structured scope, valid/observation times, exact source object identity, source-envelope payload hash, artifact/review references, vocabulary use, policy use, and payload SHA-256.
2. Payload digest input includes the complete canonical object apart from the digest member itself, including exact revision/correction/source/artifact/review/vocabulary/policy identity.
3. Source-envelope external keys normalize through exact source-key tuples. Normalized key equality never proves canonical party identity; governed mapping evidence remains separate.
4. Legacy relationship values are restricted to `HS-LEGACY-VOCAB-MAP-1` adaptation or fail closed, subject to the separate machine-refinement defect above.
5. `DerivedRelationshipInputRef` carries exact input kind, input ID, input revision, correction-chain identity, payload hash, input derivation digest where applicable, artifact lineage, valid/observation time, subject/related party, structured scope, and independently recomputed input digest.
6. Derived-input ordering is canonical; exact duplicates deduplicate only under complete identity/hash congruence; competing correction lineage conflicts; recursive/cyclic derivation is invalid; superseded derived inputs cannot be silently replayed.
7. `DerivedRelationshipFact` carries exact derived-fact revision, correction-chain identity, non-recursive correcting predecessor, derivation kind, exact derivation-profile version, `GovernancePolicyUse`, vocabulary registry identity, typed inputs, source lineage, output schema, and derivation digest.
8. The derivation digest includes typed input revisions/correction-chain IDs/payload hashes/artifact lineage/input digests and the full canonical output value. Changed output cannot share a digest merely because inputs match.
9. Derived facts cannot masquerade as asserted evidence, artifact substitutes, contract readiness, activation readiness, or legal readiness.

This is a substantial semantic correction over the prior bare-policy/free-text lineage state. Compliance closes DS4-R3 at design-semantics level. That closure does not mean any implementation exists or that future synthetic test vectors have executed.

## 7. DS4-R4 — access/artifact policy evaluation

**OPEN / semantic FAIL.**

There is real positive substrate, but it is not sufficient for security/privacy-relevant access-policy adoption.

### 7.1 Positive machine inventory

Access policy `G1-ACCESS-2026-12-18.v3` contains:

- 61 matrix entries;
- 12 ordered decision-algorithm steps, contiguous and unique from 1 through 12;
- 5 dimension-overlay families;
- 9 entitlement-predicate definitions;
- 9 actor-authority groups;
- 9 identity-sensitive field classes.

Every non-null matrix-entry reason code resolves to `ControlledReasonCode`. Matrix decisions, purposes, and sensitivity classes resolve to controlled values. Resolver section 8.1 correctly consumes the exact machine-readable governance object rather than restating prose matrix cells as implementation authority.

Those facts are necessary but not sufficient.

### 7.2 Hard defect — five subject-gate reason codes are machine-used but unregistered

`ControlledReasonCode` states unregistered values fail closed for canonical use. Yet all five `subjectProhibitionRules` use reason codes absent from the registry:

- `access_subject_cross_tenant`
- `access_subject_unresolved`
- `access_synthetic_misuse`
- `access_subject_gate_denied`
- `access_subject_decision_conflict`

These are operative machine fields named `reasonCode`, not explanatory prose. Under a strict whole-policy reading, the controlled-reason-code portion of the access-policy positive control cannot pass at the current bytes.

### 7.3 Hard defect — controlled-value packaging boundary remains absent

Neither the governance registry nor the grammar contains `controlledValuePackagingBoundary`, `HS-POLICY-VALUE-BOUNDARY-1`, or an equivalent exact object. Consequently the artifacts do not machine-classify which values are:

1. central controlled-vocabulary members;
2. exact policy-local machine keys valid only inside the digest-pinned governance artifact;
3. schema-native structural literals;
4. explanatory prose rather than controlled meaning.

This affects actor-group names, entitlement-predicate names, overlay family names, matrix entry IDs, algorithm step names, operators, rule types, adaptation row types, output granularity keys, identity-sensitive field classes, subject-gate kind/status literals, and derived-output schema literals. Some may properly be policy-local or schema-local, but the current artifacts do not say so. The original DS4-R4 packaging-boundary residual therefore remains directly open.

### 7.4 Hard defect — output granularity and identity-sensitive classes are unclassified semantic families

The access policy defines seven output-granularity rank keys: `dimension_state_only`, `existence_only`, `full_value`, `full_value_non_authoritative`, `no_content`, `redacted_reference_metadata`, and `synthetic_labeled_full_value`. Matrix entries use these values, and they participate in resolver output and access-projection digest inputs. There is no `ControlledAccessOutputGranularity` type and no explicit policy-local boundary authorizing them.

The policy also defines nine identity-sensitive field classes: `legal_name`, `government_tax_identifier`, `national_identity_number`, `driver_license_number`, `bank_account_number`, `date_of_birth`, `personal_address`, `personal_phone`, and `personal_email`. There is no `ControlledIdentitySensitiveFieldClass` type and no policy-local classification. These are cross-cutting sensitive-data categories, not mere cosmetic labels. Their semantic authority must be explicit.

### 7.5 Hard defect — subject-access gate kind/status typing is semantically colliding or undefined

Rule SG-004 refers to a gate fact with `gateKind access_gate` and `gateStatus denied`. But:

- `access_gate` is not a member of `ControlledActivationGateKind`;
- `denied` is not a member of `ControlledGateStatus`;
- no separate controlled subject-access gate kind/status type exists;
- no policy-local boundary classifies those literals as exact non-activation-gate machine keys.

This is worse than a simple missing enum. The names overlap conceptually with existing controlled activation-gate vocabularies while carrying different apparent meaning. The successor must either model subject-access decisions with explicit controlled types or define a bounded non-colliding policy-local literal namespace.

### 7.6 Direct adjudication — natural-language operative access conditions are insufficient for DS4-R4

Software-factory asked whether natural-language rule conditions are acceptable. Compliance adjudicates: **for DS4-R4 access-policy adoption, they are not sufficient for the operative subject-gate prohibition rules or identity-projection rules.**

Reasons:

1. The artifact expressly claims exact machine-readable subject-access gate input, prohibition rules, deterministic merge/fail-closed behavior, and machine-verifiable policy boundaries.
2. All five subject-gate operative `condition` members are natural-language strings, not structured predicates. Critical expressions such as same-scope conflict, exact coverage, mismatched digest/policy identity, live/reviewed authority, and synthetic misuse are not reduced to exact input comparisons.
3. Identity-field `redactedReferenceRule` strings contain alternatives and authorization-dependent phrases such as salted hash or existence flag, age-band or existence where separately authorized, and jurisdiction/region granularity where separately authorized. They do not uniquely determine output shape, granularity, or decision inputs.
4. Security/privacy access behavior is exactly the kind of semantics where divergent implementation is high-risk. A reviewer cannot verify that two implementations apply the same hard-deny/redaction behavior from these strings alone.

Compliance does not require every explanatory meaning field in the design to become executable code. Meaning text for controlled values can remain prose. But operative access predicates and projections that the design claims are machine-readable and deterministic must have structured schemas or exact enumerated projection forms. Otherwise DS4-R4 is not semantically sufficient.

### 7.7 DS4-R4 disposition

The positive machine inventory does not cure the defects. DS4-R4 remains open and is the primary blocker to DS4 design adoption.

## 8. Probe-family semantic sufficiency

The four upstream probe families are present:

- `G1-CANONICAL-OBJECT-SUCCESSION-CONGRUENCE`
- `G1-CONTROLLED-VOCABULARY-USE-CONGRUENCE`
- `G1-RELATIONSHIP-EVIDENCE-DERIVATION-LINEAGE`
- `G1-ACCESS-ARTIFACT-POLICY-BOUNDARY-EXACTNESS`

Each has exactly one positive and one negative matrix row. Presence is not enough.

### 8.1 Declared synthetic corpora are only partially matrix-bound

Compliance compared the acceptance contract's declared synthetic corpus identifiers to matrix `fixtureCase` values:

| family | declared corpus identifiers | actually matrix-bound |
|---|---|---|
| object succession | `OBJ-SUCC-VALID-1`, `OBJ-SUCC-LEGACY-ADAPT-VALID-1`, `OBJ-SUCC-INVALID-1`, `OBJ-SUCC-NEG-LEGACY-SUBSTITUTION` | only `OBJ-SUCC-VALID-1`, `OBJ-SUCC-INVALID-1` |
| controlled vocabulary | `VOCAB-USE-VALID-1`, `VOCAB-USE-LEGACY-MAP-VALID-1`, `VOCAB-USE-INVALID-1`, `VOCAB-USE-NEG-PARALLEL-UNION` | only `VOCAB-USE-VALID-1`, `VOCAB-USE-INVALID-1` |
| relationship derivation | `REL-EVIDENCE-VALID-1`, `REL-DERIVE-LINEAGE-VALID-1`, `REL-EVIDENCE-INVALID-1`, `REL-DERIVE-NEG-BARE-POLICY` | only `REL-EVIDENCE-VALID-1`, `REL-EVIDENCE-INVALID-1` |
| access policy | `POLICY-BOUNDARY-VALID-1`, `SUBJECT-GATE-VALID-1`, `POLICY-BOUNDARY-INVALID-1`, `POLICY-BOUNDARY-NEG-SHADOW-FAMILY` | only `POLICY-BOUNDARY-VALID-1`, `POLICY-BOUNDARY-INVALID-1` |

The negative row IDs cite specialized corpus names such as `OBJ-SUCC-NEG-LEGACY-SUBSTITUTION`, but the row's actual `fixtureCase` is the generic `OBJ-SUCC-INVALID-1`; the specialized identifier is not matrix-bound. The same pattern repeats across vocabulary, relationship, and policy rows.

This is a semantic coverage incongruence even if the future fixtures are composite. Either the matrix must bind all declared corpus cases, or the acceptance contract/matrix must expressly consolidate and rename the corpus cases so row identity, fixture identity, and semantic coverage are exact. A positive row cannot silently subsume specialized legacy-adaptation or subject-gate-positive cases, and a negative row cannot cite a specialized control in its row ID while binding only a generic invalid fixture.

### 8.2 Probe families are not yet semantically sufficient acceptance coverage

The probe text itself is directionally strong: it requires exact successor references, controlled registry use, typed relationship derivation lineage, machine policy evaluation, negative controls, fail-closed unknowns, and no readiness overclaim. But the matrix coverage layer is shallow relative to the declared corpus, and the access positive control cannot honestly pass a strict whole-policy reading while operative reason codes are unregistered and the packaging boundary is absent.

The probe families therefore remain design fragments, not sufficient acceptance canon. This conclusion is independent of the fact that no executable probe harness exists yet.

## 9. Corroboration and relation to software-factory input

Software-factory's off-integration input `g1-ds4-semantic-sufficiency-input-2026-12-18.md` correctly does not request adoption of v1.7 as semantically sufficient DS4 design canon. It discloses the unregistered subject reason codes, missing packaging boundary, unclassified granularity/identity families, subject-gate typing ambiguity, and deterministic-evaluation question.

Compliance independently verifies those facts and agrees with the no-adoption posture. Compliance additionally finds:

1. `lossless_structured_refinement` legacy mappings have no machine-readable structured refinement payload;
2. derived-output discriminator/state literals are hard-coded schema-local-looking vocabularies without boundary classification;
3. the declared synthetic corpus identifiers are only partially matrix-bound and specialized negative row IDs do not match actual fixture-case identity.

Those additional findings mean the required successor scope is broader than software-factory's already helpful input.

QA's refreshed v1.7 validation remains exact machine-consumability evidence: 64 checks, 64 pass, zero failed checks, verdict `pass-with-warnings`, commit `bb802704fc24e49ddc5c9833d7d162dee3dbb82f`. That result remains valid for its narrow structural purpose and is not contradicted by this semantic HOLD.

## 10. Validation performed for this review

Compliance produced and ran `lane-evidence/compliance/probe-g1-ds4-semantic-sufficiency-review.py` against exact git blobs, not working-copy state.

Result: **130/130 checks passed**, exit code `0`.

The compact probe verified exact artifact identities and canonical JSON digests, zero CR bytes, controlled type populations, legacy mapping counts and entry shape, exact artifact pins, successor reference tokens, controlled population/fact-use/member closure, relationship lineage tokens, access inventory counts, controlled matrix values, exact unregistered reason-code defect, absent packaging boundary, absent controlled granularity/identity types, subject-gate vocabulary collisions, natural-language operative condition/projection facts, matrix corpus-binding omissions, and the exact software-factory/QA corroborating artifacts.

A PASS in that probe means the factual review record reproduced exactly. It does not mean the design passed semantic adoption; several checks intentionally verify the presence of defects.

## 11. Required successor corrective scope

A successor candidate must satisfy all of the following before Compliance can reconsider DS4 semantic sufficiency and design adoption:

1. **DS4SEM-R1 — machine-exact legacy refinement mappings.** Add exact machine-readable canonical assignment/required-evidence structure for `lossless_structured_refinement` and conditional scope-dependent mappings, at minimum direct/indirect ownership refinement and artifact-kind scope conditions, or reclassify/fail close those mappings. Do not claim structured refinement through prose alone.
2. **DS4SEM-R2 — subject-access reason-code congruence.** Register the five subject-access reason codes as exact controlled values with owned meanings or replace them with already registered semantically exact codes. No silent aliasing.
3. **DS4SEM-R3 — exact controlled-value packaging boundary.** Add a versioned boundary profile, tentatively `HS-POLICY-VALUE-BOUNDARY-1`, classifying central controlled values, policy-local machine keys, schema-native structural literals, and non-vocabulary explanatory prose by exact artifact member/JSON-pointer class. Include actor groups, entitlement predicates, overlay families, matrix entry IDs, algorithm step names, operators/rule types, adaptation row types, output granularity, identity field classes, subject-gate literals, and derivation output literals.
4. **DS4SEM-R4 — output granularity and identity-field classification.** Either centralize `ControlledAccessOutputGranularity` and `ControlledIdentitySensitiveFieldClass` or expressly classify exact policy-local key namespaces with bounded non-canonical use. Compliance recommends central controlled types because these values classify cross-cutting sensitive data/output meaning, but the mandatory requirement is explicit reviewed disposition, not silent drift.
5. **DS4SEM-R5 — subject-access gate kind/status typing.** Model subject-access gate kind/status through explicit controlled types or a bounded non-colliding policy-local namespace. Do not reuse activation-gate-looking values `access_gate`/`denied` without semantic distinction.
6. **DS4SEM-R6 — deterministic access predicate/projection semantics.** Replace operative natural-language subject-gate conditions and identity redaction/projection alternatives with structured machine-evaluable predicate/projection schemas, exact enumerated output forms, exact comparison operands, exact scope/time/digest conflict semantics, and explicit unknown/malformed failure behavior; or demote those strings from machine-operational authority and accept a narrower design claim. For DS4-R4 adoption, Compliance requires the structured form for security/privacy operative rules.
7. **DS4SEM-R7 — probe matrix semantic coverage correction.** Bind every declared synthetic corpus identifier or explicitly consolidate/rename corpus cases. Correct row-ID/fixture-case incongruence. Add exact coverage for legacy adaptation positive cases, derived-lineage positive cases, subject-gate positive cases, and specialized negative controls rather than relying on generic valid/invalid rows. Matrix coverage must map semantically to the enumerated positive/negative control requirements, not merely satisfy one-row-per-polarity shape.
8. **DS4SEM-R8 — preservation and fresh review.** Preserve the closure-grade object succession mechanics, structured scope/policy identity, relationship derivation lineage, exact pins/digests, controlled-member closure, stable extraction IDs/tombstones, monetary-position machinery, canonical array ordering, non-recursive supersession, and all DS5/DS6 machinery. Cascade exact versions/digests through every dependent artifact and obtain fresh QA exact-hash review, Compliance canon review, and CTO/architecture disposition before any implementation reliance.

## 12. Boundary

This review is additive Compliance evidence. It modifies no product code, migration, schema, test, script, design artifact, legal source, generated legal document, database state, production configuration, QA validator, or controlled evidence input. It does not authorize implementation, extractor/probe-harness construction, fixture generation, batch landing, re-landing, migration, legal redlining, generated-document revision, database mutation, production signing, design adoption, security approval, privacy approval, employment/payroll/settlement/contract readiness, or legal sufficiency. It does not close C-1/C-2/C-2A/H-0, DS4-R1 as a whole, DS4-R4, any contract-generation re-landing blocker, any release-candidate blocker, or any counsel-review requirement.
