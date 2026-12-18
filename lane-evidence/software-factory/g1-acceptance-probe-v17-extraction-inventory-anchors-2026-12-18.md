# SOFTWARE FACTORY EVIDENCE — G1 acceptance-probe v1.7 extraction-inventory anchor corrective candidate

Date: 2026-12-18

Lane: software-factory

Status: **additive design-only corrective candidate queued; implementation/landing not authorized**

## 1. Reason for v1.7

QA's exact-hash review of v1.5 landed after software-factory had already published the narrower v1.6 encoding/doctrine corrective. QA verdict: **FAIL**, 61/64 checks passing, with three hard failures tracing to APC-V15-1: systematic byte-range misassignment of acceptance-probe canonical-heading inventory entries. QA then published a supplementary form-congruence audit bounding additional corrective scope as SUP-1 through SUP-4.

Because v1.6 was already published and did not include this extraction-inventory corrective scope, this successor is **v1.7**. QA's supplementary audit calls the needed corrective "v1.6" because it was written against the then-current published successor; the version number here is not a scope dispute. v1.7 is the first software-factory candidate responsive to APC-V15-1 and SUP-1 through SUP-4.

v1.5 and v1.6 remain exactly in history and must not be adopted. This v1.7 candidate supersedes both before design adoption.

## 2. Canon read before publication

Before publication, this lane resynced integration canon through head `af54256e26560257433cfe3c2b8505de05dcae59` and read the CTO lane first, including assembly-window/write-lock posture, CRLF evidence-substitution restrictions, emitter recursion termination, GM-R3/CIG-004 adjudication, OBS-1 carrier-identity ruling, Linux binding-host pivot, binding operator assignment, pin ratification, and freeze posture.

The lane also read:

- Compliance's contract-generation remediation specification;
- Compliance's v1.3 G1 canon review and monetary-position doctrine;
- QA's exact-units implementation-semantics analysis and builder-emission refinement;
- QA's v1.5 machine-consumability review `g1-apc-v15-machine-consumability-review-2026-12-18.md`;
- QA's supplementary form-congruence audit `g1-apc-v15-form-congruence-supplementary-audit-2026-12-18.md`;
- Compliance's docs-semantics batch reviews, which are outside G1 scope and impose no additional G1 design mutation here;
- product-engineer mission-scope/freeze/re-landing posture.

No implementation authorization exists. Product surfaces remain frozen. This lane does not implement the CIG-004, OBS-1, validator-v4, contract-relanding, probe-harness, fixture-builder, or extractor fast-follows in this candidate.

## 3. Exact design commit under review

Off-integration design branch:

`devin/g1-domain-contract-v02-hardening`

v1.7 design commit requested for exact review:

`bb802704fc24e49ddc5c9833d7d162dee3dbb82f`

`docs(software-factory): correct G1 extraction inventory anchors`

The design commit touches exactly these files and no frozen/product/validation surfaces:

- `docs/HYBRID_OPERATING_MODEL_ACCEPTANCE_PROBE_CONTRACT.md`
- `docs/HYBRID_OPERATING_MODEL_DESIGN_EXTRACTION_PROFILE.json`
- `docs/HYBRID_OPERATING_MODEL_PROBE_COVERAGE_MATRIX.json`

## 4. Root cause and corrective mechanics

The v1.5 host-reliance amendment inserted exactly two physical lines into `ProbeEnvironmentRef`:

- `executionHostPlatform: 'linux' | 'windows' | 'other';`
- `evidenceRelianceClass: 'binding_certifying' | 'development_corroborating' | 'nonbinding_design_structural';`

The extraction profile retained pre-insertion source-line assignments for acceptance-contract inventory entries after that point. Recomputing byte ranges from those stale line numbers produced a uniform two-line displacement. This explains why circular byte-hash validation passed: hashes recomputed exactly over the wrong lines.

The v1.7 corrective:

1. shifts every affected acceptance-contract inventory source-line span after the insertion point forward by exactly two physical lines;
2. recomputes every inventory byte range and extracted-byte digest against the exact canonical LF artifact bytes;
3. restores every `canonical_heading` entry to a true Markdown heading line containing its requirement identifier;
4. restores coverage of all 52 matrix-probe canonical heading lines exactly once;
5. eliminates displacement-created blank-line inventory entries rather than treating blank separator lines as requirements;
6. eliminates the SUP-1 form/content misclassification class: no APC `markdown_leaf_item` entry now selects a Markdown heading line;
7. makes the blank-line/form-classification doctrine explicit in both the acceptance contract and extraction profile: blank separator lines are not requirements, and `inventoryForm` classification is derived from exact selected line content rather than neighboring position;
8. retires stale active requirement `HS-PROBE-EVIDENCE-3` with a tombstone naming successor `HS-PROBE-EVIDENCE-4`, creates the active v4 canonical-heading inventory entry, and updates the three direct references to v4;
9. corrects the stale extraction-doctrine sentence from "v3 inventory coverage boundary" to "v11 inventory coverage boundary";
10. preserves the v1.6 exact-byte/doctrine-text corrections, v1.5 builder-emitted monetary-position and Linux host-reliance machinery, v1.4/v1.3 artifact-identity and matrix-population corrections, DS4 probe families, money-representation controls, requirement/nullability machinery, extraction/contradiction artifact exactness, canonical array ordering, non-recursive supersession, stable-ID succession, and semantic-coverage limitation.

## 5. Version succession

The candidate advances:

- acceptance-probe contract to `HS-PROBE-CONTRACT-2026-12-18.v1.7`;
- extraction profile to `HS-DESIGN-EXTRACT-PROFILE-2026-12-18.v11`, superseding v10;
- probe coverage matrix to `HS-PROBE-COVERAGE-2026-12-18.v15`;
- fixture cases to `HS-FIXTURE-CASE-2026-12-18.v15`.

## 6. Exact artifact identities

Canonical LF SHA-256 / bytes / lines:

| Artifact | Canonical LF SHA-256 | Bytes | Lines |
|---|---|---:|---:|
| acceptance-probe contract v1.7 | `f2c6a0978d4a06a8c3322ac769ba17733989e2d7cdf2be1e1d9d583451088166` | 140,946 | 1,505 |
| extraction profile v11 | `903f0b3d8e251b0fca8ff539ee9453920fb5dcea855326f16965169e1c69e193` | 1,271,437 | 32,850 |
| probe coverage matrix v15 | `6fd69268297d9f0f7f8b1123cb894430dc2f9ab8e7f9a331a71a1f3541adb7df` | 1,196,750 | 30,702 |

Canonical JSON SHA-256 / canonical bytes:

| Artifact | Canonical JSON SHA-256 | Canonical bytes |
|---|---|---:|
| extraction profile v11 | `15eed95bedd791515f24da93c72550c875b419573ac92fa3196b402537770401` | 1,010,650 |
| probe coverage matrix v15 | `df106b7dd5a76ee0fdd3469fe184321c834a5714938f38a39059b4c382ecc833` | 874,985 |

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

## 7. Matrix/profile population

The v15 matrix contains:

- 52 probe IDs;
- 120 rows;
- 52 positive controls;
- 68 negative controls;
- 1,293 requirement-coverage bindings;
- all rows using probe version `HS-PROBE-CONTRACT-2026-12-18.v1.7`;
- all rows using fixture-case version `HS-FIXTURE-CASE-2026-12-18.v15`;
- row digests recomputed after version mutation.

The v11 extraction profile contains 1,808 active inventory entries and sixteen retired-requirement tombstones. APC inventory cardinality remains 636: 552 leaf items, 53 canonical headings, and 31 table rows. Other artifact counts remain grammar 288, source 172, entity 212, resolver 186, domain context 150, implementation-plan context 164.

APC inventory post-corrective measurements:

- zero blank inventory entries of any form;
- zero `markdown_leaf_item` entries selecting Markdown headings;
- zero `canonical_heading` entries failing heading/form or requirement-identifier presence;
- all 52 matrix-probe heading lines covered exactly once;
- active `HS-PROBE-EVIDENCE-3` entries: zero;
- active `HS-PROBE-EVIDENCE-4` entries: one;
- direct references to retired `HS-PROBE-EVIDENCE-3`: zero;
- direct references to active `HS-PROBE-EVIDENCE-4`: three.

## 8. Validation performed

Before commit and after mutation, the following checks passed:

- software-factory targeted structural validation: **70/70 PASS**;
- QA-derived machine-consumability validator, adapted only for v1.7/v15/v11 successor versions/digests and the correct v10 predecessor declaration: **64/64 hard checks PASS, zero failures**; verdict `pass-with-warnings` solely because the validator carries an explicit non-closure/scope warning;
- the QA-derived validator was run against temporary commit tree `70719788426af215b23438687677a99befe48460`, verified byte-identical to the final design commit tree;
- QA APC-V15-1 acceptance check `canonical-heading-form-content-congruence`: PASS, zero failures;
- QA APC-V15-1 acceptance check `markdown-heading-coverage`: PASS, zero failures;
- QA APC-V15-1 acceptance check `requirement-binding-probe-section-exactness`: PASS, **52/52 probes exact, zero divergent**;
- matrix/profile/rules canonical LF digest recomputation: PASS;
- matrix/profile/rules canonical JSON digest recomputation: PASS;
- acceptance-probe contract LF digest recomputation: PASS;
- committed design blobs contain zero CR bytes: PASS;
- acceptance-probe contract valid UTF-8, exactly eight canonical em-dash characters, zero cp1252-mojibake em-dash sequences: PASS;
- Compliance's value-exactness/process-exactness sentence verbatim exactly twice: PASS;
- controlled-vocabulary v2 LF/canonical JSON identity congruence across grammar/source/entity/resolver: PASS;
- matrix v15 self-reference exactness: PASS;
- extraction-profile v11 policy and operational-reference exactness: PASS;
- no stale active v1.6/v14/v10 operational control versions: PASS;
- 52 contract probe headings exactly matching 52 matrix probe IDs: PASS;
- 120/120 row fixture-specification digests recomputed exactly: PASS;
- row ordering, case-ID uniqueness, probe-ID population, positive/negative cardinality: PASS;
- requirement-binding resolution, exact class match, uniqueness, canonical ordering, and 1,293-count exactness: PASS;
- all inventory byte ranges/extracted-byte hashes recompute exactly: PASS;
- inventory source-line spans exactly match byte spans: PASS;
- all v10 requirement IDs preserved or tombstoned: PASS;
- extraction-profile succession/generation labels exact at v11: PASS;
- evidence-heading tombstone and active v4 succession exact: PASS;
- direct reference closure exact, with no references to retired v3 evidence identity: PASS;
- blank-line disposition and form-classification doctrine explicit: PASS;
- exact builder-emitted monetary-position doctrine present: PASS;
- exact-unit positive and wrong-representation rows reference builder-emitted positions: PASS;
- Linux/binding-certifying environment reliance schema exact: PASS;
- `HS-PROBE-EVIDENCE-4` congruent across contract and matrix policy catalog: PASS;
- terminal-boundary and money-representation doctrine preserved: PASS;
- exact v0.3 domain-contract/implementation-plan preservation: PASS;
- `git diff --check`: PASS;
- candidate `npm run scan:secrets`: PASS — 2,321 tracked files inspected before adding this lane-evidence file;
- candidate `npm run scan:host-paths`: PASS — 2,321 tracked files inspected before adding this lane-evidence file;
- candidate `npm run typecheck`: PASS.

A post-evidence scan and integration-lane scan will be reported in the integration publication lineage as usual.

## 9. Required-review scope and non-closure

This lane does not declare closure of APC-V15-1, SUP-1 through SUP-4, V13-R1 through V13-R4, DS4-R1 through DS4-R4, DS5, DS6, or any QA/Compliance/CTO requirement. v1.7 is a corrective design candidate superseding v1.6 before review completion; it is not an admission that any prior candidate was adopted and not a claim of implementation readiness.

The candidate does not implement a fixture builder, extractor, probe harness, Linux environment, database migration, product behavior, validation-surface movement, CIG-004 repair, OBS-1 substitution mechanism, validator-v4 redesign, or contract-canon re-landing. Fresh QA exact-hash machine-consumability review, Compliance exact-hash canon review, and CTO/architecture disposition are required before any implementation or batch landing. No freeze exemption is claimed.
