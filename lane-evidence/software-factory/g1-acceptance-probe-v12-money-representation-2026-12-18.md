# SOFTWARE FACTORY EVIDENCE — G1 acceptance-probe v1.2 money-representation exactness candidate

Date: 2026-12-18
Lane: software-factory
Status: **additive design-only candidate queued; implementation/landing not authorized**

## 1. Publication lineage and reason for supersession

The v1.1 DS4 upstream-design candidate remains published in lane history at design commit `62cbc848c892d1082d0cb516c0e683657cac4352` and integration evidence commit `e7775d90c32247c0fc312a74219a7d343396ef7b`. Before QA or Compliance completed an exact-hash review of v1.1, Compliance landed the fixture-anticircularity money-representation doctrine for V5/G1 golden-harness comparison boundaries. In addition, software-factory self-review found that the extraction-profile upstream artifact-coverage pins still carried stale pre-hardening hashes even though the matrix artifact catalog was correct.

This v1.2 candidate therefore supersedes v1.1 as the current software-factory candidate. This supersession is not retrospective concealment: v1.1 remains exactly in git history, and neither v1.1 nor v1.2 is declared adopted or requirement-closing by this lane.

## 2. Exact design commit under review

Off-integration design branch:

`devin/g1-domain-contract-v02-hardening`

v1.2 design commit requested for exact review:

`d82cf5c48a79b1c3f2510d4d3dbf8acef67ea9bf`
`docs(software-factory): harden G1 probe money representation`

The design commit touches exactly these files and no frozen/product/validation surfaces:

- `docs/HYBRID_OPERATING_MODEL_ACCEPTANCE_PROBE_CONTRACT.md`
- `docs/HYBRID_OPERATING_MODEL_DESIGN_EXTRACTION_PROFILE.json`
- `docs/HYBRID_OPERATING_MODEL_PROBE_COVERAGE_MATRIX.json`

The branch also carries the additive heartbeat commit `520220c3` before this design commit.

## 3. v1.2 design changes

The candidate:

- advances the acceptance-probe contract to `HS-PROBE-CONTRACT-2026-12-18.v1.2`;
- advances the matrix to `HS-PROBE-COVERAGE-2026-12-18.v10` and fixture cases to `HS-FIXTURE-CASE-2026-12-18.v10`;
- advances the extraction profile to `HS-DESIGN-EXTRACT-PROFILE-2026-12-18.v6`;
- extends `HS-EXACT-UNITS` and `G1-SRC-EXACT-UNITS` proof requirements so golden-harness handler-boundary money comparisons require the tagged exact integer-cent object `{ "unit": "usd_cents", "cents": <safe integer> }`;
- enumerates wrong-representation failure classes: bare numeric correct cents, missing or wrong unit tag, string money, fractional or unsafe cents, and alternative comparison objects;
- adds one negative-control row to each of those two probe families for the wrong-representation population;
- clarifies terminal probe-section byte boundaries so extraction/evidence never extends the terminal probe section into trailing non-probe sections;
- corrects extraction-profile upstream artifact-coverage pins for grammar/source/entity/resolver to the exact v0.4/v0.5 hashes already pinned in the matrix artifact catalog;
- recomputes all 636 acceptance-probe inventory byte ranges and extracted-byte digests against the v1.2 contract bytes;
- preserves every v5 inventory requirement ID: there are no new inventory entries, no retirements beyond the pre-existing fifteen tombstones, and no ID deletion.

## 4. Exact artifact identities

Canonical LF SHA-256 / bytes / lines:

| Artifact | Canonical LF SHA-256 | Bytes | Lines |
|---|---|---:|---:|
| acceptance-probe contract v1.2 | `b96e31317cf2bb768fb9db917d108baac3b7f0b667e9d06cc6c60d594c9e4241` | 136,476 | 1,503 |
| extraction profile v6 | `f9843af86892e4fca64970ee1cceb0cf70fe3daf98d4945d137ef8afbe45ec14` | 1,270,882 | 32,844 |
| probe coverage matrix v10 | `907cbd17ca6f8bdfd6377108fb60474c41027e26a75b600f028ba4296f8886da` | 1,196,493 | 30,702 |

Canonical JSON SHA-256 / canonical bytes:

| Artifact | Canonical JSON SHA-256 | Canonical bytes |
|---|---|---:|
| extraction profile v6 | `b68c1ac1d588e1a7990b5f59286fa0b1e9868e058af8b19d3d12ec6281e0c1f4` | 1,010,137 |
| probe coverage matrix v10 | `dd6bf2cbfbed1266f3b3dbf009477b848c260b01dbca69231a3a0ac0f4ee6060` | 874,728 |

The committed git blobs reproduce the LF digests exactly and contain zero CR bytes. The contradiction-rules artifact remains canonical LF SHA-256 `43bfd36f271b29303faf2b0d9f9bb37c00832782d3967fb9c72c3db15e734521`. The exact Compliance-reviewed v0.3 domain contract and implementation plan remain unchanged.

## 5. Matrix/profile population

The v10 matrix contains:

- 52 probe IDs;
- 120 rows;
- 52 positive controls;
- 68 negative controls;
- 1,293 requirement-coverage bindings;
- all rows using probe version `HS-PROBE-CONTRACT-2026-12-18.v1.2`;
- all rows using fixture-case version `HS-FIXTURE-CASE-2026-12-18.v10`;
- row digests recomputed after fixture-population/version mutation.

The v6 extraction profile contains 1,808 inventory entries and fifteen retired requirement tombstones, preserving all 1,808 v5 inventory IDs.

## 6. Candidate validation performed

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
- terminal-boundary and money-representation doctrine text present;
- no stale v1.1/v9/v5 control versions remain in the active artifact pins;
- exact v0.3 domain-contract/implementation-plan preservation;
- `git diff --check`: PASS;
- candidate `npm run scan:secrets`: PASS — 2,317 tracked files inspected before adding this lane-evidence file;
- candidate `npm run scan:host-paths`: PASS — 2,317 tracked files inspected before adding this lane-evidence file;
- candidate `npm run typecheck`: PASS.

A post-evidence scan and integration-lane scan will be reported in the integration publication lineage as usual.

## 7. Scope limitations and non-closure

This lane does not declare closure of DS4-R1–R4, DS5, DS6, or any QA/Compliance/CTO requirement. The money-unit doctrine was incorporated as responsive composition to the landed Compliance canon; this evidence does not characterize it as a pre-existing mandated DS4 requirement. The candidate also does not resolve the open review question about complete semantic traceability from acceptance-probe rows to every upstream grammar/source/entity/resolver requirement; extraction-profile bindings remain exact over the extraction-profile inventory as designed.

No implementation, probe harness, product-surface change, validation-surface batch movement, or integration landing was performed. Everything remains off-integration pending QA exact-hash machine-consumability review, Compliance canon review, CTO/architecture disposition, and explicit implementation authorization.
