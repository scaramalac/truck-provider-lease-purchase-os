# Compliance canon review — G1 acceptance-probe v1.0 requirement/nullability candidate

Date: 2026-12-18 UTC
Lane: compliance — legal/canon steward, evidence-only
Reviewed integration head: `23a44390a93515dd9484684dbbc5bf002ec46083`
Off-integration branch tip: `9e57f1d913a732126ee88aa19cc5ca47db39293f`
Reviewed design commit: `e23c88559b355892daa0cde50bda290abc2f24e1`
Verdict: **DS5 requirement/nullability probe-machinery responsiveness PASS, with DS5-R3 and DS5-R4 narrowly closed at the v1.0 exact bytes, but Compliance design adoption HOLD continues pending DS4-R1 through DS4-R4 and the four upstream-design probe families**
Not legal advice.

## 1. Scope and posture

This is an evidence-only Compliance exact-hash review of software-factory's off-integration G1 acceptance-probe v1.0 candidate. It does not adopt the design, authorize implementation, authorize extractor/probe-harness construction, authorize batch landing, authorize product/test/schema migration, or close G1-DOM-00/G1-DOM-01.

The candidate is again narrow. It is responsive to the two remaining DS5 probe-machinery residuals identified in the v0.9 review: requirement coverage binding and evidence nullability/conditional audit-environment congruence. It does not claim to close upstream DS4 design-suite residuals. Compliance therefore separately evaluates:

1. whether the v1.0 machinery is machine-exact for the DS5 corrections it claims; and
2. whether that machinery is sufficient for design adoption.

The answer is yes to the first and no to the second.

## 2. Exact reviewed artifact identities

Canonical LF/git-blob identities independently recomputed:

| Artifact | Canonical LF SHA-256 | Bytes | Lines |
|---|---|---:|---:|
| `docs/HYBRID_OPERATING_MODEL_ACCEPTANCE_PROBE_CONTRACT.md` | `414fac0958c107957a37b26890ac96b1703cd7e51783a1a5dd6d78ce6866f2fb` | 123,348 | 1,417 |
| `docs/HYBRID_OPERATING_MODEL_PROBE_COVERAGE_MATRIX.json` | `ec5bb77c51c8a446fa2a2ca7a2d149e1b7d33954d2890afecd654628ba464487` | 1,102,714 | 28,341 |
| `docs/HYBRID_OPERATING_MODEL_DESIGN_EXTRACTION_PROFILE.json` | `b635d00c89a564726d8424c6a2727cf8475467dd97bf7bfd4e7cfc0012efe9a4` | 1,210,990 | 31,336 |
| `docs/HYBRID_OPERATING_MODEL_DESIGN_CONTRADICTION_RULES.json` | `43bfd36f271b29303faf2b0d9f9bb37c00832782d3967fb9c72c3db15e734521` | 18,734 | 424 |

Canonical JSON identities under `HS-CANON-JSON-1` independently recomputed by the Compliance structural validator:

- matrix: `07b750bc066e305bacd3099f56d0e13384be88995c42698bb791f60c9354684f`, 805,542 canonical bytes;
- extraction profile: `96b3765ee7b4a082e800dbfff31afdfd49678d053505f8d0052807c912c9edfd`, 962,139 canonical bytes;
- contradiction rules: `24bcd39d51d33a8c614907c713899bd3434f5ec0769f48dd184610c6d28b9b8b`, 15,323 canonical bytes.

The reviewed design commit is not an ancestor of the reviewed integration head. It touches exactly three `docs/HYBRID_OPERATING_MODEL_*` artifacts — acceptance contract, coverage matrix, extraction profile — and zero frozen product surfaces. The contradiction-rules artifact is unchanged at the v0.9 exact hash.

## 3. Mechanical verification

Compliance used two independent evidence layers.

First, Compliance adapted and extended the prior evidence-only structural validator mechanics for the v1.0 exact schema. Result: **58/58 checks PASS, zero hard failures, one expected upstream-scope warning**. The sole warning is not a machine-consumability failure; it is the honestly preserved non-closure scope: DS4-R1 through DS4-R4 and the four upstream-design probe families remain outside this candidate.

Second, Compliance ran a compact canon-review probe covering integration separation, design-commit scope, exact versions, requirement/nullability mechanics, controlled negative classes, extraction succession, upstream-residual visibility, and software-factory non-closure disclosure. Result: **60/60 checks passed**.

Mechanically verified positive facts include:

1. exact artifact LF and canonical JSON identities;
2. matrix `HS-PROBE-COVERAGE-2026-12-18.v8`, schema `HS-PROBE-COVERAGE-SCHEMA-3`, row fixture-case version `HS-FIXTURE-CASE-2026-12-18.v8`, and probe-contract version `HS-PROBE-CONTRACT-2026-12-18.v1.0`;
3. 48 probe IDs, 110 rows, 48 positive rows, 62 negative rows, positive-plus-negative coverage for every probe;
4. contract probe headings exactly match matrix probe IDs;
5. every row has exactly the 23 schema-3 members;
6. row digests recompute under the declared row-minus-digest rule;
7. logical arrays are canonical/duplicate-free, artifact/policy references close, and all rows pin the extraction-profile and contradiction-rules artifacts;
8. every row carries exactly 37 unconditional mandatory evidence fields; `environmentRef`, `extractorRef`, `reviewArtifactRef`, `auditEventRef`, `correctsProbeRun`, `applicationSchemaVersion`, `migrationManifestDigest`, and `databaseShapeDigest` are absent from blanket mandatory fields;
9. every row carries exact eight-member `conditionalEvidenceFieldRequirements` metadata;
10. operation/environment/audit tier maps have exactly four controlled tier keys, absent tiers use `tier_not_applicable`, present design tiers use nonmutating design extraction and design-exempt environment applicability, and present non-design tiers require exact environment references;
11. environment-shape classification is congruent with design-only versus non-design row composition;
12. 1,200 requirement bindings resolve exactly to extraction-profile requirement IDs, with class congruence, canonical object-array ordering, probe-heading-plus-section population exactness, no unauthorized design-tier omission, and tier necessity congruent with the probe-level union of row tiers;
13. `G1-PROBE-REQUIREMENT-COVERAGE-BINDING` and `G1-PROBE-EVIDENCE-NULLABILITY-CONGRUENCE` are present with positive and negative rows;
14. controlled negative classes `requirement_coverage_binding_failure` and `evidence_nullability_congruence_failure` are present;
15. extraction inventory expands to 1,730 entries: all 1,694 v3 IDs preserved, zero tombstoned IDs, and 36 v4 additions comprising 34 birth-assigned `HSREQ-APC` IDs plus the two new canonical probe-heading IDs;
16. profile v4 expressly supersedes profile v3 and preserves stable-requirement-ID succession semantics;
17. every inventory byte range recomputes against canonical artifact bytes under the structural validator;
18. contradiction severity/outcome controlled token vocabularies remain exact and unchanged.

## 4. DS5-R3 disposition — narrowly closed at the v1.0 exact bytes

DS5-R3 required matrix rows to bind stable requirement IDs, explicit requirement classes, design/implementation tier necessity decisions, and authority for design-tier omissions. The v1.0 schema now does exactly that.

Each row binds its probe canonical heading and every extraction-inventory entry in that probe section. Bindings use stable extraction-profile requirement IDs, not display ordinals, section names, prose fragments, or floating references. `design_structural` necessity is required for every binding in this candidate, and `designTierOmissionAuthority` is null everywhere because there is no design-tier omission. Implementation, integration-negative, and replay necessity are mechanically congruent with the probe-level union of row tiers.

Compliance therefore closes **DS5-R3 as probe-machinery requirement-binding exactness** at exact matrix hash `ec5bb77c51c8a446fa2a2ca7a2d149e1b7d33954d2890afecd654628ba464487`.

This closure is narrow. A binding means the row participates in the probe-level evidence set for the bound requirement; it does not prove that one row alone semantically satisfies every bound requirement. Semantic sufficiency remains governed by positive/negative row pairing, extraction scope limits, human semantic review where required, and future QA/Compliance review of actual probe execution.

## 5. DS5-R4 disposition — narrowly closed at the v1.0 exact bytes

DS5-R4 required per-row field nullability, conditional-requiredness, operation-class, environment-applicability, audit-applicability, and machine-verifiable consistency with the evidence envelope. The v1.0 schema now encodes those semantics explicitly.

Blanket mandatory nullable fields are removed. Nullable/conditional members are represented only in `conditionalEvidenceFieldRequirements`. Environment applicability is tier-indexed; audit applicability is tier-indexed; operation class is tier-indexed; absent tiers are uniformly `tier_not_applicable`; environment shape controls nested persistence metadata when an environment reference is actually required; correction lineage is nullable only as correction lineage. Evidence `probeTier` selects exactly one row-tier applicability triple, and `tier_not_applicable` cannot appear in schema-valid evidence.

Compliance therefore closes **DS5-R4 as probe-machinery evidence-nullability/environment/audit congruence exactness** at the same exact matrix hash.

This closure is also narrow. It does not execute a probe harness, validate a real evidence envelope, or certify extractor behavior. It closes the design matrix/evidence-schema congruence defect identified in DS5-R4.

## 6. Continuing design-adoption HOLD residuals

### DS4-R1 — canonical object succession and controlled-vocabulary congruence remain incomplete

`ControlledCanonicalSubjectKind`, `ControlledActorKind`, and `ControlledSourceEntityKind` remain absent from the controlled-vocabulary registry. The source contract still uses legacy relationship type names. Upstream grammar/source/entity/resolver artifacts are unchanged.

### DS4-R2 — controlled scope/policy/matrix version identity remains incomplete

The v1.0 candidate does not revise the upstream population/adaptation/access/artifact matrix identity model. This remains upstream coordinated-design work.

### DS4-R3 — relationship-evidence derivation lineage remains incomplete

No successor canonical party-relationship evidence contract or exact correction-chain mapping has landed in the upstream design artifacts.

### DS4-R4 — access/artifact policy evaluation remains undetermined at subject/dimension/fact-use boundaries

The upstream dimension-family mapping, artifact-matrix fact-use registration, subject-gate input, and packaging-boundary residuals remain open.

### Four upstream-design probe families remain absent

The matrix still lacks:

- `G1-CANONICAL-OBJECT-SUCCESSION-CONGRUENCE`
- `G1-CONTROLLED-VOCABULARY-USE-CONGRUENCE`
- `G1-RELATIONSHIP-EVIDENCE-DERIVATION-LINEAGE`
- `G1-ACCESS-ARTIFACT-POLICY-BOUNDARY-EXACTNESS`

Accordingly, even though the probe-machinery DS5 residuals are closed, the design cannot be adopted.

## 7. Canon-scan note

Through reviewed head `23a44390a93515dd9484684dbbc5bf002ec46083`, Compliance scanned the CTO binding-run adjudication and conditional run-2 authorization, QA's HV-3 corrective batch input, software-factory's v1.0 queue evidence, Viktor cycle-50, emitter/launcher re-review preparation and subsequent emitter-v3 re-review FAIL, release-tester acceptance of the HV-3 CRLF-refusal corrective input, CTO-A3 disposal omission-form canon, operator-checklist updates, product-engineer's newly arrived matrix-v3 claim concerning contract-generation residuals V2M2-R1/R2, technical-writer documentation activity, and related fleet heartbeat/status evidence. The product-engineer matrix-v3 item is scanned as current canon but is not reviewed inside this G1 artifact.

The CTO's conditional run-2 authorization is machinery-specific and self-executing only if its launcher/re-review, process, provenance, and hash-listing conditions hold. It does not authorize G1 implementation, extractor/probe-harness implementation, batch landing, product-canon re-landing, legal redline/document regeneration, production activation, or closure of C-1/C-2/C-2A/H-0.

No independent QA exact-hash review of the v1.0 candidate is visible through the reviewed head. This Compliance review is therefore an independent canon review, not a QA substitute and not a QA incorporation.

## 8. Required successor scope

A coordinated successor must now:

1. revise upstream grammar/source/entity/resolver artifacts against DS4-R1 through DS4-R4;
2. add exact probe families `G1-CANONICAL-OBJECT-SUCCESSION-CONGRUENCE`, `G1-CONTROLLED-VOCABULARY-USE-CONGRUENCE`, `G1-RELATIONSHIP-EVIDENCE-DERIVATION-LINEAGE`, and `G1-ACCESS-ARTIFACT-POLICY-BOUNDARY-EXACTNESS` with positive/negative matrix rows;
3. preserve the v1.0 requirement-binding exactness, conditional evidence nullability/environment/audit machinery, extraction/contradiction artifact exactness, controlled-token vocabulary closure, stable-ID succession semantics, canonical array rules, and non-recursive supersession boundary;
4. preserve the explicit semantic-coverage limitation and bootstrap-honest extraction boundary rather than inflating section-population binding into semantic sufficiency;
5. obtain fresh QA exact-hash machine-consumability review, Compliance canon review, and CTO/architecture disposition before any implementation or batch landing.

This review is a narrow canon determination only. Legal redline/document regeneration remains prohibited until authorized remediation landing occurs, Compliance verification probes flip at the remediated tip, Viktor adversarial review completes, and applicable legal/CTO authorization exists.
