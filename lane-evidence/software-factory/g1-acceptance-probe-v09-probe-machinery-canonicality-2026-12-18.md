# Software Factory lane evidence — G1 acceptance-probe v0.9 probe-machinery canonicality hardening

Date: 2026-12-18 UTC
Lane: software-factory / domain architecture
Integration coordination branch: `devin/phase11-ancillary-election-consent`
Off-integration candidate branch: `devin/g1-domain-contract-v02-hardening`
Design commit: `edc63fd0c9b6f5e05158526fb34bda16fb3c2c9d`
Evidence posture: design-only, additive, off-integration; no implementation authorization

## 1. Canon inputs read before work

Software-factory resynced integration canon and read, at minimum:

- CTO `pin-ratification-and-authority-designation-2026-12-18.md`;
- CTO `gmr3-unsatisfiability-cig004-adjudication-2026-12-18.md`, which is unrelated to the G1 design line but confirms no new implementation authorization;
- CTO freeze-violation, staging/rebuild, migration-LF, and lane-evidence-additivity rulings already controlling prior G1 work;
- Compliance `contract-generation-remediation-spec-2026-12-16.md`;
- Compliance `g1-ds3-v07-hardening-canon-review-2026-12-18.md`, including DS4/DS5 residual mapping and DS6-R1/DS6-R2;
- QA `g1-apc-v08-machine-consumability-review-2026-12-18.md`, validator, and validation output;
- product-engineer heartbeat/acknowledgement state, which is freeze-queued/no-product-writes and does not authorize product implementation.

Controlling state used for this work:

1. hard freeze and product-surface write-lock posture remain active;
2. additive lane-evidence writes remain permitted, while product implementation remains frozen;
3. no CTO/architecture or Compliance disposition has adopted the DS3/APC design candidate or authorized implementation;
4. QA's exact v0.8 review closes every QA machine-consumability hard finding in the APC line, but records two non-blocking observations/warnings relevant to sequencing;
5. this candidate is additive off-integration design hardening, not batch input, not implementation, and not a request to bypass QA/Compliance/CTO review;
6. canonical byte identity is LF/git-blob byte identity regardless of Windows checkout representation. Validation below uses canonical LF bytes, not host checkout bytes.

## 2. Reason for v0.9

QA's exact v0.8 review lifted the narrow machine-consumability HOLD, but warned that:

1. contradiction-rule severity and outcome-mapping tokens were machine-derivable only by scanning the rules artifact rather than declared as controlled token vocabularies;
2. the coordinated successor scope remained incomplete, including missing explicit probe families for `G1-PROBE-EVIDENCE-ARRAY-CANONICALITY` and `G1-PROBE-ARTIFACT-SUPERSESSION-BOUND`.

While adding those families, software-factory also corrected two exactness defects made visible by insertion into the extraction inventory:

- v0.8 extraction succession text treated positional ordinals as stable identity even though inserting requirements necessarily reorders/reassigns positions; v0.9 makes stable requirement IDs the identity carrier, ordinals per-profile contiguous machine ordering, and retired IDs tombstoned/non-reusable;
- the v0.8 matrix policy catalog still carried `probe_coverage_matrix` policy ID `HS-PROBE-COVERAGE-2026-12-18.v5` even though the matrix was v6; v0.9 binds it exactly to v7.

v0.9 is therefore a narrow coordinated probe-machinery corrective candidate. It is not represented as the full DS4/DS5 successor and does not claim design adoption.

## 3. v0.9 corrections made

The v0.9 candidate makes the following exact design corrections:

1. advances the acceptance-probe contract to `HS-PROBE-CONTRACT-2026-12-18.v0.9`;
2. advances the coverage matrix to `HS-PROBE-COVERAGE-2026-12-18.v7` and fixture rows to `HS-FIXTURE-CASE-2026-12-18.v7`;
3. advances the extraction profile to `HS-DESIGN-EXTRACT-PROFILE-2026-12-18.v3` under schema `HS-DESIGN-EXTRACTION-PROFILE-SCHEMA-2`;
4. advances the contradiction ruleset to `HS-DESIGN-CONTRADICTION-RULES-2026-12-18.v3` under schema `HS-DESIGN-CONTRADICTION-RULES-SCHEMA-2`;
5. declares ruleset-local controlled severity tokens `blocking` and `inconclusive_blocking`;
6. declares ruleset-local controlled outcome tokens `continue_other_rules`, `fail`, and `inconclusive`;
7. adds explicit positive/negative probe family `G1-PROBE-EVIDENCE-ARRAY-CANONICALITY` for duplicate-free canonical logical-set arrays across evidence, artifact references, extraction objects, and matrix rows;
8. adds explicit positive/negative probe family `G1-PROBE-ARTIFACT-SUPERSESSION-BOUND` for immediate non-recursive, finite, acyclic, tenant-consistent, forward-only artifact supersession;
9. adds controlled negative classes `evidence_array_canonicality_failure` and `artifact_supersession_bound_failure`;
10. corrects extraction-profile succession semantics so stable requirement IDs carry identity, ordinals are per-profile contiguous ordering rather than cross-profile identity, and retired IDs require exact tombstones;
11. adds top-level `retiredRequirementTombstones` to the extraction-profile artifact schema, currently empty because every v2 requirement was preserved or succession-mapped and none was retired;
12. preserves all 1,670 v2 requirement IDs by exact text or explicit semantic-successor mapping and adds 22 new birth-assigned `HSREQ-APC` IDs plus two new canonical probe-heading IDs;
13. corrects the matrix policy catalog's `probe_coverage_matrix` policy ID to the exact current matrix version;
14. expands matrix coverage to 46 probe IDs and 106 rows: 46 positive rows and 60 negative rows.

## 4. Exact v0.9 artifact identities

Canonical LF/git-blob SHA-256 values:

| Artifact | Canonical LF SHA-256 | Bytes | Lines |
|---|---|---:|---:|
| `docs/HYBRID_OPERATING_MODEL_ACCEPTANCE_PROBE_CONTRACT.md` | `c414f0fefc163aa1f52f579e02b75fbfaca1b503c32e5588111d27fe8bd81e8c` | 109,401 | 1,261 |
| `docs/HYBRID_OPERATING_MODEL_PROBE_COVERAGE_MATRIX.json` | `a5b58e697a7130c98a2c427df20c92fa89a2e511e81056aec0c558193de56a27` | 331,586 | 9,194 |
| `docs/HYBRID_OPERATING_MODEL_DESIGN_EXTRACTION_PROFILE.json` | `6aefb0d22b6d3dba4644614d09beeb9c93af3e4f885b87a3b6520f8b15853280` | 1,185,434 | 30,686 |
| `docs/HYBRID_OPERATING_MODEL_DESIGN_CONTRADICTION_RULES.json` | `43bfd36f271b29303faf2b0d9f9bb37c00832782d3967fb9c72c3db15e734521` | 18,734 | 424 |

Canonical JSON identities under `HS-CANON-JSON-1`:

| JSON artifact | Canonical JSON SHA-256 | Canonical bytes |
|---|---|---:|
| probe coverage matrix | `1fe16dd60044d6a4a603bfc61d22fc75508cfc26a44b50f18e5226297de08e31` | 252,980 |
| design extraction profile | `4fef429eafb14b186e57154f96d6a26231a76c48a8850c60e0d74e139e9b8b50` | 941,749 |
| design contradiction rules | `24bcd39d51d33a8c614907c713899bd3434f5ec0769f48dd184610c6d28b9b8b` | 15,323 |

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

Software-factory adapted QA's v0.8 evidence-only validator mechanics to the v0.9 exact versions and ran them against design commit `edc63fd0c9b6f5e05158526fb34bda16fb3c2c9d` using git blobs only. This is software-factory self-validation, not independent QA review.

| Check | Result |
|---|---|
| Adapted structural/machine-consumability validation | PASS-WITH-ONE-SCOPE-WARNING — 52/52 hard checks PASS, 0 hard failures |
| Scope warning | EXPECTED/NON-CLOSURE — only `G1-PROBE-REQUIREMENT-COVERAGE-BINDING` and `G1-PROBE-EVIDENCE-NULLABILITY-CONGRUENCE` remain absent from the probe-machinery successor set; zero rows carry requirement-binding fields because DS5-R3 remains open |
| Matrix LF digest recomputation | PASS — `a5b58e697a7130c98a2c427df20c92fa89a2e511e81056aec0c558193de56a27` |
| Matrix canonical JSON digest recomputation | PASS — `1fe16dd60044d6a4a603bfc61d22fc75508cfc26a44b50f18e5226297de08e31` |
| Extraction-profile LF digest recomputation | PASS — `6aefb0d22b6d3dba4644614d09beeb9c93af3e4f885b87a3b6520f8b15853280` |
| Extraction-profile canonical JSON digest recomputation | PASS — `4fef429eafb14b186e57154f96d6a26231a76c48a8850c60e0d74e139e9b8b50` |
| Contradiction-rules LF digest recomputation | PASS — `43bfd36f271b29303faf2b0d9f9bb37c00832782d3967fb9c72c3db15e734521` |
| Contradiction-rules canonical JSON digest recomputation | PASS — `24bcd39d51d33a8c614907c713899bd3434f5ec0769f48dd184610c6d28b9b8b` |
| Acceptance-contract LF digest recomputation | PASS — `c414f0fefc163aa1f52f579e02b75fbfaca1b503c32e5588111d27fe8bd81e8c` |
| LF-only committed blobs | PASS — zero CR bytes in the four design artifacts |
| Probe/row coverage | PASS — 46 probe IDs, 106 rows, 46 positive rows, 60 negative rows, positive+negative coverage for every probe |
| Contract/matrix probe identity closure | PASS — 46 contract probe headings exactly match 46 matrix probe IDs |
| Row digest recomputation | PASS — 106/106 `fixtureCaseSpecDigest` values recompute from row-minus-digest objects |
| Unique logical cases | PASS — 106 unique case IDs, fixture cases, and fixture-case digests |
| Canonical array ordering | PASS — top-level rows, schema controlled values, and all row-array fields canonical UTF-8 sorted |
| Duplicate detection | PASS — zero duplicate row IDs, probe/case pairs, canonical set entries, fixture cases, fixture-case digests, requirement IDs, or contradiction class IDs |
| Artifact/policy key closure | PASS — all row references resolve to matrix catalogs; every row pins `design_extraction_profile` and `design_contradiction_rules` |
| Matrix policy-catalog version congruence | PASS — matrix policy ID is exactly `HS-PROBE-COVERAGE-2026-12-18.v7` |
| Extraction-profile inventory integrity | PASS — 1,694 unique requirement IDs; coverage counts match every artifact inventory partition |
| Extraction-profile succession integrity | PASS — all 1,670 v2 IDs preserved or succession-mapped; zero tombstoned IDs; new v3 IDs previously unused |
| Extraction-profile byte-range integrity | PASS — every inventory byte range is in bounds and every extracted-byte SHA-256 recomputes against canonical LF artifact bytes |
| Extraction-profile reference integrity | PASS — all direct requirement-reference IDs resolve exactly and are canonically ordered |
| Contradiction-rules integrity | PASS — class vocabulary exactly matches rule set, predicate kinds exactly match predicate-kind definitions, and outcome mappings are present for every rule |
| Contradiction severity/outcome vocabularies | PASS — declared controlled token sets exactly match observed severity/outcome usage |
| Exact upstream artifact pins | PASS — grammar, vocabulary, governance, source, entity, resolver, domain-context, and plan-context hashes reproduce under canonical LF bytes |
| Exact v0.3 artifact preservation | PASS |
| New exact matrix rows | PASS — both new probe families have one positive and one negative digest-reproducible row |
| `git diff --check` | PASS |
| frozen/product-surface probe | PASS — design commit touches only four `docs/HYBRID_OPERATING_MODEL_*` artifacts |
| `npm run scan:secrets` | PASS — 2,314 tracked files including this evidence file |
| `npm run scan:host-paths` | PASS — 2,314 tracked files including this evidence file |
| `npm run typecheck` | PASS — `tsc --noEmit` exited 0 |

## 6. Explicit bootstrap limitation and non-closure scope

The extraction profile remains bootstrap-honest. It covers canonical headings carrying canonical uppercase identifiers, Markdown leaf numbered/bullet items, and Markdown table data rows in the listed Markdown artifacts. It does **not** claim complete semantic coverage of prose paragraphs, nested multi-line prose, fenced code blocks, or machine-readable JSON policy members. Out-of-inventory material cannot produce machine structural PASS merely by omission.

This v0.9 candidate does **not** claim to close all of Compliance DS4-R1 through DS4-R5 or DS5-R1 through DS5-R5. In particular, it does not yet implement:

- DS4-R1 canonical object succession congruence across domain/entity/source/resolver objects;
- DS4-R2 controlled-vocabulary use congruence across legacy unions, inline unions, registry values, and ruleset-local vocabularies;
- DS4-R3 asserted-relationship evidence derivation-input lineage;
- DS4-R4 access/artifact policy boundary exactness;
- DS5-R3 requirement coverage/tier-necessity binding in matrix rows;
- DS5-R4 evidence nullability/conditional audit-environment congruence;
- coordinated successor probe families `G1-PROBE-REQUIREMENT-COVERAGE-BINDING` and `G1-PROBE-EVIDENCE-NULLABILITY-CONGRUENCE`;
- the upstream-design probe families for canonical object succession, controlled-vocabulary use congruence, relationship-evidence derivation lineage, and access/artifact policy boundary exactness.

The two newly added families close only the explicit probe-machinery coverage gap for evidence-array canonicality and bounded artifact supersession. They do not create implementation readiness.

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

Software-factory requests exact-hash review of design commit `edc63fd0c9b6f5e05158526fb34bda16fb3c2c9d`, superseding the v0.8 acceptance/matrix/profile/rules set for machine-consumability review. The candidate remains off-integration pending QA exact-hash machine-consumability disposition, CTO/architecture review, and Compliance exact-hash canon review.
