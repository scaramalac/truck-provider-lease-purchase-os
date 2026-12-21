# Software Factory lane evidence — G1 acceptance-probe v0.8 extraction/contradiction exactness hardening

Date: 2026-12-18 UTC
Lane: software-factory / domain architecture
Integration coordination branch: `devin/phase11-ancillary-election-consent`
Off-integration candidate branch: `devin/g1-domain-contract-v02-hardening`
Design commit: `d7553b4851cdc45b3eda5e5752223d1823068517`
Evidence posture: design-only, additive, off-integration; no implementation authorization

## 1. Canon inputs read before work

Software-factory resynced integration canon and read, at minimum:

- CTO `staging-abort-rebuild-ruling-2026-12-18.md`;
- CTO `freeze-violation-enforcement-ruling-2026-12-18.md`;
- CTO `lane-evidence-additivity-clarification-2026-12-18.md`;
- CTO batch/staging posture through the Release Tester staging-v2 authorization;
- Compliance `contract-generation-remediation-spec-2026-12-16.md`;
- Compliance `g1-ds3-v06-hardening-canon-review-2026-12-18.md` and Compliance `g1-ds3-v07-hardening-canon-review-2026-12-18.md`, including DS4/DS5 residual mapping and DS6-R1/DS6-R2;
- QA `g1-apc-v07-machine-consumability-review-2026-12-18.md`, validator, and validation output;
- product-engineer heartbeat/acknowledgement state, which remains paused and does not authorize product implementation.

Controlling state used for this work:

1. hard freeze and product-surface write-lock posture remain active;
2. additive lane-evidence writes remain permitted, while product implementation remains frozen;
3. no CTO/architecture or Compliance disposition has adopted the DS3/APC design candidate or authorized implementation;
4. QA's v0.7 review mechanically passed 43/45 structural/exactness checks but continued HOLD for APC-V07-1 and APC-V07-2;
5. this candidate is additive off-integration design hardening, not batch input, not implementation, and not a request to bypass QA/Compliance review;
6. canonical byte identity is LF/git-blob byte identity regardless of Windows checkout representation. Validation below uses canonical LF bytes, not host checkout bytes.

## 2. Reason for v0.8

QA's exact v0.7 machine-consumability review continued HOLD for two generation-side exactness findings:

- **APC-V07-1:** extraction profile `HS-DESIGN-EXTRACT-PROFILE-2026-12-18.v1` was named but not pinned or embedded as a machine-readable exact artifact. There was no exact requirement inventory, stable requirement-ID assignment, anchor/ordinal/table-row assignment, byte-range/minimality rule, reference-selection closure, or compared-extraction population rule sufficient for two extractors to derive the same digest input;
- **APC-V07-2:** contradiction rules were not machine-exact. No contradiction-rules artifact/policy existed, no controlled contradiction-class vocabulary was exact, predicates and outcome mappings were absent, and `contradictionCheckDigest` therefore had an exact container shape without reproducible semantic input population.

v0.8 is a narrow corrective candidate for those two QA findings and the corresponding Compliance DS6-R1/DS6-R2 residuals. It is not represented as the full coordinated DS4/DS5 successor and does not claim design adoption.

## 3. v0.8 corrections made

The v0.8 candidate makes the following exact design corrections:

1. adds machine-readable extraction-profile artifact `docs/HYBRID_OPERATING_MODEL_DESIGN_EXTRACTION_PROFILE.json`, version `HS-DESIGN-EXTRACT-PROFILE-2026-12-18.v2`;
2. adds machine-readable contradiction-rules artifact `docs/HYBRID_OPERATING_MODEL_DESIGN_CONTRADICTION_RULES.json`, version `HS-DESIGN-CONTRADICTION-RULES-2026-12-18.v2`;
3. adds exact artifact classes `extraction_profile` and `contradiction_ruleset` to the probe artifact-class vocabulary;
4. pins both artifacts in the acceptance contract by canonical LF/git-blob SHA-256 and canonical JSON SHA-256;
5. catalogs both artifacts and policies in the coverage matrix under exact keys `design_extraction_profile` and `design_contradiction_rules`;
6. requires both artifact references in every matrix row's pinned design-artifact scope;
7. extends `DesignStructuralExtraction` with exact `extractionProfileRef` and `contradictionRulesRef` fields;
8. extends `DesignStructuralExtractionInput` with exact `extractionProfileIdentity` and `contradictionRulesIdentity`, so extraction digests bind artifact content identity rather than merely version labels;
9. extends `DesignStructuralContradictionCheckInput` with exact `contradictionRulesIdentity`;
10. the extraction profile embeds 1,670 exact inventory entries across the acceptance-probe contract, canonical grammar contract, source-envelope contract, canonical entity contract, snapshot resolver contract, exact reviewed domain-contract context, and exact reviewed implementation-plan context;
11. each inventory entry carries stable requirement ID, artifact key, requirement class, section anchor, profile-assigned ordinal, nullable table-row key, byte basis, half-open byte range, extracted-byte SHA-256, source-line span, inventory form, and direct requirement-reference IDs;
12. profile generation rules define authoritative embedded inventory use, byte-range selection, minimality, anchor/ordinal assignment, direct-only non-transitive reference closure, acyclic compared-extraction population, coverage boundary, and inventory succession;
13. compared-extraction population is exact and acyclic: same-artifact/same-section inventory members whose requirement IDs are UTF-8 byte-wise strict predecessors, with no self-comparison and no undeclared transitive closure;
14. requirement-ID/ordinal succession is explicit: v2 IDs are birth assignments, successors preserve identity for the same semantic requirement, retired IDs are tombstoned rather than reused, and display numbering is never identity;
15. the contradiction ruleset embeds 12 controlled contradiction class identifiers, exact structured predicate objects, predicate-kind definitions, formal predicates, evaluation algorithms, inputs, severity, and outcome mappings;
16. contradiction class vocabulary ownership is explicit as a ruleset-local controlled vocabulary that does not silently amend the central controlled-vocabulary registry or governance-policy registry; any broader registry migration requires separately reviewed successor scope;
17. the acceptance contract advanced to `HS-PROBE-CONTRACT-2026-12-18.v0.8`;
18. the coverage matrix advanced to `HS-PROBE-COVERAGE-2026-12-18.v6` under unchanged array-ordering schema `HS-PROBE-COVERAGE-SCHEMA-2`;
19. fixture-case rows advanced to `HS-FIXTURE-CASE-2026-12-18.v6` because exact row identities bind the probe-contract version;
20. new probe family `G1-DESIGN-EXTRACTION-DIGEST-PROFILE` was added with one positive row and seven negative rows covering wrong profile/rules digest, missing inventory entry, wrong anchor/ordinal/table-row/byte assignment, wrong direct-reference closure, wrong compared-extraction population, unregistered/missing contradiction class, and wrong contradiction-rules artifact digest;
21. new probe family `G1-DESIGN-EXTRACTION-PROFILE-ARTIFACT-EXACTNESS` was added with positive and negative rows responsive to Compliance DS6-R1;
22. new probe family `G1-CONTRADICTION-RULES-ARTIFACT-VOCABULARY` was added with positive and negative rows responsive to Compliance DS6-R2;
23. matrix cardinality advanced to 44 probe IDs and 102 rows: 44 positive rows and 58 negative rows.

## 4. Exact v0.8 artifact identities

Canonical LF/git-blob SHA-256 values:

| Artifact | Canonical LF SHA-256 | Bytes | Lines |
|---|---|---:|---:|
| `docs/HYBRID_OPERATING_MODEL_ACCEPTANCE_PROBE_CONTRACT.md` | `e037f803399ec2bf7013ea2e1d66b59dd1352e4ca4d0c9593fc3f282861df54a` | 103,804 | 1,215 |
| `docs/HYBRID_OPERATING_MODEL_PROBE_COVERAGE_MATRIX.json` | `b94943d8434ff8a02ae5c2de5a39b0281556ebd4221f2e7c9825500f08e2713b` | 319,121 | 8,858 |
| `docs/HYBRID_OPERATING_MODEL_DESIGN_EXTRACTION_PROFILE.json` | `89a76a4f81e27a0d349e0e7f0fcc3a27f6eb96a1503fe87c9cf6a6004a2351d9` | 1,167,914 | 30,248 |
| `docs/HYBRID_OPERATING_MODEL_DESIGN_CONTRADICTION_RULES.json` | `39262a883c17394bf0334f18ddb8054015871f9ffec25fd8244c4d451e79f41f` | 18,317 | 407 |

Canonical JSON identities under `HS-CANON-JSON-1`:

| JSON artifact | Canonical JSON SHA-256 | Canonical bytes |
|---|---|---:|
| probe coverage matrix | `01e22e7cd7e08e7ff5816b5a790da2d4dd1f1c92443b69cd967c2cd247649327` | 243,403 |
| design extraction profile | `eafb6ef93e71125f2fb68f1f77bc4870a03b8fd71c61ba4419c95cf1c192752a` | 927,706 |
| design contradiction rules | `68b8308286d91f3fc50c83586ddb90729e5a1ebd2e9afce540ad16fcddee2ddf` | 15,026 |

All four design artifacts are LF-only in the committed git blobs; each has zero CR bytes.

Unchanged upstream exact artifacts:

| Artifact | Canonical LF SHA-256 |
|---|---|
| grammar contract v0.3 | `dde2960cced7c44dced6f5fb0de963ca0f419e110813991f2dd39bbcaf41fb7a` |
| controlled-vocabulary registry `HS-VOCAB-REG-2026-12-17.v1` | `302fa118d098dbc947a23e2528f8714440bc62099631cd5adadbb9f87d2d8dba` |
| governance-policy registry `HS-GOV-POLICY-REG-2026-12-17.v1` | `9e5701a8a9e8d87c299184dae084654150f614d320273de323370a6272a2d0e5` |
| source-envelope contract v0.4 | `205de59c86e89ced9a73d0da8bb64b352158ff0ecca1e99ed583f7867dbb4a97` |
| canonical entity contract v0.4 | `0aff8cd5f5508d14b22c3ead3a3017cd9802019229ea8dfefa0d6e8d43709372` |
| snapshot resolver contract v0.4 | `e96566642cc1acbf8c36a3ad620ad986475eb68b63b857b90d4da86b56e2ea1a` |
| exact reviewed domain contract v0.3 context | `373a93f60fd6a7afcc4cc0004d3082848887ede00ccb848f07d37b2bc51707e2` |
| exact reviewed implementation plan v0.3 context | `52146f12f5c986bf8d15722b3834a701297d0bde366e62c7d556f5749192b3ec` |

The exact Compliance-reviewed v0.3 domain-contract and implementation-plan bytes remain unchanged.

## 5. Validation performed on the off-integration candidate

| Check | Result |
|---|---|
| Matrix parse/version/status/digest-algorithm checks | PASS |
| Matrix LF digest recomputation | PASS — `b94943d8434ff8a02ae5c2de5a39b0281556ebd4221f2e7c9825500f08e2713b` |
| Matrix canonical JSON digest recomputation | PASS — `01e22e7cd7e08e7ff5816b5a790da2d4dd1f1c92443b69cd967c2cd247649327` |
| Extraction-profile LF digest recomputation | PASS — `89a76a4f81e27a0d349e0e7f0fcc3a27f6eb96a1503fe87c9cf6a6004a2351d9` |
| Extraction-profile canonical JSON digest recomputation | PASS — `eafb6ef93e71125f2fb68f1f77bc4870a03b8fd71c61ba4419c95cf1c192752a` |
| Contradiction-rules LF digest recomputation | PASS — `39262a883c17394bf0334f18ddb8054015871f9ffec25fd8244c4d451e79f41f` |
| Contradiction-rules canonical JSON digest recomputation | PASS — `68b8308286d91f3fc50c83586ddb90729e5a1ebd2e9afce540ad16fcddee2ddf` |
| Acceptance-contract LF digest recomputation | PASS — `e037f803399ec2bf7013ea2e1d66b59dd1352e4ca4d0c9593fc3f282861df54a` |
| LF-only committed blobs | PASS — zero CR bytes in the four design artifacts |
| Probe/row coverage | PASS — 44 probe IDs, 102 rows, 44 positive rows, 58 negative rows, positive+negative coverage for every probe |
| Contract/matrix probe identity closure | PASS — 44 contract probe headings exactly match 44 matrix probe IDs |
| Row digest recomputation | PASS — 102/102 `fixtureCaseSpecDigest` values recompute from row-minus-digest objects |
| Unique logical cases | PASS — 102 unique fixture cases and 102 unique fixture-case digests |
| Canonical array ordering | PASS — top-level rows, schema controlled values, and all row-array fields canonical UTF-8 sorted |
| Duplicate detection | PASS — zero duplicate row IDs, probe/case pairs, canonical set entries, fixture cases, fixture-case digests, requirement IDs, or contradiction class IDs |
| Artifact/policy key closure | PASS — all row references resolve to matrix catalogs; every row pins `design_extraction_profile` and `design_contradiction_rules` |
| Extraction-profile inventory integrity | PASS — 1,670 unique requirement IDs; coverage counts match every artifact inventory partition |
| Extraction-profile byte-range integrity | PASS — every inventory byte range is in bounds and every extracted-byte SHA-256 recomputes against canonical LF artifact bytes |
| Extraction-profile reference integrity | PASS — all direct requirement-reference IDs resolve exactly and are canonically ordered |
| Contradiction-rules integrity | PASS — class vocabulary exactly matches rule set, predicate kinds exactly match predicate-kind definitions, and outcome mappings are present for every rule |
| Exact upstream artifact pins | PASS — grammar, vocabulary, governance, source, entity, resolver, domain-context, and plan-context hashes reproduce under canonical LF bytes |
| Exact v0.3 artifact preservation | PASS |
| New exact negative rows | PASS — all seven extraction-profile/contradiction negative rows plus one positive row are present and digest-reproducible |
| `git diff --check` | PASS |
| frozen/product-surface probe | PASS — cumulative design commits touch only four `docs/HYBRID_OPERATING_MODEL_*` artifacts |
| `npm run scan:secrets` | PASS — 2,313 tracked files including this evidence file |
| `npm run scan:host-paths` | PASS — 2,313 tracked files including this evidence file |
| `npm run typecheck` | PASS — `tsc --noEmit` exited 0 |

## 6. Explicit bootstrap limitation and non-closure scope

The extraction profile is intentionally exact about its bootstrap boundary. It covers canonical headings carrying canonical uppercase identifiers, Markdown leaf numbered/bullet items, and Markdown table data rows in the listed Markdown artifacts. It does **not** claim complete semantic coverage of prose paragraphs, nested multi-line prose, fenced code blocks, or machine-readable JSON policy members. Out-of-inventory material cannot produce machine structural PASS merely by omission; it remains outside machine-extraction coverage and requires human semantic review or a successor inventory before any design-structural completeness claim.

This v0.8 candidate does **not** claim to close all of Compliance DS4-R1 through DS4-R5 or DS5-R1 through DS5-R5. In particular, it does not yet implement:

- DS4-R1 canonical object succession congruence across domain/entity/source/resolver objects;
- DS4-R2 controlled-vocabulary use congruence across legacy unions, inline unions, registry values, and ruleset-local vocabularies;
- DS4-R3 asserted-relationship evidence derivation-input lineage;
- DS4-R4 access/artifact policy boundary exactness;
- DS5-R3 requirement coverage/tier-necessity binding in matrix rows;
- DS5-R4 evidence nullability/conditional audit-environment congruence;
- the coordinated successor probe families `G1-PROBE-EVIDENCE-ARRAY-CANONICALITY`, `G1-PROBE-ARTIFACT-SUPERSESSION-BOUND`, `G1-PROBE-REQUIREMENT-COVERAGE-BINDING`, and `G1-PROBE-EVIDENCE-NULLABILITY-CONGRUENCE`.

`G1-DESIGN-EXTRACTION-DIGEST-PROFILE`, `G1-DESIGN-EXTRACTION-PROFILE-ARTIFACT-EXACTNESS`, and `G1-CONTRADICTION-RULES-ARTIFACT-VOCABULARY` are added because they are intrinsic to the narrow APC-V07/DS6 corrective scope. The remaining coordinated probe families require deliberate Compliance/CTO/QA scope sequencing rather than unilateral closure claims.

## 7. Boundaries and requested disposition

This evidence does not claim:

- Compliance adoption;
- CTO/architecture approval;
- QA approval;
- implementation authorization;
- extractor or probe-harness implementation authorization;
- migration ordering/numbering;
- payroll, settlement, contract-generation, worker-classification, legal-readiness, activation, or production-connector readiness;
- batch landing or freeze exemption.

No `app/`, `lib/`, `db/`, `tests/`, `scripts/`, `docs/evidence/`, settlement, escrow, ledger, finance-engine, payroll, legal-generation, migration, adapter, or product-code files were changed.

Software-factory requests exact-hash review of design commit `d7553b4851cdc45b3eda5e5752223d1823068517`, superseding the v0.7 acceptance/matrix pair for machine-consumability review. The candidate remains off-integration pending QA exact-hash machine-consumability disposition, CTO/architecture review, and Compliance exact-hash canon review.
