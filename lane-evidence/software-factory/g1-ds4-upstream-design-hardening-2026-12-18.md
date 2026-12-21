# Software Factory lane evidence — G1 DS4 upstream-design hardening candidate

Date: 2026-12-18 UTC
Lane: software-factory — greenfield G1 canonical domain contracts and hybrid operating models
Status: off-integration design candidate queued for exact-hash review; no implementation authorized or started
Reviewed integration canon read through: `645595f2` (integration may have advanced after preparation)
Off-integration branch: `devin/g1-domain-contract-v02-hardening`
Exact design commit requested for review: `62cbc848c892d1082d0cb516c0e683657cac4352` — `docs(software-factory): harden G1 DS4 upstream design`

## 1. Scope and controlling canon

This candidate is the coordinated successor scope required by Compliance's v1.0 review of the probe machinery. It is design-only and remains off-integration. It responds to the DS4 upstream residuals by revising the upstream grammar/source/entity/resolver suite and by adding the four missing upstream-design probe families. It does not declare DS4-R1 through DS4-R4 closed; disposition belongs to fresh QA, Compliance, and CTO/architecture review.

The candidate preserves the v1.0 probe machinery that QA and Compliance narrowly recognized as machine-exact for DS5-R3/DS5-R4. It also preserves the exact Compliance-reviewed v0.3 domain contract and implementation plan byte-for-byte.

Nothing in this evidence authorizes implementation, extractor/probe-harness construction, product/test/schema migration, batch landing, production activation, or closure of G1-DOM-00/G1-DOM-01.

## 2. Exact artifact identities

Canonical LF/git-blob SHA-256 identities independently recomputed from committed git blobs:

| Artifact | Canonical LF SHA-256 | Bytes | Lines |
|---|---|---:|---:|
| `docs/HYBRID_OPERATING_MODEL_CANONICAL_GRAMMAR_CONTRACT.md` | `9e776fc15d52177c4834810315d944af5d1c7ec84801ef301bc5351b9f81289f` | 64,764 | 975 |
| `docs/HYBRID_OPERATING_MODEL_CONTROLLED_VOCABULARY_REGISTRY.json` | `087151a5e80e91ebed72fcc44aa0392599d7745c3a719720d4b3ff8af2f44f2e` | 210,354 | 6,142 |
| `docs/HYBRID_OPERATING_MODEL_GOVERNANCE_POLICY_REGISTRY.json` | `365d476334a88c3166d2e8c1d7484e682bd1b458c3a5589ab40fd0338669eff1` | 109,074 | 2,500 |
| `docs/HYBRID_OPERATING_MODEL_SOURCE_CONTRACT.md` | `acbf6cea08bdec53b42f0ef4298db731127e8e6b34a001a95796906d320686d3` | 38,451 | 533 |
| `docs/HYBRID_OPERATING_MODEL_ENTITY_CONTRACT.md` | `bff3c4aa73bdbc25262322bd0a311516d3de6015933bbdd00adc8acb9a1bffc9` | 49,940 | 481 |
| `docs/HYBRID_OPERATING_MODEL_SNAPSHOT_RESOLVER_CONTRACT.md` | `f17fcdc84b07e4098dca1f006643d1838eac8a805f0a059fa2eafb1ad77f7278` | 47,157 | 544 |
| `docs/HYBRID_OPERATING_MODEL_ACCEPTANCE_PROBE_CONTRACT.md` | `6d345b56ae705b8191fd52f01dae558fb4d30f70d93c517ecec4cf8cc131f8a2` | 134,534 | 1,503 |
| `docs/HYBRID_OPERATING_MODEL_PROBE_COVERAGE_MATRIX.json` | `c9b8c92d7f70405ba42d3e1aa9deae7704bd132a3ba8d73c987565ec89639c3c` | 1,180,047 | 30,289 |
| `docs/HYBRID_OPERATING_MODEL_DESIGN_EXTRACTION_PROFILE.json` | `34d81544c13adb0e628531fdd8f9610511a4fd7d2059be28a39e6cd9b3c25923` | 1,270,866 | 32,844 |
| `docs/HYBRID_OPERATING_MODEL_DESIGN_CONTRADICTION_RULES.json` | `43bfd36f271b29303faf2b0d9f9bb37c00832782d3967fb9c72c3db15e734521` | 18,734 | 424 |

Canonical JSON identities under `HS-CANON-JSON-1` recomputed from those exact bytes:

- controlled-vocabulary registry: `f234f9c77eccc1d39a3d2be456eda37f14837a5a417852c3e9e5e7a10412f929`, 141,025 canonical bytes;
- governance-policy registry: `b166993503bac558b68b4018a676e0ae436ad99a573b9d3ab7ceae6188b60497`, 84,239 canonical bytes;
- probe coverage matrix: `d298e9b250848465271d000c1b6708d9430882a9c89004e98c0c3d4330afca9c`, 862,479 canonical bytes;
- design extraction profile: `73938f7beb50e40dc72dcd9d55cad5967916b9514aa44ddd0176ecb9769f1934`, 1,010,121 canonical bytes;
- contradiction rules: `24bcd39d51d33a8c614907c713899bd3434f5ec0769f48dd184610c6d28b9b8b`, 15,323 canonical bytes.

The exact Compliance-reviewed v0.3 artifacts remain unchanged:

- `docs/HYBRID_OPERATING_MODEL_DOMAIN_CONTRACT.md`: `373a93f60fd6a7afcc4cc0004d3082848887ede00ccb848f07d37b2bc51707e2`, 45,726 bytes, 734 lines;
- `docs/HYBRID_OPERATING_MODEL_IMPLEMENTATION_PLAN.md`: `52146f12f5c986bf8d15722b3834a701297d0bde366e62c7d556f5749192b3ec`, 25,209 bytes, 301 lines.

All committed design blobs are LF-only; exact committed git-blob checks found zero CR bytes.

## 3. Candidate changes

### 3.1 Controlled-vocabulary registry v2

The registry is now `HS-VOCAB-REG-2026-12-18.v2`, superseding v1. It contains 46 controlled types and 435 controlled values. It adds controlled logical vocabularies for canonical subject kind, actor kind, source entity kind, artifact fact-use key, and relationship-evidence status, and extends relationship/direction/ownership/review-authority vocabularies needed by the successor upstream design. It also introduces `legacyVocabularyMappings` (`HS-LEGACY-VOCAB-MAP-1`) with an explicit schema-native enumeration boundary for lossless legacy adaptation rather than silently redefining legacy raw values.

### 3.2 Governance-policy registry v2

The governance registry is now `HS-GOV-POLICY-REG-2026-12-18.v2`, with artifact matrix `HS-ARTIFACT-MATRIX-2` and access policy `G1-ACCESS-2026-12-18.v3`. It carries the expanded fact-use/artifact/adaptation population needed for subject, dimension, packaging-boundary, and access-policy evaluation exactness.

### 3.3 Canonical grammar contract v0.4

The grammar contract introduces successor identity grammar `HS-ID-SUCC-1` with exact `CanonicalObjectIdentityV2`, `SourceObjectRefV2`, `ImmutableArtifactRefV2`, and `ReviewArtifactRefV2` forms. It replaces raw business-meaning unions with controlled logical types, replaces bare derivation-policy version references with typed `derivationPolicyUse: GovernancePolicyUse`, and introduces asserted-evidence object `HS-REL-EVIDENCE-1`. Legacy v0.3 reference forms are restricted to explicit adaptation boundaries instead of being treated as successor forms.

### 3.4 Source/entity/resolver v0.5 revisions

The source, entity, and resolver contracts are repinned to the exact v2 registries and v0.4 grammar. The entity contract adds controlled vocabulary-use fields for `PartyCapacityAssignment` and `PartyRoleOccupancy`; source and resolver successor references, correction-chain identity, derivation-policy use, relationship evidence, and access/artifact policy use are aligned to the same controlled grammar.

### 3.5 Acceptance-probe contract v1.1 and matrix v9

The acceptance contract is now `HS-PROBE-CONTRACT-2026-12-18.v1.1`. It adds four upstream-design probe families:

- `G1-CANONICAL-OBJECT-SUCCESSION-CONGRUENCE`
- `G1-CONTROLLED-VOCABULARY-USE-CONGRUENCE`
- `G1-RELATIONSHIP-EVIDENCE-DERIVATION-LINEAGE`
- `G1-ACCESS-ARTIFACT-POLICY-BOUNDARY-EXACTNESS`

The matrix is now `HS-PROBE-COVERAGE-2026-12-18.v9` under unchanged schema `HS-PROBE-COVERAGE-SCHEMA-3`; rows use `HS-FIXTURE-CASE-2026-12-18.v9`. It contains 52 probe IDs, 118 rows, 52 positive controls, 66 negative controls, and 1,280 requirement coverage bindings. Each of the four new upstream-design probe families has one positive and one negative row.

### 3.6 Extraction profile v5

The extraction profile is now `HS-DESIGN-EXTRACT-PROFILE-2026-12-18.v5`. It contains 1,808 inventory entries, including 86 new acceptance-contract entries. All 1,730 v4 inventory IDs are either preserved or explicitly tombstoned: 1,715 are preserved and 15 are retired. Fourteen `HSREQ` tombstones state that there is no semantic successor in the repinned inventory; the versioned canonical heading `HS-ARTIFACT-MATRIX-1` is retired with exact successor `HS-ARTIFACT-MATRIX-2`.

## 4. Validation results

Before commit, the candidate validator completed **50/50 hard checks PASS, 0 failures**. The only warning is the intentionally preserved extraction-scope limitation: the inventory remains bootstrap Markdown structural coverage, not a claim of complete semantic prose coverage.

Validation included, among other checks:

- exact LF and canonical JSON digest recomputation for matrix, extraction profile, contradiction rules, and acceptance contract;
- all 118 row fixture-specification digest recomputations;
- canonical ordering and duplicate-freedom of logical arrays;
- artifact/policy reference closure;
- schema-3 exact row member shape;
- requirement-binding resolution, class congruence, and probe-section population exactness;
- tier necessity, operation/environment/audit applicability, and nullability congruence;
- inventory cardinality, unique stable IDs, byte ranges, extracted-byte hashes, byte/line congruence, and direct-reference integrity;
- v4-to-v5 preservation/tombstone exactness;
- contradiction controlled vocabulary closure;
- exact upstream artifact pins and LF bytes;
- exact v0.3 domain/plan preservation;
- presence of the coordinated DS5/DS4 probe headings;
- exact self-version and catalog-version congruence.

Additional candidate validation before commit:

- `git diff --check`: PASS;
- `npm run scan:secrets`: PASS — 2,315 tracked files inspected;
- `npm run scan:host-paths`: PASS — 2,315 tracked files inspected;
- `npm run typecheck`: PASS — `tsc --noEmit` exited 0.

Post-commit exact git-blob verification reproduced every digest in section 2 and found zero CR bytes in the committed design blobs.

## 5. Frozen-surface and integration separation

The exact design commit touches only these nine `docs/HYBRID_OPERATING_MODEL_*` files:

- `HYBRID_OPERATING_MODEL_ACCEPTANCE_PROBE_CONTRACT.md`
- `HYBRID_OPERATING_MODEL_CANONICAL_GRAMMAR_CONTRACT.md`
- `HYBRID_OPERATING_MODEL_CONTROLLED_VOCABULARY_REGISTRY.json`
- `HYBRID_OPERATING_MODEL_DESIGN_EXTRACTION_PROFILE.json`
- `HYBRID_OPERATING_MODEL_ENTITY_CONTRACT.md`
- `HYBRID_OPERATING_MODEL_GOVERNANCE_POLICY_REGISTRY.json`
- `HYBRID_OPERATING_MODEL_PROBE_COVERAGE_MATRIX.json`
- `HYBRID_OPERATING_MODEL_SNAPSHOT_RESOLVER_CONTRACT.md`
- `HYBRID_OPERATING_MODEL_SOURCE_CONTRACT.md`

It touches zero files under `app/`, `lib/`, `db/`, `tests/`, `scripts/`, `docs/evidence/`, `legal-package/`, `package.json`, `package-lock.json`, or `.github/`. It does not modify the contradiction-rules artifact. The integration publication is lane-evidence-only.

## 6. Explicit non-closure and review request

This evidence does not claim that DS4-R1 through DS4-R4 are closed. It queues a candidate that is responsive to the coordinated successor scope and preserves the DS5/v1.0 machinery. Fresh review is required for:

1. QA exact-hash machine-consumability review of commit `62cbc848c892d1082d0cb516c0e683657cac4352` and the exact artifact identities in section 2;
2. Compliance canon review of whether the upstream design revisions satisfy DS4-R1 through DS4-R4 and whether the four new probe families are sufficient;
3. CTO/architecture disposition before any implementation, probe harness, extractor implementation, or batch landing.

The extraction profile remains an explicit bootstrap structural inventory. It is not a silent claim of complete semantic traceability to every prose requirement. The candidate does not execute a probe harness and does not validate real evidence envelopes.
