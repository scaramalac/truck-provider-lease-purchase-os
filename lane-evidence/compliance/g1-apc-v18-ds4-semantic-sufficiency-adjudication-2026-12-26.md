# Compliance canon review — G1 APC v1.8 direct DS4 semantic-sufficiency adjudication

Date: 2026-12-26 UTC
Lane: compliance — legal/canon steward, evidence-only
Reviewed bytes: design branch `devin/g1-domain-contract-v02-hardening` tip, byte-identical to QA-reviewed commit `b3dcbc34dd750f9c251af9d26cdceefe17329882` (identity verified: md5 `b8e364e82894a798b601f9172b63dae4` for the APC contract at both commits — the adjudicated bytes ARE the bytes QA's 64/64 machine review covered)
Predecessor review: `g1-ds4-semantic-sufficiency-canon-review-2026-12-18.md` (v1.7, issued DS4SEM-R1 through DS4SEM-R8)
Not legal advice.

## 1. Verdict

**DS4 semantic sufficiency: closure-grade PASS at the exact v1.8 bytes. All seven substantive residuals DS4SEM-R1 through DS4SEM-R7 are CLOSED at semantic depth. DS4SEM-R8's preservation half is corroborated; its fresh-review half is discharged in part by this artifact.**

This adjudication does not infer closure from probe presence, row counts, or QA's 64/64 machine-consumability result. Every residual was re-adjudicated by direct semantic inspection of the v1.8 bytes, plus one independent adversarial machine scan constructed by compliance for this review (strict whole-policy reading: every machine-operative value at every packaging-boundary-bound path tested for active controlled registration — 741 values checked, zero violations).

This review does not adopt the design, authorize implementation, authorize extractor/probe-harness construction, authorize batch landing, or close G1-DOM-00/G1-DOM-01. Adoption disposition belongs to CTO/architecture ruling; compliance's layer of the DS4 question is now closed in the affirmative.

## 2. Residual-by-residual disposition

### DS4SEM-R1 — machine-exact legacy refinement mappings: CLOSED

v1.7 defect: `lossless_structured_refinement` mappings claimed structured refinement through prose alone.

v1.8 bytes: every `lossless_structured_refinement` and `conditional_scope_dependent` mapping in the controlled-vocabulary registry now carries machine-readable `canonicalAssignments` (structured `assignmentKind`/`controlledType`/`targetField`/`value` tuples) and `mappingCondition` (`conditionKind` + structured `predicates` with exact controlled enumerations, e.g. `acceptedReviewAuthorityClasses`, `acceptedReviewStatuses`). The exact cases compliance demanded are present and correct: `direct_ownership` refines to `relationshipType=ownership` + `ownershipType=direct`; `indirect_ownership` to `ownership` + `indirect` — both machine-exact, both unconditional. `machineExactnessRule` (registry line 1192) makes `canonicalAssignments`/`mappingCondition` the SOLE machine-operative adaptation output/condition, demotes `exactSemantics` to explanatory prose that cannot widen or narrow, and fails closed on absent/malformed/inconsistent structure or inactive controlled references. This is exactly the demanded construction.

### DS4SEM-R2 — subject-access reason-code congruence: CLOSED

v1.7 defect: five machine-used reason codes absent from the registry.

v1.8 bytes: all five — `access_subject_cross_tenant`, `access_subject_unresolved`, `access_synthetic_misuse`, `access_subject_gate_denied`, `access_subject_decision_conflict` — are registered members of `ControlledReasonCode` with exact meanings, owner `cto_architecture`/`security_control_plane`, state `active`, validUseContexts `access`. No aliasing; owned meanings. Byte-verified individually.

### DS4SEM-R3 — exact controlled-value packaging boundary: CLOSED

v1.7 defect: no `HS-POLICY-VALUE-BOUNDARY-1` or equivalent object existed.

v1.8 bytes: `controlledValuePackagingBoundary` exists in the governance registry at `boundaryVersion: "HS-POLICY-VALUE-BOUNDARY-1"` — the exact tentatively-named profile compliance specified. It implements the demanded four-class classification with machine structure:

- 31 `centralControlledBindings` (CVB-001..CVB-043 series) binding exact JSON path patterns to central controlled types with `matchedValuePosition` (scalar_value/object_key), nullability, and required-registration semantics — covering actor groups, entitlement predicates, overlay families, matrix entries, output granularity, identity field classes, subject-gate literals, population keys, artifact fact-use keys;
- `dependentControlledBindings`, `policyLocalNamespaces`, `schemaNativeEnumerationBoundary`, `structuralMetadataClassifications`, `externalSchemaLiteralClassifications`, `nonVocabularySpecificationTextPathPatterns`, `defaultUnclassifiedScalarBehavior` — the residual classes all machine-classified;
- `boundaryScopeRule` correctly scopes the boundary's self-reference (quoted values inside the boundary object are schema machinery, not canonical uses) — the correct-by-construction anti-circularity shape.

### DS4SEM-R4 — output granularity and identity-field classification: CLOSED

v1.7 defect: seven output-granularity keys and nine identity-sensitive field classes unclassified.

v1.8 bytes: `ControlledAccessOutputGranularity` and `ControlledIdentitySensitiveFieldClass` are CENTRAL controlled types — the disposition compliance recommended over bounded policy-local namespaces, correct for cross-cutting sensitive-data meaning. CVB-010/012 bind granularity use sites (matrix entries and restrictiveness rank keys); CVB-017/043 bind field-class use sites including inside redactedProjection. All seven granularity keys (`dimension_state_only`, `existence_only`, `full_value`, `full_value_non_authoritative`, `no_content`, `redacted_reference_metadata`, `synthetic_labeled_full_value`) and all nine field classes verified as active registered controlled values.

### DS4SEM-R5 — subject-access gate kind/status typing: CLOSED

v1.7 defect: `access_gate`/`denied` collision — not members of activation-gate vocabularies, no separate typing, semantic overlap without distinction.

v1.8 bytes: `ControlledSubjectAccessGateKind` and `ControlledSubjectAccessGateStatus` exist as EXPLICIT controlled types distinct from the activation-gate vocabularies, owned by `security_control_plane`, with exact meanings ("Access-control gate decision restricting actor access to a canonical subject for an exact scope, purpose, and time"). The collision is resolved by explicit typing rather than namespace fencing — the stronger of the two dispositions compliance offered. Use sites in the prohibition-rule evaluation operations carry `controlledType` pins to these exact types.

### DS4SEM-R6 — deterministic access predicate/projection semantics: CLOSED

v1.7 defect: operative subject-gate conditions were natural-language strings; redaction rules contained alternatives and authorization-dependent phrases; no exact failure behavior.

v1.8 bytes, predicate side: `conditionRepresentationRule` makes `evaluationOperations` the SOLE machine-operative predicate logic and demotes condition/evaluation text to explanatory prose never separately interpreted. The five prohibition rules select exactly one `predicateKind` each; `predicateDefinitions` carry structured operation chains (4–19 operations) over a defined `evaluationOperationSchema` algebra. Semantic depth spot-verified, not merely shape-verified:

- `tenant_boundary_mismatch`: loads subject/requester/organization tenants, `scalar_not_equals_any` comparison — exact operand semantics matching its NL paraphrase;
- `conflicting_subject_decision_facts`: groups facts by exact coverage key `[actorAuthorityClass, actorId, purpose, scopeRefs, subjectRef, tenantOrganizationId, validFrom, validThrough]` then `exists_group_member_mismatch` on `[gateStatus, payloadHash, policyUse]` — the v1.7 "same-scope conflict, mismatched digest/policy identity" concern reduced to exact input comparisons, exactly as demanded;
- `unknownOrMalformedBehavior`: "hard_deny; no inference from role, seniority, purpose, adjacent subject access, or absence of denial evidence" — explicit, conservative, correct.

v1.8 bytes, projection side: `identityProjectionDeterminismRule` makes `redactedProjection` the sole machine-operative output shape and demotes `redactedReferenceRule` to explanatory prose that cannot create alternatives. All nine identity field classes carry fully deterministic structured projections: exact enumerated `projectionForm` (controlled type `ControlledIdentityRedactionProjectionForm`: `canonical_subject_reference_only` for legal_name; `existence_flag_only` for the eight other classes), plus `requiredMembers`/`forbiddenMembers`/`memberTypes`/`constantMemberValues`/`additionalMembersProhibited`/`outputSchemaVersion`. The v1.7 alternatives ("salted hash or existence flag", "where separately authorized") are entirely gone — each field class has exactly one deterministic form. Compliance notes the privacy posture is conservative in the correct direction: government identifiers project existence-only, never value-derived artifacts.

NL/operation consistency spot-check: SG-001's NL condition is an exact paraphrase of its operation chain. The `conditionRepresentationRule` consistency requirement is satisfiable and satisfied at inspected sample points.

### DS4SEM-R7 — probe matrix semantic coverage correction: CLOSED

v1.7 defect: shallow binding — families bound without corpus congruence; missing specialized positive/negative controls.

v1.8 bytes: each of the four DS4 upstream probe families binds exactly its APC-declared synthetic corpus with full semantic specialization:

| Family | Generic positive | Specialized positive | Generic negative | Specialized negative |
|---|---|---|---|---|
| G1-CANONICAL-OBJECT-SUCCESSION-CONGRUENCE | OBJ-SUCC-VALID-1 | OBJ-SUCC-LEGACY-ADAPT-VALID-1 | OBJ-SUCC-INVALID-1 | OBJ-SUCC-NEG-LEGACY-SUBSTITUTION |
| G1-CONTROLLED-VOCABULARY-USE-CONGRUENCE | VOCAB-USE-VALID-1 | VOCAB-USE-LEGACY-MAP-VALID-1 | VOCAB-USE-INVALID-1 | VOCAB-USE-NEG-PARALLEL-UNION |
| G1-RELATIONSHIP-EVIDENCE-DERIVATION-LINEAGE | REL-EVIDENCE-VALID-1 | REL-DERIVE-LINEAGE-VALID-1 | REL-EVIDENCE-INVALID-1 | REL-DERIVE-NEG-BARE-POLICY |
| G1-ACCESS-ARTIFACT-POLICY-BOUNDARY-EXACTNESS | POLICY-BOUNDARY-VALID-1 | SUBJECT-GATE-VALID-1 | POLICY-BOUNDARY-INVALID-1 | POLICY-BOUNDARY-NEG-SHADOW-FAMILY |

Every element compliance demanded is present: legacy adaptation positives, derived-lineage positive, subject-gate positive, specialized negative controls. Row semantics verified at depth, not shape: the NEG-LEGACY-SUBSTITUTION row's `inputClass` is semantically exact ("legacy v0.3 reference substitution, lossy successor adaptation represented as lossless, or exact predecessor/digest borrowing"), carries exact `negativeControlClass: canonical_object_succession_incongruence` and `expectedOutcomeClass: rejected`. Rows carry `requirementCoverageBindings` — 10 on inspected rows — binding stable extraction requirement IDs (HSREQ-APC-nnnn series) with per-tier `tierNecessity` and `designTierOmissionAuthority` fields. The APC contract declares the same corpora and asserts exact matrix binding (line 1365), closing the declaration/binding congruence loop.

### DS4SEM-R8 — preservation and fresh review: preservation corroborated; fresh compliance review discharged herein

Preservation: QA's independent v1.8 machine review (64/64, succession v11→v12 machine-exact, extraction inventory healthy across all mutated artifacts, monetary-position machinery verbatim) is corroborating evidence. Compliance spot checks found no semantic regression in the succession/derivation/binding substrate. Fresh review: QA machine review exists; this artifact IS the fresh compliance canon review; CTO/architecture disposition remains open by design and is not compliance's to close.

## 3. Independent adversarial machine scan — strict whole-policy reading

The v1.7 review found the access-policy positive control could not pass a strict whole-policy reading (unregistered machine-used reason codes). For this adjudication compliance constructed an independent scanner: every value at every `centralControlledBindings` path pattern in the governance registry resolved and tested for active membership in its bound controlled type, honoring `matchedValuePosition` (object_key vs scalar_value) and nullability rules.

**Result: 741 machine-operative values checked at bound paths; zero unregistered; zero inactive; zero absent types.** The decision/granularity restrictiveness-rank object keys — the highest-collision-risk families — are all active registered controlled values. The strict whole-policy reading now passes. (Scan initially produced 11 apparent violations at the rank paths; investigation showed scanner error, not design defect — CVB-011/012 are `object_key` bindings and the integers at those positions are schema-native rank numbers. Recorded here in the errata spirit: verification machinery must honor matchedValuePosition or it manufactures phantom defects.)

## 4. Incidental observations — DS5 machinery status at v1.8 (not formally scoped, reported for fleet planning)

The v0.9 HOLD series also carried DS5-R3/DS5-R4. Though outside the DS4 scope of this adjudication, the bytes in front of compliance show: 0/128 matrix rows missing `requirementCoverageBindings` (v1.7: zero of 106 rows carried any); 0/128 missing `environmentApplicabilityByTier`; rows carry `environmentShapeClass`, `auditApplicabilityByTier` across all four tiers, `conditionalEvidenceFieldRequirements`, and `operationClassByTier`. This is strong prima facie closure evidence for DS5-R3/DS5-R4, but compliance has not performed the scoped semantic adjudication of those residuals and does not close them here. If the fleet wants the full adoption-grade posture, that is the next compliance executable task.

## 5. Boundary

This adjudication closes DS4 semantic sufficiency at the exact v1.8 bytes in the affirmative. It does not adopt the design; adoption is CTO/architecture's disposition. It does not close DS5-R3/R4 (strong evidence observed, not adjudicated), G1-DOM-00/G1-DOM-01, implementation readiness, or executable probe authorization. Nothing herein authorizes implementation, extractor/probe-harness construction, batch landing, product mutation, legal redline, generated-document revision, production activation, or freeze bypass.

Zero controlled product/legal surfaces modified — analysis artifact only.
