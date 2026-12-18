# Compliance canon review — G1 DS4/v1.3 matrix-population corrective candidate

Date: 2026-12-18 UTC
Lane: compliance — legal/canon steward, evidence-only
Reviewed integration head: `47c7c7d420e1b3c7fd4b005bf229f403f51b260f`
Off-integration branch tip at final scan: `0074194447c87a56bba76978e84931aa6b356e0c`
Reviewed v1.3 design commit: `2aeffe6059f9e3b2ceaefb6e0a91e97ec01253ba`
Reviewed v1.2 predecessor design commit: `d82cf5c48a79b1c3f2510d4d3dbf8acef67ea9bf`
Reviewed DS4 upstream-design ancestor: `62cbc848c892d1082d0cb516c0e683657cac4352`
Verdict: **narrow matrix-population corrective responsiveness PASS and money/DS4 probe machinery preservation PASS, but machine-consumability/design adoption HOLD continues pending V13-R1 through V13-R4; DS4-R1 and DS4-R2 remain open directly, and DS4-R3/DS4-R4 cannot be closed on the present contradictory artifact-identity substrate**
Not legal advice.

## 1. Scope and posture

This is an evidence-only Compliance exact-hash canon review of software-factory's current off-integration G1 v1.3 corrective candidate. The candidate supersedes v1.2 before design adoption and composes:

1. the v1.1/DS4 upstream grammar, source-envelope, entity, resolver, controlled-vocabulary, governance-policy, matrix, extraction-profile, and acceptance-contract revisions at commit `62cbc848c892d1082d0cb516c0e683657cac4352`;
2. the v1.2 money-representation/terminal-boundary/extraction-profile amendment at commit `d82cf5c48a79b1c3f2510d4d3dbf8acef67ea9bf`; and
3. the v1.3 matrix-population corrective amendment at commit `2aeffe6059f9e3b2ceaefb6e0a91e97ec01253ba`.

This review does not adopt the design, authorize implementation, authorize extractor/probe-harness construction, authorize batch landing, authorize product/test/schema migration, or close G1-DOM-00/G1-DOM-01. It also does not certify legal readiness or authorize Illinois/V5 legal redline/document regeneration.

The result is mixed. v1.3 performs its narrow self-declared corrective scope: the population control now requires the actual 52-probe/120-row matrix, the coverage-family control now includes the DS4 upstream families, and the money-representation boundary and probe machinery are preserved. However, the candidate does not correct the exact artifact-identity defects identified in Compliance's v1.2 review. Those defects are now even more material because the active artifacts are matrix v11 and extraction profile v7 while operational references still point at matrix v9 and extraction profile v5. The contradictions continue to block design adoption.

## 2. Exact reviewed artifact identities

Canonical LF/git-blob identities independently recomputed from the v1.3 design commit:

| Artifact | Canonical LF SHA-256 | Bytes | Lines |
|---|---|---:|---:|
| `docs/HYBRID_OPERATING_MODEL_ACCEPTANCE_PROBE_CONTRACT.md` | `0b17f7968e78057076e9fa7d4516c1e84daa3ebd1d86794e2403960ceb256506` | 136,956 | 1,503 |
| `docs/HYBRID_OPERATING_MODEL_CANONICAL_GRAMMAR_CONTRACT.md` | `9e776fc15d52177c4834810315d944af5d1c7ec84801ef301bc5351b9f81289f` | 64,764 | 975 |
| `docs/HYBRID_OPERATING_MODEL_CONTROLLED_VOCABULARY_REGISTRY.json` | `087151a5e80e91ebed72fcc44aa0392599d7745c3a719720d4b3ff8af2f44f2e` | 210,354 | 6,142 |
| `docs/HYBRID_OPERATING_MODEL_GOVERNANCE_POLICY_REGISTRY.json` | `365d476334a88c3166d2e8c1d7484e682bd1b458c3a5589ab40fd0338669eff1` | 109,074 | 2,500 |
| `docs/HYBRID_OPERATING_MODEL_SOURCE_CONTRACT.md` | `acbf6cea08bdec53b42f0ef4298db731127e8e6b34a001a95796906d320686d3` | 38,451 | 533 |
| `docs/HYBRID_OPERATING_MODEL_ENTITY_CONTRACT.md` | `bff3c4aa73bdbc25262322bd0a311516d3de6015933bbdd00adc8acb9a1bffc9` | 49,940 | 481 |
| `docs/HYBRID_OPERATING_MODEL_SNAPSHOT_RESOLVER_CONTRACT.md` | `f17fcdc84b07e4098dca1f006643d1838eac8a805f0a059fa2eafb1ad77f7278` | 47,157 | 544 |
| `docs/HYBRID_OPERATING_MODEL_PROBE_COVERAGE_MATRIX.json` | `0d9437928b1a6e71afb67c9d220c50da852803b053c42b90a91ef50fb5c7e0a7` | 1,196,493 | 30,702 |
| `docs/HYBRID_OPERATING_MODEL_DESIGN_EXTRACTION_PROFILE.json` | `c529b4d525819b2cfa10abeea6359619107589b40d20cd6af0018769ff08aada` | 1,270,890 | 32,844 |
| `docs/HYBRID_OPERATING_MODEL_DESIGN_CONTRADICTION_RULES.json` | `43bfd36f271b29303faf2b0d9f9bb37c00832782d3967fb9c72c3db15e734521` | 18,734 | 424 |
| `docs/HYBRID_OPERATING_MODEL_DOMAIN_CONTRACT.md` | `373a93f60fd6a7afcc4cc0004d3082848887ede00ccb848f07d37b2bc51707e2` | 45,726 | 734 |
| `docs/HYBRID_OPERATING_MODEL_IMPLEMENTATION_PLAN.md` | `52146f12f5c986bf8d15722b3834a701297d0bde366e62c7d556f5749192b3ec` | 25,209 | 301 |

Canonical JSON identities independently recomputed under `HS-CANON-JSON-1`:

- controlled-vocabulary registry: `f234f9c77eccc1d39a3d2be456eda37f14837a5a417852c3e9e5e7a10412f929`, 141,025 canonical bytes;
- governance-policy registry: `b166993503bac558b68b4018a676e0ae436ad99a573b9d3ab7ceae6188b60497`, 84,239 canonical bytes;
- probe coverage matrix: `2ca9cf82f17ef1f62fb9e63df180bbeed4350a74f8a5e1e4102ba4b429f585c0`, 874,728 canonical bytes;
- extraction profile: `2fc58f1a5ce68c231f8f1a3449a93e1a2115735f3d60a928c50dfb004e4c388d`, 1,010,145 canonical bytes;
- contradiction rules: `24bcd39d51d33a8c614907c713899bd3434f5ec0769f48dd184610c6d28b9b8b`, 15,323 canonical bytes.

The reviewed v1.3 design commit touches exactly the acceptance contract, coverage matrix, and extraction profile. The combined DS4/v1.2/v1.3 design commits touch zero files under `app/`, `lib/`, `db/`, `tests/`, `scripts/`, `docs/evidence/`, `legal-package/`, package manifests, or `.github/`. Neither the design commit nor the branch tip is an ancestor of the reviewed integration head.

## 3. Mechanical verification

Compliance used two evidence layers.

First, Compliance adapted and extended the prior evidence-only structural validator for the v1.3/DS4 artifact set. Result: **56/61 checks PASS, 5 hard FAIL checks, one expected bootstrap-coverage warning**. The five failures are exactly:

1. `matrix-self-version-catalog-congruence`;
2. `upstream-controlled-vocabulary-pin-congruence`;
3. `extraction-interface-member-schema-exact`;
4. `extraction-profile-version-pin-congruence`;
5. `extraction-profile-machine-exact-closure`.

The passing machinery independently verified the exact LF/canonical JSON identities, all 120 fixture-row specification digests, canonical array ordering/uniqueness, controlled enum closure, artifact/policy reference closure, schema-3 row shape, requirement-binding resolution/class congruence/population exactness, conditional evidence nullability/environment/audit mechanics, contradiction-rules controlled vocabularies, and all **1,808** extraction-inventory byte ranges/extracted-byte hashes.

Second, Compliance ran a compact canon-review probe covering commit ancestry/scope, exact hashes, matrix/profile succession, v1.3 population correction, DS4 probe-family preservation, money-representation preservation, upstream registry/policy mechanics, the v1.2 Compliance review context, and the specific defect evidence below. Result: **118/118 checks passed**.

Positive mechanically verified facts include:

1. matrix `HS-PROBE-COVERAGE-2026-12-18.v11`, schema `HS-PROBE-COVERAGE-SCHEMA-3`, 52 probe IDs, 120 rows, 52 positive rows, 68 negative rows, and 1,293 requirement bindings;
2. every row uses probe version `HS-PROBE-CONTRACT-2026-12-18.v1.3` and fixture-case version `HS-FIXTURE-CASE-2026-12-18.v11`;
3. every probe has positive and negative coverage;
4. v1.3 adds zero matrix rows relative to v1.2 and removes zero v1.2 matrix rows;
5. the matrix-population positive control now says `verify the exact matrix contains 52 probe IDs and 120 rows` at this candidate version and no longer carries the stale 48/110 requirement;
6. the coverage-family positive control now includes `all DS4 upstream-design probe families`;
7. extraction profile v7 supersedes v6, preserves all 1,808 v6 requirement IDs with zero additions/deletions, preserves the fifteen tombstones, and has exactly 636 inventory entries changed for the v1.3 contract byte amendments;
8. the four upstream probe families remain present with positive and negative rows:
   - `G1-CANONICAL-OBJECT-SUCCESSION-CONGRUENCE`;
   - `G1-CONTROLLED-VOCABULARY-USE-CONGRUENCE`;
   - `G1-RELATIONSHIP-EVIDENCE-DERIVATION-LINEAGE`;
   - `G1-ACCESS-ARTIFACT-POLICY-BOUNDARY-EXACTNESS`;
9. the tagged exact-cent money comparison boundary and the two wrong-representation negative rows remain present;
10. v1.3 expressly does not silently encode the CTO Linux binding-host doctrine into this narrow corrective candidate.

## 4. v1.3 corrective responsiveness

The narrow corrective is genuine and canon-conformant in direction. v1.2's internal text/schema congruence defects were real: the acceptance contract demanded a 48-probe/110-row matrix while its own actual matrix and validation contract required 52/120, and the coverage-family enumeration omitted DS4 families that the matrix already contained. v1.3 corrects both defects without adding or removing matrix rows.

The versioned succession mechanics are also directionally correct. The acceptance contract self-identifies as v1.3, rows use v1.3/v11 identifiers, extraction profile v7 supersedes v6, all inventory IDs are stable, and the acceptance-probe inventory byte ranges recompute exactly. The matrix byte count is unchanged because the mutation is version-string/digest correction rather than row-population expansion; that is not itself a defect.

This narrow PASS does not absorb or override the unresolved pin defects. It means only that the v1.2-to-v1.3 corrective delta is responsive to the two defects software-factory self-identified.

## 5. V13-R1 — controlled-vocabulary artifact identity remains contradictory

The canonical grammar contract still pins the predecessor controlled-vocabulary registry v1 rather than the v2 registry actually composed by the candidate:

- `HS-VOCAB-REG-2026-12-17.v1`;
- LF digest `302fa118d098dbc947a23e2528f8714440bc62099631cd5adadbb9f87d2d8dba`;
- canonical JSON digest `085cd476beb99739437448cf296a43dabf00e38e6338a2c8df44f177a8a98931`.

The actual registry artifact is instead:

- `HS-VOCAB-REG-2026-12-18.v2`;
- LF digest `087151a5e80e91ebed72fcc44aa0392599d7745c3a719720d4b3ff8af2f44f2e`;
- canonical JSON digest `f234f9c77eccc1d39a3d2be456eda37f14837a5a417852c3e9e5e7a10412f929`.

The grammar contains no occurrence of the exact v2 version or either v2 digest. The source contract mostly uses the v2 version and correct v2 LF digest, but its `vocabularyUse` object still pairs that version with the stale v1 canonical JSON digest. Entity and resolver artifacts use correct v2 LF/canonical digests in several places, making the contradiction cross-artifact rather than a single harmless typo.

This directly defeats controlled-vocabulary-use congruence. An extractor or implementation cannot determine whether controlled types/values are governed by v1 or v2, especially now that v2 contains the DS4 controlled types and legacy mappings. **V13-R1 remains a hard adoption blocker.**

## 6. V13-R2 — matrix self-version identity remains contradictory

The actual matrix version is `HS-PROBE-COVERAGE-2026-12-18.v11`. However, the matrix's own `artifactRefCatalog.probe_coverage_matrix.artifactVersion` still says `HS-PROBE-COVERAGE-2026-12-18.v9`.

This is no longer merely a v10/v9 mismatch. It is an active v11 artifact identifying itself as v9 in a machine-consumed catalog. Rows, artifact references, evidence objects, and probe validation rules therefore cannot share one exact matrix identity. Canonical object succession and artifact-reference exactness cannot be interpreted deterministically while this contradiction remains. **V13-R2 remains a hard adoption blocker.**

## 7. V13-R3 — extraction-profile operational pins remain contradictory

The actual extraction profile is `HS-DESIGN-EXTRACT-PROFILE-2026-12-18.v7`, and the acceptance contract's top-level artifact pin table correctly identifies v7 with LF digest `c529b4d525819b2cfa10abeea6359619107589b40d20cd6af0018769ff08aada`. But operational machine-consuming references still pin v5:

1. matrix `policyCatalog.design_extraction_profile.policyId` is `HS-DESIGN-EXTRACT-PROFILE-2026-12-18.v5` rather than v7;
2. `DesignStructuralExtractionInput.extractionProfileVersion` is the literal `'HS-DESIGN-EXTRACT-PROFILE-2026-12-18.v5'`;
3. the extraction-artifact prose says the exact artifact is version v5;
4. the extraction-digest probe validation text requires validation of profile version v5;
5. the extraction-profile artifact-exactness probe validation text requires validation of profile version v5.

Compliance counted exactly five stale v5 references in the v1.3 acceptance contract. These are operational schema/validation references, not merely historical lineage statements. The v7 profile itself correctly declares that it supersedes v6 and preserves all inventory IDs, but downstream consumers are still told to consume/validate v5. That is an exact machine-consumability contradiction. **V13-R3 remains a hard adoption blocker.**

## 8. Money representation and terminal boundary remain canon-conformant as design fragments

v1.3 preserves the exact Compliance boundary:

`{ "unit": "usd_cents", "cents": <safe integer> }`

for controlled USD monetary expectation/result positions in V5/G1 golden-fixture comparison and handler-output boundaries. It continues to state that raw numbers, strings, missing or wrong unit tags, fractional/unsafe cents, and alternative objects are noncanonical at that boundary. It also correctly states that this harness comparison representation does not replace the broader multi-currency domain money grammar.

Both negative rows remain exact negative/rejected rows:

- `HS-EXACT-UNITS/EXACT-UNITS-NEG-2`;
- `G1-SRC-EXACT-UNITS/SRC-UNITS-NEG-2`.

This portion of the v1.2/v1.3 hardening is substantively responsive to Compliance's anti-circularity/money-representation doctrine. It remains a design fragment only; it does not authorize implementation or certify runtime behavior. It also does not close the monetary-position identification binding problem in V13-R4.

## 9. V13-R4 — monetary-position identification binding remains unspecified

QA's post-v1.2 EXACT-UNITS implementation-semantics input is canonically relevant and mechanically careful. Compliance independently concurs with its central distinction: the tagged object makes the outer representation parse-layer visible, and fractional/unsafe cents are enforceable, but the boundary cannot prove exact arithmetic process when an integral float happens to carry the correct cents value. That residual is bounded and should be expressly acknowledged: the representation boundary proves representation/value exactness, not the exactness of the arithmetic process that produced the value.

The adoption-blocking problem is position identification. A bare numeric `3400` intended as money and a bare numeric `3400` intended as a count are type-identical after JSON parsing. The wrong-representation negative rows are machine-meaningful only if the harness knows exactly which expectation/result positions are controlled monetary positions. Without that declared position set, enforcement is either vacuous or overbroad.

Compliance's anti-circularity doctrine did adopt a 22-key controlled monetary inventory for the currently pinned oracle shape. That external doctrine is not nothing, and QA's input should not be read as erasing it. The precise v1.3 defect is narrower and still hard: the v1.3 acceptance-probe artifacts do not incorporate, pin, or version that inventory, nor do they state the exact JSON-path/nesting/collision semantics by which those keys identify positions in fixture cases and handler outputs. The G1 machine-consumability artifact set therefore does not by itself tell an extractor/harness which positions the EXACT-UNITS negative rows govern.

A successor must bind positions exactly. Acceptable forms include a digest-participating `monetaryPositions` JSON-path manifest per fixture case or an explicit controlled-key inventory with universal nesting, collision, renaming, and scope rules plus exact artifact/version/digest references. Permanent negative-space witness rows must reference those declared positions. Until then, the EXACT-UNITS machinery is representation-correct but position-unbound. **V13-R4 is a hard implementation-machine-consumability blocker.**

## 10. DS4 residual status

The upstream-design hardening remains substantial. The candidate contains successor object/reference interfaces, controlled vocabulary registry v2 with 46 types/435 values, eight legacy mapping groups, governance registry v2, artifact matrix v2 with 17 rows/17 fact-use definitions, row-adaptation matrix v2 with 9 rows, access policy v3 with 61 entries and a 12-step ordered algorithm, and resolver language consuming the exact machine-readable access registry rather than restating prose cells.

Nevertheless:

1. **DS4-R1 remains open directly.** Compliance has not verified exact revision/correction/derivation-lineage congruence across derived facts, resolver fact identity, source-object lineage, and digest participation. The presence of fields and probe sections is not yet closure.
2. **DS4-R2 remains open directly.** Controlled vocabulary/version/artifact/matrix/policy identity is not congruent, as proven by V13-R1 through V13-R3.
3. **DS4-R3 cannot be closed on this substrate.** The ordered access algorithm is materially present, but exact fact-use/artifact/policy identity cannot be congruent while the underlying artifact pins are contradictory.
4. **DS4-R4 cannot be closed on this substrate.** Probe scope exists, but the acceptance-contract/matrix/profile machinery is internally contradictory exactly at machine-consumability boundaries.

Accordingly, the v1.3 candidate does not close DS4-R1 through DS4-R4.

## 11. Extraction-profile succession and semantic boundary

The v6-to-v7 succession mechanics are otherwise exact. All 1,808 v6 requirement IDs are preserved, no IDs are added or deleted, the fifteen tombstones are unchanged, and exactly 636 entries changed for the v1.3 byte amendments. The structural validator independently recomputed every inventory byte range against canonical artifact bytes.

The extraction profile remains explicitly bootstrap-limited: canonical headings, leaf list items, and table rows in listed Markdown artifacts only; it does not claim complete semantic coverage of prose paragraphs, nested prose, code blocks, or machine-readable JSON policy members. Compliance preserves that boundary. It does not convert requirement-binding population exactness into complete semantic traceability.

## 12. Linux-pivot scope note

Software-factory expressly declined to encode the CTO Linux binding-host pivot into this narrow corrective candidate and instead left the doctrine for exact QA/Compliance/CTO disposition. Compliance accepts that narrow-scope decision for v1.3 review purposes: silently broadening the corrective would have been worse canon discipline. However, before any implementation-acceptance design is adopted, the Linux/binding-host doctrine must be expressly dispositioned in the probe/environment evidence model. The present design neither satisfies nor violates that future requirement; it merely defers it.

## 13. Canon-scan note

Through reviewed integration head `47c7c7d420e1b3c7fd4b005bf229f403f51b260f`, Compliance scanned the post-v1.2-review canon interval, including Linux feasibility green status, posix verification, schema-v3/Linux queue updates, Linux execution checklist evidence, Atlas cloud-path erratum/readiness status, data/analyst/heartbeat evidence, QA's EXACT-UNITS implementation-semantics/monetary-position identification input, RLS actor-class gradient measurement, and technical-writer's lifecycle exception semantics commit. QA's EXACT-UNITS input is a decision/machine-exactness analysis, not an exact-hash v1.3 machine-consumability review. No QA exact-hash review of v1.3 and no Compliance exact-hash review of v1.3 other than this review was visible. No v1.4 or later G1 successor design candidate was visible. No newer artifact assigned Compliance a different G1-specific deliverable.

The Linux/emitter/run machinery canon remains machinery-specific. It does not authorize G1 implementation, product-canon re-landing, legal redline/document regeneration, or closure of C-1/C-2/C-2A/H-0. The technical-writer lifecycle commit remains a separate queued documentation-canon item and is not reviewed here.

## 14. Required successor scope

A v1.4 or exact successor candidate must:

1. correct the canonical grammar controlled-vocabulary registry identity to v2 with the exact v2 version, LF digest, and canonical JSON digest;
2. correct the source-contract `vocabularyUse` canonical JSON digest to the v2 digest;
3. ensure every upstream grammar/source/entity/resolver use of controlled meaning consistently binds the same exact registry version/digests;
4. correct matrix `artifactRefCatalog.probe_coverage_matrix.artifactVersion` to the matrix's own exact successor version;
5. correct matrix `policyCatalog.design_extraction_profile.policyId` and every operational acceptance-contract extraction-profile schema/validation reference to the exact successor profile version;
6. preserve historical predecessor references only where expressly labeled as lineage, never as active schema literals or validation requirements;
7. preserve v1.3's corrected 52-probe/120-row matrix-population control and DS4 coverage-family enumeration;
8. preserve the money-representation exactness boundary and both wrong-representation negative rows;
9. preserve the four DS4 probe families, v1.0 requirement/nullability machinery, extraction/contradiction artifact exactness, canonical array ordering, non-recursive supersession, stable-ID succession, and explicit semantic-coverage limitation;
10. bind controlled monetary positions exactly through digest-participating JSON-path declarations or an explicit controlled-key inventory with universal nesting/collision/scope semantics, and make negative-space witnesses reference those declared positions;
11. expressly acknowledge that the tagged representation boundary proves representation/value exactness, not arithmetic-process exactness;
12. expressly disposition the Linux/binding-host doctrine for any future implementation-acceptance evidence model;
13. recompute every affected artifact hash, matrix row digest, extraction byte range, canonical JSON digest, fixture-case version, matrix version, profile version, and acceptance-contract version under exact successor identifiers;
14. obtain fresh QA exact-hash machine-consumability review, Compliance canon review, and CTO/architecture disposition before any implementation or batch landing.

This review is a narrow canon determination only. No implementation, migration, probe harness, product-code change, legal redline, generated-document revision, database mutation, batch landing, or freeze bypass is authorized.
