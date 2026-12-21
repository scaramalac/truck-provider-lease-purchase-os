# Compliance canon review — G1 DS4/v1.2 upstream-design and money-representation candidate

Date: 2026-12-18 UTC
Lane: compliance — legal/canon steward, evidence-only
Reviewed integration head: `43af1febb710518dd68793dc39ef27b28c21013f`
Off-integration branch tip at final scan: `0074194447c87a56bba76978e84931aa6b356e0c`
Reviewed v1.2 design commit: `d82cf5c48a79b1c3f2510d4d3dbf8acef67ea9bf`
Reviewed DS4 upstream-design ancestor: `62cbc848c892d1082d0cb516c0e683657cac4352`
Verdict: **substantial DS4 probe-scope and money-representation hardening responsiveness PASS as design fragments, but machine-consumability/design adoption HOLD pending V12-R1 through V12-R3; DS4-R1 and DS4-R2 remain open directly, and DS4-R3/DS4-R4 cannot be closed on the present contradictory artifact-identity substrate**
Not legal advice.

## 1. Scope and posture

This is an evidence-only Compliance exact-hash canon review of software-factory's off-integration G1 coordinated successor candidate. During preparation, software-factory queued a narrow v1.3 corrective candidate; v1.2 is therefore superseded as the current software-factory candidate, but this exact-byte review remains material because the V12-R1 through V12-R3 defects identified here are not corrected by v1.3. The candidate composes:

1. the v1.1/DS4 upstream grammar, source-envelope, entity, resolver, controlled-vocabulary, governance-policy, matrix, extraction-profile, and acceptance-contract revisions at commit `62cbc848c892d1082d0cb516c0e683657cac4352`; and
2. the v1.2 money-representation/terminal-boundary/extraction-profile amendment at commit `d82cf5c48a79b1c3f2510d4d3dbf8acef67ea9bf`.

This review does not adopt the design, authorize implementation, authorize extractor/probe-harness construction, authorize batch landing, authorize product/test/schema migration, or close G1-DOM-00/G1-DOM-01. It also does not certify legal readiness or authorize Illinois/V5 legal redline/document regeneration.

The result is mixed. The candidate is a substantial and serious hardening step: the four missing DS4 probe families now exist with positive and negative rows, successor object/relationship/access policy shapes are materially present, and the Compliance money-representation boundary is incorporated with the correct tagged exact-cent comparison object and wrong-representation negative controls. However, independent mechanical review found exact artifact-identity contradictions that the candidate's own validation evidence expressly claimed were absent. Those contradictions are not cosmetic. They prevent exact interpretation of controlled vocabulary, extraction profile, and matrix identity and therefore block design adoption.

## 2. Exact reviewed artifact identities

Canonical LF/git-blob identities independently recomputed from the v1.2 design commit:

| Artifact | Canonical LF SHA-256 | Bytes | Lines |
|---|---|---:|---:|
| `docs/HYBRID_OPERATING_MODEL_ACCEPTANCE_PROBE_CONTRACT.md` | `b96e31317cf2bb768fb9db917d108baac3b7f0b667e9d06cc6c60d594c9e4241` | 136,476 | 1,503 |
| `docs/HYBRID_OPERATING_MODEL_CANONICAL_GRAMMAR_CONTRACT.md` | `9e776fc15d52177c4834810315d944af5d1c7ec84801ef301bc5351b9f81289f` | 64,764 | 975 |
| `docs/HYBRID_OPERATING_MODEL_CONTROLLED_VOCABULARY_REGISTRY.json` | `087151a5e80e91ebed72fcc44aa0392599d7745c3a719720d4b3ff8af2f44f2e` | 210,354 | 6,142 |
| `docs/HYBRID_OPERATING_MODEL_GOVERNANCE_POLICY_REGISTRY.json` | `365d476334a88c3166d2e8c1d7484e682bd1b458c3a5589ab40fd0338669eff1` | 109,074 | 2,500 |
| `docs/HYBRID_OPERATING_MODEL_SOURCE_CONTRACT.md` | `acbf6cea08bdec53b42f0ef4298db731127e8e6b34a001a95796906d320686d3` | 38,451 | 533 |
| `docs/HYBRID_OPERATING_MODEL_ENTITY_CONTRACT.md` | `bff3c4aa73bdbc25262322bd0a311516d3de6015933bbdd00adc8acb9a1bffc9` | 49,940 | 481 |
| `docs/HYBRID_OPERATING_MODEL_SNAPSHOT_RESOLVER_CONTRACT.md` | `f17fcdc84b07e4098dca1f006643d1838eac8a805f0a059fa2eafb1ad77f7278` | 47,157 | 544 |
| `docs/HYBRID_OPERATING_MODEL_PROBE_COVERAGE_MATRIX.json` | `907cbd17ca6f8bdfd6377108fb60474c41027e26a75b600f028ba4296f8886da` | 1,196,493 | 30,702 |
| `docs/HYBRID_OPERATING_MODEL_DESIGN_EXTRACTION_PROFILE.json` | `f9843af86892e4fca64970ee1cceb0cf70fe3daf98d4945d137ef8afbe45ec14` | 1,270,882 | 32,844 |
| `docs/HYBRID_OPERATING_MODEL_DESIGN_CONTRADICTION_RULES.json` | `43bfd36f271b29303faf2b0d9f9bb37c00832782d3967fb9c72c3db15e734521` | 18,734 | 424 |
| `docs/HYBRID_OPERATING_MODEL_DOMAIN_CONTRACT.md` | `373a93f60fd6a7afcc4cc0004d3082848887ede00ccb848f07d37b2bc51707e2` | 45,726 | 734 |
| `docs/HYBRID_OPERATING_MODEL_IMPLEMENTATION_PLAN.md` | `52146f12f5c986bf8d15722b3834a701297d0bde366e62c7d556f5749192b3ec` | 25,209 | 301 |

Canonical JSON identities independently recomputed under `HS-CANON-JSON-1`:

- controlled-vocabulary registry: `f234f9c77eccc1d39a3d2be456eda37f14837a5a417852c3e9e5e7a10412f929`, 141,025 canonical bytes;
- governance-policy registry: `b166993503bac558b68b4018a676e0ae436ad99a573b9d3ab7ceae6188b60497`, 84,239 canonical bytes;
- probe coverage matrix: `dd6bf2cbfbed1266f3b3dbf009477b848c260b01dbca69231a3a0ac0f4ee6060`, 874,728 canonical bytes;
- extraction profile: `b68c1ac1d588e1a7990b5f59286fa0b1e9868e058af8b19d3d12ec6281e0c1f4`, 1,010,137 canonical bytes;
- contradiction rules: `24bcd39d51d33a8c614907c713899bd3434f5ec0769f48dd184610c6d28b9b8b`, 15,323 canonical bytes.

The reviewed v1.2 design commit touches exactly the acceptance contract, coverage matrix, and extraction profile. The DS4 ancestor touches exactly the nine upstream design artifacts identified in software-factory's evidence. The combined design commits touch zero files under `app/`, `lib/`, `db/`, `tests/`, `scripts/`, `docs/evidence/`, `legal-package/`, package manifests, or `.github/`. Neither the design commit nor the branch tip is an ancestor of the reviewed integration head.

## 3. Mechanical verification

Compliance used two evidence layers.

First, Compliance adapted and extended the prior evidence-only structural validator for the v1.2/DS4 artifact set. Result: **56/61 checks PASS, 5 hard FAIL checks, one expected bootstrap-coverage warning**. The five failures are exactly:

1. `matrix-self-version-catalog-congruence`;
2. `upstream-controlled-vocabulary-pin-congruence`;
3. `extraction-interface-member-schema-exact`;
4. `extraction-profile-version-pin-congruence`;
5. `extraction-profile-machine-exact-closure`.

The passing machinery independently verified the exact LF/canonical JSON identities, all 120 fixture-row specification digests, canonical array ordering/uniqueness, controlled enum closure, artifact/policy reference closure, schema-3 row shape, requirement-binding resolution/class congruence/population exactness, conditional evidence nullability/environment/audit mechanics, contradiction-rules controlled vocabularies, and all **1,808** extraction-inventory byte ranges/extracted-byte hashes.

Second, Compliance ran a compact canon-review probe covering commit ancestry/scope, exact hashes, matrix/profile succession, DS4 probe-family presence, money-representation rows/text, upstream registry/policy mechanics, and the specific defect evidence below. Result: **115/115 checks passed**.

Positive mechanically verified facts include:

1. matrix `HS-PROBE-COVERAGE-2026-12-18.v10`, schema `HS-PROBE-COVERAGE-SCHEMA-3`, 52 probe IDs, 120 rows, 52 positive rows, 68 negative rows, and 1,293 requirement bindings;
2. every row uses probe version `HS-PROBE-CONTRACT-2026-12-18.v1.2` and fixture-case version `HS-FIXTURE-CASE-2026-12-18.v10`;
3. every probe has positive and negative coverage;
4. the four upstream probe families required after the v1.0 review are now present:
   - `G1-CANONICAL-OBJECT-SUCCESSION-CONGRUENCE`;
   - `G1-CONTROLLED-VOCABULARY-USE-CONGRUENCE`;
   - `G1-RELATIONSHIP-EVIDENCE-DERIVATION-LINEAGE`;
   - `G1-ACCESS-ARTIFACT-POLICY-BOUNDARY-EXACTNESS`;
5. v1.2 adds exactly two rows to v1.1 — `EXACT-UNITS-NEG-2` and `SRC-UNITS-NEG-2` — and removes zero v1.1 rows;
6. extraction profile v6 supersedes v5, preserves all 1,808 v5 requirement IDs with zero additions/deletions, preserves the fifteen tombstones, and changes exactly 636 inventory entries for the v1.2 byte amendments;
7. the controlled-vocabulary registry is v2 with 46 types/435 values, including the new canonical-subject, actor, source-entity, artifact-fact-use, relationship-evidence-status, relationship-type, and relationship-direction vocabularies;
8. the governance registry is v2, including artifact matrix `HS-ARTIFACT-MATRIX-2`, row-adaptation matrix `G1-ROW-ADAPT-2026-12-18.v2`, access policy `G1-ACCESS-2026-12-18.v3`, algorithm `HS-ACCESS-ALGO-1`, 61 access matrix entries, and a 12-step ordered access algorithm;
9. source relationship payloads now use `ControlledRelationshipType` and `ControlledRelationshipDirection`, not the legacy raw type names;
10. grammar/source/entity/resolver artifacts contain substantial successor object, relationship-evidence, derivation-lineage, structured-scope, artifact-use, and access-boundary machinery.

## 4. Money-representation doctrine disposition — design-fragment PASS

The v1.2 candidate correctly incorporates the Compliance V5/G1 golden-harness representation boundary. It states that controlled USD monetary expectation/result positions at golden-fixture comparison and handler-output boundaries use exactly:

`{ "unit": "usd_cents", "cents": <safe integer> }`

It further states that raw numbers, strings, missing or wrong unit tags, fractional/unsafe cents, and alternative objects are noncanonical at that boundary. Both `HS-EXACT-UNITS` and `G1-SRC-EXACT-UNITS` require failure for bare numeric correct cents, missing/wrong unit tags, string money, fractional or unsafe cents, floating/exponent input, ambiguous precision, and alternative comparison objects. Each family now has a wrong-representation negative row.

Compliance therefore finds the money-representation amendment **responsive as a design fragment**. This is not implementation proof. No physical fixture registry, handler, or probe harness exists or is authorized. It is nevertheless the correct canon shape for the future harness boundary.

## 5. DS4 probe-scope disposition — probe-family addition PASS, conformance not established

The four missing upstream-design probe families now exist, each with one positive and one negative matrix row and with implementation/integration-negative tiers where applicable. Their positive and negative controls are substantively aimed at the correct residuals: successor identity congruence, controlled vocabulary use, typed relationship-evidence derivation lineage, and exact access/artifact policy boundaries.

That closes the prior **missing-probe-family scope defect**. It does not by itself close DS4-R1 through DS4-R4. A probe family can correctly specify what would fail the design; the present design bytes must still conform. The defects below show that the current upstream artifact set would not pass its own controlled-vocabulary/artifact-identity exactness requirements.

## 6. HOLD residual V12-R1 — controlled-vocabulary registry identity is internally incongruent

The canonical grammar contract still pins the **old v1 controlled-vocabulary registry** in its normative registry identity table:

- registry version `HS-VOCAB-REG-2026-12-17.v1`;
- canonical LF SHA-256 `302fa118d098dbc947a23e2528f8714440bc62099631cd5adadbb9f87d2d8dba`;
- canonical JSON SHA-256 `085cd476beb99739437448cf296a43dabf00e38e6338a2c8df44f177a8a98931`.

The same grammar contract contains **no occurrence** of the actual v2 registry version `HS-VOCAB-REG-2026-12-18.v2`, the actual v2 LF digest `087151a5e80e91ebed72fcc44aa0392599d7745c3a719720d4b3ff8af2f44f2e`, or the actual v2 canonical JSON digest `f234f9c77eccc1d39a3d2be456eda37f14837a5a417852c3e9e5e7a10412f929`.

The source contract mostly pins v2 correctly, but its `vocabularyUse` rule expressly pairs registry version `HS-VOCAB-REG-2026-12-18.v2` with the stale v1 canonical JSON digest `085cd476beb99739437448cf296a43dabf00e38e6338a2c8df44f177a8a98931`. Entity/resolver/matrix/acceptance-contract surfaces use the correct v2 digests. The artifacts therefore contradict one another and, in the source contract, contradict themselves.

This is fatal to exact controlled-vocabulary interpretation. The new controlled types exist in the v2 registry, but the grammar that is supposed to bind them still identifies the v1 registry that lacks the successor inventory. Under the design's own rules, floating, missing, mismatched, or contradictory registry identity fails closed. Accordingly:

- **DS4-R1 remains open** because canonical object succession and controlled-vocabulary congruence are not actually congruent across the upstream artifacts;
- **DS4-R2 remains open** because controlled scope/policy/matrix/version identity is not exact where controlled vocabulary identity participates in scope, artifact, population, adaptation, access, and digest semantics.

## 7. HOLD residual V12-R2 — matrix self-artifact version remains stale

The matrix object itself is `HS-PROBE-COVERAGE-2026-12-18.v10`, and its policy catalog correctly uses v10. However, `artifactRefCatalog.probe_coverage_matrix.artifactVersion` remains `HS-PROBE-COVERAGE-2026-12-18.v9`.

This is a direct self-reference version mismatch in the machine-readable matrix catalog. Even though the digest fields are bootstrap-null/self-cyclic by design, the version field is not excused from congruence. The v1.0 and v1.1 matrices had matching self versions. This v1.2 drift is therefore a regression and independently blocks exact machine consumability.

## 8. HOLD residual V12-R3 — extraction-profile operational pins remain stale at v5

The extraction profile artifact is v6 and the matrix artifact catalog correctly identifies v6. However, operational extraction-profile references remain v5:

1. matrix `policyCatalog.design_extraction_profile.policyId` is `HS-DESIGN-EXTRACT-PROFILE-2026-12-18.v5`;
2. `DesignStructuralExtraction.extractionProfileVersion` remains the literal `HS-DESIGN-EXTRACT-PROFILE-2026-12-18.v5`;
3. `DesignStructuralExtractionInput.extractionProfileVersion` remains the same v5 literal;
4. the exact generation-side binding paragraph says the exact extraction-profile artifact is version v5;
5. the extraction-profile probe validation instructions twice require validation of profile version v5.

Compliance counted five operational full-ID v5 references in the v1.2 acceptance contract. These are not merely historical lineage mentions: they define schema literals and validation requirements. They conflict with the v1.2 top-level pin table and extraction-profile artifact, both of which correctly say v6.

This defect also contradicts software-factory's queue evidence claim that “no stale v1.1/v9/v5 control versions remain in the active artifact pins.” Whatever narrower meaning was intended for “active artifact pins,” the v5/v9 remnants identified here are operational machine-consumability references, not harmless historical prose.

## 9. DS4-R3/R4 disposition — materially responsive shapes, but closure blocked derivatively

The relationship-evidence and derivation machinery is materially responsive in shape. `AssertedPartyRelationshipEvidence` carries exact evidence revision, correction-chain, predecessor, controlled values, structured party/scope references, source object identity, artifact/review references, vocabulary use, policy use, and payload digest. `DerivedRelationshipInputRef` carries input revision, correction chain, payload hash, artifact lineage, typed input kind, valid/observation time, structured scope, and input derivation digest. The access/artifact machinery is likewise materially responsive in shape: fact-use keys, controlled member dimensions/fact/assertion sets, exact row versions, subject-gate inputs, deterministic access algorithm steps, and shadow-vocabulary prohibitions are present.

However, both relationship derivation and access/artifact policy evaluation depend on exact controlled-vocabulary and governance-policy identity. Because V12-R1 leaves controlled-vocabulary identity contradictory, Compliance cannot close DS4-R3 or DS4-R4 at these bytes. No independent shape defect of the relationship/access machinery is required for that conclusion; the failure is the inconsistent artifact-identity substrate on which those mechanisms depend.

If V12-R1 through V12-R3 are corrected without weakening the present shapes, DS4-R3 and DS4-R4 should receive fresh narrow review rather than being presumed closed by this artifact.

## 10. Extraction-profile succession and semantic boundary

The v5-to-v6 succession mechanics are otherwise exact. All 1,808 v5 requirement IDs are preserved, no IDs are added or deleted, the fifteen tombstones are unchanged, and exactly 636 entries changed for the v1.2 byte amendments. The structural validator independently recomputed every inventory byte range against canonical artifact bytes.

The extraction profile remains explicitly bootstrap-limited: canonical headings, leaf list items, and table rows in listed Markdown artifacts only; it does not claim complete semantic coverage of prose paragraphs, nested prose, code blocks, or machine-readable JSON policy members. Compliance preserves that boundary. It does not convert requirement-binding population exactness into complete semantic traceability.

## 11. Canon-scan note

Through reviewed integration head `43af1febb710518dd68793dc39ef27b28c21013f`, Compliance scanned the post-HV-2 canon interval, including the Linux-pivot execution planning, billing-blocker escalation and subsequent Linux feasibility machine-witness evidence, posix portability repairs and static verification, QA's Linux-pivot portability audit, fleet heartbeats, technical-writer amendment version-control semantics activity, matrix-duplication analysis, software-factory's v1.2 queue evidence, and software-factory's newly queued v1.3 matrix-population corrective evidence.

The v1.3 candidate supersedes v1.2 before design adoption. Its stated narrow scope is correction of the v1.2 matrix-population text from 48 probes/110 rows to 52 probes/120 rows and inclusion of the four DS4 probe families in the coverage-family enumeration. Compliance spot-verified that narrow correction is present. However, Compliance also mechanically verified that v1.3 still carries the central defects identified in this v1.2 review: the grammar still pins the v1 controlled-vocabulary registry and lacks v2 identity; the source contract still pairs v2 with the stale v1 canonical JSON digest; matrix `artifactRefCatalog.probe_coverage_matrix.artifactVersion` remains v9 even though the v1.3 matrix is v11; and extraction-profile operational pins remain v5 even though the v1.3 extraction profile is v7. This is a currentness spot check, not a full v1.3 canon review.

No QA or Compliance exact-hash review of v1.2 or v1.3 was visible before this review. No newer artifact assigned Compliance a different G1-specific deliverable. The Linux/emitter/run machinery canon remains machinery-specific. It does not authorize G1 implementation, product-canon re-landing, legal redline/document regeneration, or closure of C-1/C-2/C-2A/H-0.

## 12. Required successor scope

A v1.4 or exact successor to the now-queued v1.3 candidate must:

1. correct the canonical grammar controlled-vocabulary registry identity to v2 with the exact v2 version, LF digest, and canonical JSON digest;
2. correct the source-contract `vocabularyUse` canonical JSON digest to the v2 digest;
3. ensure every upstream grammar/source/entity/resolver use of controlled meaning consistently binds the same exact registry version/digests;
4. correct matrix `artifactRefCatalog.probe_coverage_matrix.artifactVersion` to the matrix's own exact version;
5. correct matrix `policyCatalog.design_extraction_profile.policyId` and every operational acceptance-contract extraction-profile schema/validation reference to the exact successor profile version;
6. preserve historical predecessor references only where expressly labeled as lineage, never as active schema literals or validation requirements;
7. preserve the money-representation exactness boundary and both wrong-representation negative rows;
8. preserve the four DS4 probe families, v1.0 requirement/nullability machinery, extraction/contradiction artifact exactness, canonical array ordering, non-recursive supersession, stable-ID succession, and explicit semantic-coverage limitation;
9. preserve v1.3's corrected 52-probe/120-row matrix-population control and DS4 coverage-family enumeration;
10. recompute every affected artifact hash, matrix row digest, extraction byte range, canonical JSON digest, fixture-case version, matrix version, profile version, and acceptance-contract version under exact successor identifiers;
11. obtain fresh QA exact-hash machine-consumability review, Compliance canon review, and CTO/architecture disposition before any implementation or batch landing.

This review is a narrow canon determination only. No implementation, migration, probe harness, product-code change, legal redline, generated-document revision, database mutation, batch landing, or freeze bypass is authorized.
