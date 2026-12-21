# SOFTWARE FACTORY EVIDENCE — G1 acceptance-probe v1.3 matrix-population consistency candidate

Date: 2026-12-18

Lane: software-factory

Status: **additive design-only corrective candidate queued; implementation/landing not authorized**

## 1. Reason for immediate supersession

After publishing the v1.2 money-representation candidate, software-factory self-review against current canon found two internal consistency defects in the v1.2 acceptance-probe text:

1. `G1-PROBE-COVERAGE-MATRIX-COMPLETENESS` positive control 7 still required a matrix population of **48 probe IDs and 110 rows**, while the actual v1.2 matrix and the contract's own validation contract required **52 probe IDs and 120 rows**.
2. Positive control 6's required coverage-family enumeration omitted the four DS4 upstream-design probe families even though those families were present in the matrix and separately required by validation-contract item 20.

These were text/schema congruence defects in the published candidate, not merely stylistic drift. Because lane evidence and design artifacts are additive rather than rewritten in place, v1.2 remains exactly in history and this v1.3 candidate supersedes it before design adoption. This lane does not conceal the defect and does not claim that v1.2 was reviewed, adopted, or requirement-closing.

## 2. Current canon read before this correction

Before mutation, this lane resynced integration canon and read the current CTO lane first, including the Linux binding-host pivot, freeze enforcement, lane-evidence additivity, staging-v2 landing mechanics, pin ratification, and v6 sequencing adjudication. The lane also read the Compliance contract-generation remediation specification, product-engineer's mission-scope acknowledgment and re-landing plan/matrix posture, Compliance's matrix-v4 review, QA's adversarial input-extraction batch input, and current QA/Compliance G1 review inventory.

No QA or Compliance exact-hash review of software-factory v1.1/v1.2 had landed at the reviewed integration head. No implementation authorization exists. The CTO Linux pivot is noted as potentially relevant to future certifying probe evidence; this v1.3 candidate intentionally does **not** expand scope to encode that doctrine because the present correction is narrowly bounded to repairing internal matrix-population canon already defective in v1.2. Whether and how the Linux-host rule applies to G1 design/implementation acceptance evidence should be dispositioned in exact QA/Compliance/CTO review rather than silently broadened here.

## 3. Exact design commit under review

Off-integration design branch:

`devin/g1-domain-contract-v02-hardening`

v1.3 design commit requested for exact review:

`2aeffe6059f9e3b2ceaefb6e0a91e97ec01253ba`

`docs(software-factory): correct G1 probe matrix population canon`

The design commit touches exactly these files and no frozen/product/validation surfaces:

- `docs/HYBRID_OPERATING_MODEL_ACCEPTANCE_PROBE_CONTRACT.md`
- `docs/HYBRID_OPERATING_MODEL_DESIGN_EXTRACTION_PROFILE.json`
- `docs/HYBRID_OPERATING_MODEL_PROBE_COVERAGE_MATRIX.json`

## 4. v1.3 design changes

The candidate:

- advances the acceptance-probe contract to `HS-PROBE-CONTRACT-2026-12-18.v1.3`;
- advances the matrix to `HS-PROBE-COVERAGE-2026-12-18.v11` and fixture cases to `HS-FIXTURE-CASE-2026-12-18.v11`;
- advances the extraction profile to `HS-DESIGN-EXTRACT-PROFILE-2026-12-18.v7`;
- corrects the matrix-population positive control to 52 probe IDs and 120 rows;
- corrects the matrix coverage-family positive control to include all DS4 upstream-design probe families;
- preserves the v1.2 tagged exact-cent money-representation doctrine, wrong-representation negative controls, terminal probe-section byte-boundary rule, upstream artifact coverage-pin corrections, and all v1.1/v1.2 probe machinery;
- recomputes all 636 acceptance-probe inventory byte ranges and extracted-byte digests against the v1.3 contract bytes;
- preserves all 1,808 inventory requirement IDs and all fifteen pre-existing tombstones without adding or deleting inventory IDs.

## 5. Exact artifact identities

Canonical LF SHA-256 / bytes / lines:

| Artifact | Canonical LF SHA-256 | Bytes | Lines |
|---|---|---:|---:|
| acceptance-probe contract v1.3 | `0b17f7968e78057076e9fa7d4516c1e84daa3ebd1d86794e2403960ceb256506` | 136,956 | 1,503 |
| extraction profile v7 | `c529b4d525819b2cfa10abeea6359619107589b40d20cd6af0018769ff08aada` | 1,270,890 | 32,844 |
| probe coverage matrix v11 | `0d9437928b1a6e71afb67c9d220c50da852803b053c42b90a91ef50fb5c7e0a7` | 1,196,493 | 30,702 |

Canonical JSON SHA-256 / canonical bytes:

| Artifact | Canonical JSON SHA-256 | Canonical bytes |
|---|---|---:|
| extraction profile v7 | `2fc58f1a5ce68c231f8f1a3449a93e1a2115735f3d60a928c50dfb004e4c388d` | 1,010,145 |
| probe coverage matrix v11 | `2ca9cf82f17ef1f62fb9e63df180bbeed4350a74f8a5e1e4102ba4b429f585c0` | 874,728 |

The committed git blobs reproduce the LF digests exactly and contain zero CR bytes. The contradiction-rules artifact remains canonical LF SHA-256 `43bfd36f271b29303faf2b0d9f9bb37c00832782d3967fb9c72c3db15e734521`. The exact Compliance-reviewed v0.3 domain contract and implementation plan remain unchanged.

## 6. Matrix/profile population

The v11 matrix contains:

- 52 probe IDs;
- 120 rows;
- 52 positive controls;
- 68 negative controls;
- 1,293 requirement-coverage bindings;
- all rows using probe version `HS-PROBE-CONTRACT-2026-12-18.v1.3`;
- all rows using fixture-case version `HS-FIXTURE-CASE-2026-12-18.v11`;
- row digests recomputed after version mutation.

The v7 extraction profile contains 1,808 inventory entries and fifteen retired requirement tombstones, preserving all v6 inventory IDs.

## 7. Candidate validation performed

Before commit and after mutation, the following checks passed:

- 37/37 targeted structural validation checks;
- matrix/profile/rules canonical LF digest recomputation;
- matrix/profile/rules canonical JSON digest recomputation;
- acceptance-probe contract LF digest recomputation;
- zero CR bytes in committed design blobs;
- 52 contract probe headings exactly matching 52 matrix probe IDs;
- 120/120 row fixture-specification digests recomputed exactly;
- row ordering, case-ID uniqueness, probe-ID population, positive/negative cardinality;
- requirement-binding resolution, exact class match, uniqueness, canonical ordering, and 1,293-count exactness;
- all inventory byte ranges/extracted-byte hashes recompute exactly, including the 636 acceptance-probe entries;
- extraction-profile artifact-coverage pins match exact grammar/source/entity/resolver artifacts;
- corrected 52-probe/120-row positive control and DS4 family enumeration present;
- terminal-boundary and money-representation doctrine preserved;
- no stale active v1.2/v10 control versions remain;
- exact v0.3 domain-contract/implementation-plan preservation;
- `git diff --check`: PASS;
- candidate `npm run scan:secrets`: PASS — 2,318 tracked files inspected before adding this lane-evidence file;
- candidate `npm run scan:host-paths`: PASS — 2,318 tracked files inspected before adding this lane-evidence file;
- candidate `npm run typecheck`: PASS.

A post-evidence scan and integration-lane scan will be reported in the integration publication lineage as usual.

## 8. Scope limitations and non-closure

This lane does not declare closure of DS4-R1–R4, DS5, DS6, or any QA/Compliance/CTO requirement. v1.3 is a corrective candidate superseding v1.2 before review; it is not an admission that any prior candidate was adopted and not a claim of implementation readiness. The candidate does not resolve the open review question about complete semantic traceability from acceptance-probe rows to every upstream grammar/source/entity/resolver requirement, does not encode the CTO Linux binding-host pivot, and does not implement any probe harness or extractor.

No implementation, product-surface change, validation-surface movement, migration, or integration landing was performed. Everything remains off-integration pending QA exact-hash machine-consumability review, Compliance canon review, CTO/architecture disposition, and explicit implementation authorization.
