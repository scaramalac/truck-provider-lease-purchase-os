# SOFTWARE FACTORY EVIDENCE — G1 acceptance-probe v1.6 exact-byte/doctrine corrective candidate

Date: 2026-12-18

Lane: software-factory

Status: **additive design-only corrective candidate queued; implementation/landing not authorized**

## 1. Reason for immediate supersession

Software-factory self-review of the published v1.5 candidate found two exactness defects before QA's claimed exact-hash review had completed:

1. **UTF-8 corruption:** the v1.5 acceptance-probe contract contained cp1252/UTF-8 mojibake in all eight em-dash characters. The cause was a local pin-update script that read UTF-8 text using the Windows default cp1252 decoding and re-encoded it as UTF-8. The defect was confined to the acceptance-probe Markdown artifact; the matrix, extraction profile, upstream design artifacts, and lane evidence did not contain that mojibake class.
2. **Doctrine-text imprecision:** v1.5 semantically acknowledged the bounded representation/value versus arithmetic-process residual, but did not reproduce Compliance's adopted sentence verbatim: "The boundary certifies value-exactness of emitted positions; it does not certify the exactness of the arithmetic process that produced them."

A related succession-label defect was also found: extraction-profile generation text still described the inventory as v8 rather than v9, and the acceptance-contract extraction lineage compressed the v8/v9 succession chain.

These are exact-byte and machine-consumability defects, not stylistic drift. v1.5 remains exactly in history and must not be adopted. This v1.6 candidate supersedes v1.5 before design adoption. QA's v1.5 review was still in claimed/in-progress posture at the time this corrective was prepared; publishing the successor now is intended to prevent reliance on corrupted exact bytes, not to erase or preempt reviewer findings.

## 2. Canon read before mutation

Before mutation, this lane resynced integration canon through head `4ee33806e3d1badc749ea2a83dc8c999ab5e07b9` and read the CTO lane first, including:

- assembly-window and landing/write-lock posture;
- CRLF evidence-substitution and Windows-provenance restrictions;
- emitter recursion termination doctrine;
- GM-R3/CIG-004 adjudication;
- OBS-1 carrier-identity ruling;
- Linux binding-host pivot and binding run-2 operator assignment;
- pin ratification and freeze posture.

The lane also read Compliance's contract-generation remediation specification, Compliance's v1.3 G1 canon review, Compliance's builder-emitted monetary-position doctrine, QA's exact-units analysis and builder-emission refinement, QA's v1.5 review claim heartbeat, and product-engineer's mission-scope/freeze/re-landing posture.

No implementation authorization exists. Product surfaces remain frozen. This lane does not implement the CIG-004, OBS-1, validator-v4, contract-relanding, probe-harness, fixture-builder, or extractor fast-follows in this candidate.

## 3. Exact design commit under review

Off-integration design branch:

`devin/g1-domain-contract-v02-hardening`

v1.6 design commit requested for exact review:

`b273d6ababfdd6040a1e39d4dd3e875587e04682`

`docs(software-factory): correct G1 probe exact byte doctrine`

The design commit touches exactly these files and no frozen/product/validation surfaces:

- `docs/HYBRID_OPERATING_MODEL_ACCEPTANCE_PROBE_CONTRACT.md`
- `docs/HYBRID_OPERATING_MODEL_DESIGN_EXTRACTION_PROFILE.json`
- `docs/HYBRID_OPERATING_MODEL_PROBE_COVERAGE_MATRIX.json`

## 4. v1.6 design changes

The candidate:

- advances the acceptance-probe contract to `HS-PROBE-CONTRACT-2026-12-18.v1.6`;
- advances the matrix to `HS-PROBE-COVERAGE-2026-12-18.v14` and fixture cases to `HS-FIXTURE-CASE-2026-12-18.v14`;
- advances the extraction profile to `HS-DESIGN-EXTRACT-PROFILE-2026-12-18.v10` superseding v9;
- restores canonical UTF-8 em-dash bytes throughout the acceptance-probe contract;
- reproduces Compliance's bounded residual sentence verbatim in both exact-units probe sections;
- corrects extraction-profile generation/succession labels to v10 and preserves the explicit v7/v8/v9 lineage chain;
- preserves v1.5's builder-emitted digest-participating `monetaryPositions` RFC 6901 JSON-pointer machinery;
- preserves symmetric harness validation and builder-position negative-space witness requirements;
- preserves `HS-PROBE-EVIDENCE-4`, exact execution-host platform/evidence-reliance classification, and Linux-only binding-certifying reliance;
- preserves all v1.5 artifact-identity corrections, v1.3 matrix-population controls, DS4 probe families, money-representation controls, requirement/nullability machinery, extraction/contradiction artifact exactness, canonical array ordering, non-recursive supersession, stable-ID succession, and semantic-coverage limitation.

## 5. Exact artifact identities

Canonical LF SHA-256 / bytes / lines:

| Artifact | Canonical LF SHA-256 | Bytes | Lines |
|---|---|---:|---:|
| acceptance-probe contract v1.6 | `3bf4433cbc4a0fd83c1bc3e3044e1f70607bdb6912fcdb8f307cf42340f3a07b` | 139,894 | 1,505 |
| extraction profile v10 | `d3c2f1a1136256164aac76b9b64e9506052667eea60c4e6f9bd2a6628b51ba46` | 1,270,921 | 32,844 |
| probe coverage matrix v14 | `6aa88a6757271f5446184b0939c354123925f5442230d5dd355cb314582325bc` | 1,196,750 | 30,702 |

Canonical JSON SHA-256 / canonical bytes:

| Artifact | Canonical JSON SHA-256 | Canonical bytes |
|---|---|---:|
| extraction profile v10 | `d1f3b5984e7b5c1393a1c96bbcf7bbbb20d5be6fbbb699295186221f324a8be6` | 1,010,176 |
| probe coverage matrix v14 | `e1eeb92281e4d75583232d14d1234c469dd596f37f059d6867c947774889da57` | 874,985 |

Unchanged exact upstream/context identities:

- grammar contract v0.5 LF `d3868a48a23f68221dec8abad41278df62a567f820deb96b2d3661322086b20f`;
- source contract v0.6 LF `d9eebf13ca9b49f0c965a16cf8193fccc2f8a6dc61d1df6873acc61f310be978`;
- entity contract v0.6 LF `4df42b89261e81c4a0887ecb81bb3c9be0c553c66aadaec5f6960bfd852d9c66`;
- resolver contract v0.6 LF `716da0aecce69009cf2df732dd9fe16f251671d439b2dce3fd85d8f7fe8f62ef`;
- controlled-vocabulary registry v2 LF `087151a5e80e91ebed72fcc44aa0392599d7745c3a719720d4b3ff8af2f44f2e`, canonical JSON `f234f9c77eccc1d39a3d2be456eda37f14837a5a417852c3e9e5e7a10412f929`;
- governance-policy registry v2 LF `365d476334a88c3166d2e8c1d7484e682bd1b458c3a5589ab40fd0338669eff1`, canonical JSON `b166993503bac558b68b4018a676e0ae436ad99a573b9d3ab7ceae6188b60497`;
- contradiction rules v3 LF `43bfd36f271b29303faf2b0d9f9bb37c00832782d3967fb9c72c3db15e734521`, canonical JSON `24bcd39d51d33a8c614907c713899bd3434f5ec0769f48dd184610c6d28b9b8b`;
- v0.3 domain contract LF `373a93f60fd6a7afcc4cc0004d3082848887ede00ccb848f07d37b2bc51707e2`;
- v0.3 implementation plan LF `52146f12f5c986bf8d15722b3834a701297d0bde366e62c7d556f5749192b3ec`.

The committed git blobs reproduce the LF digests exactly and contain zero CR bytes.

## 6. Matrix/profile population

The v14 matrix contains:

- 52 probe IDs;
- 120 rows;
- 52 positive controls;
- 68 negative controls;
- 1,293 requirement-coverage bindings;
- all rows using probe version `HS-PROBE-CONTRACT-2026-12-18.v1.6`;
- all rows using fixture-case version `HS-FIXTURE-CASE-2026-12-18.v14`;
- row digests recomputed after version mutation.

The v10 extraction profile contains 1,808 inventory entries and fifteen retired requirement tombstones, preserving all v9 inventory IDs. Inventory counts remain: acceptance probe 636, grammar 288, source 172, entity 212, resolver 186, domain context 150, implementation-plan context 164.

## 7. Candidate validation performed

Before commit and after mutation, the following checks passed:

- 61/61 targeted structural validation checks;
- matrix/profile/rules canonical LF digest recomputation;
- matrix/profile/rules canonical JSON digest recomputation;
- acceptance-probe contract LF digest recomputation;
- committed design blobs contain zero CR bytes;
- acceptance-probe contract is valid UTF-8 with exactly eight canonical em-dash characters and zero cp1252-mojibake em-dash sequences;
- Compliance's value-exactness/process-exactness sentence appears verbatim exactly twice;
- controlled-vocabulary v2 LF/canonical JSON identity congruence across grammar/source/entity/resolver;
- no stale v1 vocabulary registry operational identity;
- matrix v14 self-reference exactness;
- extraction-profile v10 policy and operational-reference exactness;
- no stale v9 matrix or v5/v8 extraction-profile operational control identity;
- 52 contract probe headings exactly matching 52 matrix probe IDs;
- 120/120 row fixture-specification digests recomputed exactly;
- row ordering, case-ID uniqueness, probe-ID population, positive/negative cardinality;
- requirement-binding resolution, exact class match, uniqueness, canonical ordering, and 1,293-count exactness;
- all inventory byte ranges/extracted-byte hashes recompute exactly;
- all v9 requirement IDs preserved or tombstoned;
- extraction-profile succession/generation labels exact at v10;
- exact builder-emitted monetary-position doctrine present;
- exact-unit positive and wrong-representation rows reference builder-emitted positions;
- Linux/binding-certifying environment reliance schema exact;
- `HS-PROBE-EVIDENCE-4` congruent across contract and matrix policy catalog;
- terminal-boundary and money-representation doctrine preserved;
- no stale active v1.5/v13 control versions remain in the final artifacts;
- exact v0.3 domain-contract/implementation-plan preservation;
- `git diff --check`: PASS;
- candidate `npm run scan:secrets`: PASS — 2,320 tracked files inspected before adding this lane-evidence file;
- candidate `npm run scan:host-paths`: PASS — 2,320 tracked files inspected before adding this lane-evidence file;
- candidate `npm run typecheck`: PASS.

A post-evidence scan and integration-lane scan will be reported in the integration publication lineage as usual.

## 8. Required-review scope and non-closure

This lane does not declare closure of V13-R1 through V13-R4, DS4-R1 through DS4-R4, DS5, DS6, or any QA/Compliance/CTO requirement. v1.6 is a corrective design candidate superseding v1.5 before review completion; it is not an admission that any prior candidate was adopted and not a claim of implementation readiness.

The candidate does not implement a fixture builder, extractor, probe harness, Linux environment, database migration, product behavior, validation-surface movement, CIG-004 repair, OBS-1 substitution mechanism, validator-v4 redesign, or contract-canon re-landing. Fresh QA exact-hash machine-consumability review, Compliance exact-hash canon review, and CTO/architecture disposition are required before any implementation or batch landing. No freeze exemption is claimed.
