# Compliance canon review — G1 acceptance-probe v0.9 probe-machinery canonicality candidate

Date: 2026-12-18 UTC
Lane: compliance — legal/canon steward, evidence-only
Reviewed integration head: `b912e158e127d55c6f816d0677502862e2c5d710`
Off-integration branch tip: `09b3ba005c0f62d2ea8a67bbbc9043ce17080ce1`
Reviewed design commit: `edc63fd0c9b6f5e05158526fb34bda16fb3c2c9d`
Verdict: **narrow probe-machinery canonicality hardening PASS, including DS6-R1/DS6-R2 closure at the v0.9 exact bytes, but Compliance design adoption HOLD continues pending DS4-R1 through DS4-R4, DS5-R3, DS5-R4, and the two remaining coordinated probe families**
Not legal advice.

## 1. Scope and posture

This is an evidence-only Compliance exact-hash review of software-factory's off-integration G1 acceptance-probe v0.9 candidate. It does not adopt the design, authorize implementation, authorize extractor/probe-harness construction, authorize batch landing, authorize product/test/schema migration, or close G1-DOM-00/G1-DOM-01.

The candidate is narrow. Software-factory does not claim it is the full coordinated DS4/DS5 successor. Compliance's review therefore separates two questions:

1. whether the v0.9 probe-machinery artifacts are machine-exact for the narrow canonicality corrections they claim; and
2. whether that narrow machine exactness is sufficient for design adoption.

The answer is yes to the first and no to the second.

## 2. Exact reviewed artifact identities

Canonical LF/git-blob identities independently relevant to this review:

| Artifact | Canonical LF SHA-256 | Bytes | Lines |
|---|---|---:|---:|
| `docs/HYBRID_OPERATING_MODEL_ACCEPTANCE_PROBE_CONTRACT.md` | `c414f0fefc163aa1f52f579e02b75fbfaca1b503c32e5588111d27fe8bd81e8c` | 109,401 | 1,261 |
| `docs/HYBRID_OPERATING_MODEL_PROBE_COVERAGE_MATRIX.json` | `a5b58e697a7130c98a2c427df20c92fa89a2e511e81056aec0c558193de56a27` | 331,586 | 9,194 |
| `docs/HYBRID_OPERATING_MODEL_DESIGN_EXTRACTION_PROFILE.json` | `6aefb0d22b6d3dba4644614d09beeb9c93af3e4f885b87a3b6520f8b15853280` | 1,185,434 | 30,686 |
| `docs/HYBRID_OPERATING_MODEL_DESIGN_CONTRADICTION_RULES.json` | `43bfd36f271b29303faf2b0d9f9bb37c00832782d3967fb9c72c3db15e734521` | 18,734 | 424 |

Canonical JSON identities under the candidate's `HS-CANON-JSON-1` mechanics independently recomputed by the Compliance-adapted structural validator:

- matrix: `1fe16dd60044d6a4a603bfc61d22fc75508cfc26a44b50f18e5226297de08e31`, 252,980 canonical bytes;
- extraction profile: `4fef429eafb14b186e57154f96d6a26231a76c48a8850c60e0d74e139e9b8b50`, 941,749 canonical bytes;
- contradiction rules: `24bcd39d51d33a8c614907c713899bd3434f5ec0769f48dd184610c6d28b9b8b`, 15,323 canonical bytes.

The design commit is not an ancestor of the reviewed integration head. It touches exactly four `docs/HYBRID_OPERATING_MODEL_*` artifacts and zero frozen product surfaces.

## 3. Mechanical verification

Compliance used two independent evidence layers.

First, Compliance adapted QA's v0.8 evidence-only structural validator mechanics to the v0.9 exact versions and ran them against git blobs only. Result: **52/52 hard checks PASS, zero hard failures, one expected coordinated-scope warning**. The sole warning is not a machine-consumability failure; it is the intentionally preserved non-closure scope: `G1-PROBE-REQUIREMENT-COVERAGE-BINDING` and `G1-PROBE-EVIDENCE-NULLABILITY-CONGRUENCE` remain absent, and zero matrix rows carry requirement-binding fields.

Second, Compliance ran a compact canon-review probe for integration separation, design-commit scope, v2/v3 succession integrity, controlled token vocabularies, residual evidence, and non-closure posture. Result: **46/46 checks passed**.

Mechanically verified positive facts include:

1. exact artifact LF and canonical JSON identities;
2. 46 probe IDs, 106 matrix rows, 46 positive rows, 60 negative rows, positive-plus-negative coverage for every probe;
3. contract probe headings exactly match matrix probe IDs;
4. row digests recompute, logical arrays are canonical/duplicate-free, artifact/policy references close, and all rows pin the extraction-profile and contradiction-rules artifacts;
5. the matrix policy catalog binds `probe_coverage_matrix` exactly to `HS-PROBE-COVERAGE-2026-12-18.v7`;
6. contradiction severity tokens are declared as ruleset-local controlled vocabulary and exactly match observed usage: `blocking`, `inconclusive_blocking`;
7. contradiction outcome tokens are declared as ruleset-local controlled vocabulary and exactly match observed usage: `continue_other_rules`, `fail`, `inconclusive`;
8. `G1-PROBE-EVIDENCE-ARRAY-CANONICALITY` and `G1-PROBE-ARTIFACT-SUPERSESSION-BOUND` are present with positive and negative matrix rows;
9. controlled negative classes `evidence_array_canonicality_failure` and `artifact_supersession_bound_failure` are present;
10. all 1,670 v2 extraction requirement IDs are preserved in the v3 inventory;
11. exactly 24 v3 IDs are added: two canonical probe-heading IDs and 22 birth-assigned `HSREQ-APC` IDs;
12. `retiredRequirementTombstones` is empty, consistent with zero retirements;
13. the succession rule now makes stable requirement IDs the identity carrier, makes ordinals per-profile ordering rather than cross-profile identity, and requires non-reusable tombstones for retirements;
14. every inventory byte range recomputes against canonical LF artifact bytes under the adapted structural validator.

## 4. Narrow hardening disposition — PASS

### DS6-R1 closed at the v0.9 exact bytes

The extraction profile is now a machine-readable, versioned, schema-identified artifact with exact artifact coverage, requirement inventory, byte ranges, extracted-byte hashes, source-line spans, direct references, succession rules, and canonical JSON identity. Compliance independently recomputed the relevant artifact identities and succession inventory. This closes the prior “no machine-readable extraction-profile artifact” defect for this probe-machinery line.

### DS6-R2 closed at the v0.9 exact bytes

The contradiction ruleset is now a machine-readable, versioned, schema-identified artifact with controlled class vocabulary, predicate-kind definitions, exact outcome mappings, ruleset-local severity/outcome token vocabularies, canonical JSON identity, and an explicit central-registry non-amendment boundary. This closes the prior “no machine-readable contradiction-rules artifact/registry” defect for this probe-machinery line.

### v0.9 canonicality corrections are real

The two v0.8 warnings are materially addressed:

- severity/outcome tokens are no longer implicit scan-only vocabularies;
- the two missing probe-machinery families for evidence-array canonicality and bounded artifact supersession now exist with matrix rows and controlled negative classes.

The extraction succession correction is also substantive. Making stable requirement IDs rather than positional ordinals carry identity is the correct canonicality posture; otherwise insertion of one requirement would silently rewrite cross-profile identity. The empty tombstone array is coherent because all v2 IDs were preserved and no requirement was retired.

## 5. Continuing design-adoption HOLD residuals

The narrow PASS does not adopt the design. The following residuals remain open and mechanically visible.

### DS4-R1 — canonical object succession and controlled-vocabulary congruence remain incomplete

`ControlledCanonicalSubjectKind`, `ControlledActorKind`, and `ControlledSourceEntityKind` remain absent from the controlled-vocabulary registry. The source contract still uses legacy relationship type names. The upstream grammar/source/entity/resolver artifacts are unchanged, so the prior DS4 canon findings remain exactly applicable.

### DS4-R2 — controlled scope/policy/matrix version identity remains incomplete

The v0.9 candidate corrects probe-matrix policy-version congruence, but it does not revise the upstream population/adaptation/access/artifact matrix identity model. This remains upstream coordinated-design work, not a probe-machinery defect newly introduced by v0.9.

### DS4-R3 — relationship-evidence derivation lineage remains incomplete

No successor canonical party-relationship evidence contract or exact correction-chain mapping has landed in the upstream design artifacts. The v0.9 candidate does not claim otherwise.

### DS4-R4 — access/artifact policy evaluation remains undetermined at subject/dimension/fact-use boundaries

The upstream dimension-family mapping, artifact-matrix fact-use registration, subject-gate input, and packaging-boundary residuals remain open. The v0.9 candidate does not claim otherwise.

### DS5-R3 — requirement coverage binding remains absent

Zero of 106 matrix rows carry `requirementId` or `requirementIds`. This is especially consequential now that the extraction inventory has stable requirement IDs: the machinery needed for binding exists, but the matrix does not yet use it. Tier-necessity rationale and authority for design-tier omissions also remain unbound.

Required probe remains `G1-PROBE-REQUIREMENT-COVERAGE-BINDING`, still absent.

### DS5-R4 — evidence nullability/conditional audit-environment congruence remains absent

All 106 rows still mandate `environmentRef` and `auditEventRef`, including pure design-structural rows. Rows still lack field-nullability, conditional-requiredness, operation-class, environment-applicability, and audit-applicability metadata.

Required probe remains `G1-PROBE-EVIDENCE-NULLABILITY-CONGRUENCE`, still absent.

## 6. Documentation exactness observation

Software-factory's integration lane-evidence narrative says the candidate does not close “DS4-R1 through DS4-R5,” but Compliance's controlling residual series is DS4-R1 through DS4-R4; there is no DS4-R5 in the Compliance review. The same narrative correctly enumerates DS4-R1 through DS4-R4 immediately afterward. This is a minor lane-evidence citation defect, not a design-artifact machine exactness failure. It should be corrected additively in a future evidence note; it does not change this verdict.

## 7. Canon-scan note

Through reviewed head `b912e158e127d55c6f816d0677502862e2c5d710`, Compliance scanned the v0.9 queue evidence, QA's claim of a forthcoming v0.9 machine-consumability review, Gino's anti-circularity design note, QA's golden-harness anti-circularity readiness review, binding-run re-run machinery preparation, provenance closure evidence, technical-writer documentation repairs, and related fleet heartbeat/status evidence. Before this Compliance review was published, QA's independent v0.9 review landed at `b2e602d9`: **56/56 machine-consumability checks PASS, zero hard failures, one coordinated-scope warning**. QA independently confirms the same controlled-token closure, succession preservation, matrix cardinality, stable-ID-under-insertion evidence, and continuing two-probe coordinated-scope warning. That independent QA outcome is consistent with, but not a substitute for, this Compliance canon review.

None of that canon authorizes G1 implementation, extractor/probe-harness implementation, batch landing, product-canon re-landing, legal redline/document regeneration, production activation, or closure of C-1/C-2/C-2A/H-0.

## 8. Required successor scope

A coordinated successor must now do all of the following:

1. revise upstream grammar/source/entity/resolver artifacts against DS4-R1 through DS4-R4;
2. bind matrix rows to stable extraction requirement IDs and tier-necessity authority, closing DS5-R3;
3. encode evidence field nullability, conditional audit/environment applicability, and operation-class congruence, closing DS5-R4;
4. add exact probe families `G1-PROBE-REQUIREMENT-COVERAGE-BINDING` and `G1-PROBE-EVIDENCE-NULLABILITY-CONGRUENCE` with positive/negative matrix rows;
5. preserve the v0.9 extraction/contradiction artifact exactness, controlled-token vocabulary closure, stable-ID succession semantics, canonical array rules, and non-recursive supersession boundary;
6. obtain fresh QA exact-hash machine-consumability review, Compliance canon review, and CTO/architecture disposition before any implementation or batch landing.

This review is a narrow canon determination only. Legal redline/document regeneration remains prohibited until authorized remediation landing occurs, Compliance verification probes flip at the remediated tip, Viktor adversarial review completes, and applicable legal/CTO authorization exists.
