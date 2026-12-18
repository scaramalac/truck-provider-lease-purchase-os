# Software Factory lane evidence — G1 acceptance-probe v1.0 requirement/nullability hardening candidate

Date: 2026-12-18 UTC
Lane: software-factory / domain architecture
Integration coordination branch: `devin/phase11-ancillary-election-consent`
Off-integration candidate branch: `devin/g1-domain-contract-v02-hardening`
Design commit: `e23c88559b355892daa0cde50bda290abc2f24e1`
Evidence posture: design-only, additive, off-integration; no implementation authorization

## 1. Canon inputs read

Software-factory resynced integration canon and read, at minimum:

- CTO pin-ratification, freeze-violation, staging/rebuild, migration-LF, lane-evidence-additivity, and related G1/no-implementation rulings already controlling prior work;
- Compliance `contract-generation-remediation-spec-2026-12-16.md`;
- Compliance `g1-ds3-v07-hardening-canon-review-2026-12-18.md`, including DS4/DS5 residual mapping and DS6-R1/DS6-R2;
- Compliance `g1-apc-v09-machine-consumability-canon-review-2026-12-18.md`, which landed while this successor was being prepared and was read before this publication;
- QA `g1-apc-v09-machine-consumability-review-2026-12-18.md`, validator, and validation output, also read before this publication;
- product-engineer heartbeat/acknowledgement state, which remains freeze-queued/no-product-writes and does not authorize G1 product implementation.

Controlling state used for this work:

1. hard freeze and product-surface write-lock posture remain active;
2. additive lane-evidence writes remain permitted, while product implementation remains frozen;
3. no CTO/architecture or Compliance disposition has adopted the acceptance-probe design line or authorized implementation;
4. QA and Compliance both gave the v0.9 candidate a narrow machine-canonicality PASS while preserving design-adoption HOLD for DS4-R1 through DS4-R4, DS5-R3, DS5-R4, and the two remaining coordinated probe families;
5. this v1.0 candidate is additive off-integration design hardening, not batch input, not implementation, and not a request to bypass QA/Compliance/CTO review;
6. canonical byte identity is LF/git-blob byte identity regardless of Windows checkout representation. Validation below uses canonical LF/git-blob bytes, not host checkout bytes.

This evidence also corrects the minor citation defect Compliance identified in the v0.9 evidence: the controlling upstream residual series is DS4-R1 through DS4-R4. There is no DS4-R5.

## 2. Reason for v1.0

Compliance's exact v0.9 canon review required a coordinated successor to, among other things:

1. bind matrix rows to stable extraction requirement IDs and tier-necessity authority, closing DS5-R3;
2. encode evidence-field nullability, conditional audit/environment applicability, and operation-class congruence, closing DS5-R4;
3. add exact probe families `G1-PROBE-REQUIREMENT-COVERAGE-BINDING` and `G1-PROBE-EVIDENCE-NULLABILITY-CONGRUENCE` with positive/negative matrix rows;
4. preserve the v0.9 extraction/contradiction artifact exactness, controlled-token vocabulary closure, stable-ID succession semantics, canonical array rules, and non-recursive supersession boundary.

QA independently reported the same coordinated-scope warning: v0.9 was machine-consumable within its narrow scope, but the two probe families and matrix requirement/nullability binding fields remained absent.

v1.0 is therefore a narrow DS5-R3/DS5-R4 probe-machinery successor candidate. It is not represented as the full DS4 upstream-design successor and does not claim design adoption.

## 3. v1.0 corrections made

The v1.0 candidate makes the following exact design corrections:

1. advances the acceptance-probe contract to `HS-PROBE-CONTRACT-2026-12-18.v1.0`;
2. advances the coverage matrix to `HS-PROBE-COVERAGE-2026-12-18.v8`, matrix schema to `HS-PROBE-COVERAGE-SCHEMA-3`, and fixture rows to `HS-FIXTURE-CASE-2026-12-18.v8`;
3. advances the extraction profile to `HS-DESIGN-EXTRACT-PROFILE-2026-12-18.v4` while preserving schema `HS-DESIGN-EXTRACTION-PROFILE-SCHEMA-2` and stable-ID succession semantics;
4. adds exact probe family `G1-PROBE-REQUIREMENT-COVERAGE-BINDING` with positive row `PROBE-REQ-BINDING-POS-1` and negative row `PROBE-REQ-BINDING-NEG-UNRESOLVED-ID`;
5. adds exact probe family `G1-PROBE-EVIDENCE-NULLABILITY-CONGRUENCE` with positive row `PROBE-NULLABILITY-POS-1` and negative row `PROBE-NULLABILITY-NEG-BLANKET-MANDATORY`;
6. adds controlled negative classes `requirement_coverage_binding_failure` and `evidence_nullability_congruence_failure`;
7. adds member-exact `requirementCoverageBindings` to every matrix row;
8. binds every row to the probe canonical heading requirement and every extraction-inventory entry in that probe section, independent of positive/negative control class;
9. binds requirement identity by stable extraction-profile requirement ID, never by display ordinal, presentation order, floating section name, or prose paraphrase;
10. requires `requirementClass` in each binding to equal the pinned extraction-profile inventory entry exactly;
11. encodes probe-level tier necessity for `design_structural`, `implementation_executable`, `integration_negative`, and `replay_verification` in every binding;
12. makes `design_structural` necessity `required` for every binding in this candidate because every probe has machine-checkable design requirements; any future omission requires an exact scoped Compliance/CTO authority object rather than a blank/null convenience;
13. adds controlled per-tier `operationClassByTier`, `environmentApplicabilityByTier`, and `auditApplicabilityByTier` objects to every row;
14. makes absent tiers explicitly `tier_not_applicable` in all three per-tier maps;
15. adds controlled row `environmentShapeClass` values: `canonical_persistence_backed`, `in_memory_or_nonpersistent_execution`, and `not_applicable_design_only`;
16. restricts `mandatoryEvidenceFields` to unconditional non-null envelope members;
17. moves nullable/conditional members — `environmentRef`, `extractorRef`, `reviewArtifactRef`, `auditEventRef`, `correctsProbeRun`, `applicationSchemaVersion`, `migrationManifestDigest`, and `databaseShapeDigest` — into exact `conditionalEvidenceFieldRequirements` metadata;
18. binds evidence-envelope `probeTier` to exactly one row-tier operation/environment/audit applicability triple and prohibits use of `tier_not_applicable` in schema-valid evidence;
19. preserves the v0.9 non-recursive artifact supersession boundary, controlled contradiction severity/outcome vocabularies, stable-ID succession semantics, canonical array ordering, duplicate-free logical-set semantics, and exact extraction/contradiction artifact pinning;
20. expands matrix coverage to 48 probe IDs and 110 rows: 48 positive rows and 62 negative rows;
21. expands extraction inventory to 1,730 entries: all 1,694 v3 IDs preserved, zero tombstoned IDs, plus 36 v4 additions comprising 34 birth-assigned `HSREQ-APC` IDs and two new canonical probe-heading IDs.

## 4. Exact v1.0 artifact identities

Canonical LF/git-blob SHA-256 values:

| Artifact | Canonical LF SHA-256 | Bytes | Lines |
|---|---|---:|---:|
| `docs/HYBRID_OPERATING_MODEL_ACCEPTANCE_PROBE_CONTRACT.md` | `414fac0958c107957a37b26890ac96b1703cd7e51783a1a5dd6d78ce6866f2fb` | 123,348 | 1,417 |
| `docs/HYBRID_OPERATING_MODEL_PROBE_COVERAGE_MATRIX.json` | `ec5bb77c51c8a446fa2a2ca7a2d149e1b7d33954d2890afecd654628ba464487` | 1,102,714 | 28,341 |
| `docs/HYBRID_OPERATING_MODEL_DESIGN_EXTRACTION_PROFILE.json` | `b635d00c89a564726d8424c6a2727cf8475467dd97bf7bfd4e7cfc0012efe9a4` | 1,210,990 | 31,336 |
| `docs/HYBRID_OPERATING_MODEL_DESIGN_CONTRADICTION_RULES.json` | `43bfd36f271b29303faf2b0d9f9bb37c00832782d3967fb9c72c3db15e734521` | 18,734 | 424 |

Canonical JSON identities under `HS-CANON-JSON-1`:

| JSON artifact | Canonical JSON SHA-256 | Canonical bytes |
|---|---|---:|
| probe coverage matrix | `07b750bc066e305bacd3099f56d0e13384be88995c42698bb791f60c9354684f` | 805,542 |
| design extraction profile | `96b3765ee7b4a082e800dbfff31afdfd49678d053505f8d0052807c912c9edfd` | 962,139 |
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

Software-factory ran a v1.0 evidence-only structural validator against the exact candidate artifacts, using canonical LF/git-blob bytes for unchanged upstream artifacts and the committed design artifacts. This is software-factory self-validation, not independent QA review.

| Check | Result |
|---|---|
| v1.0 structural validation | PASS — 50/50 hard checks PASS, 0 hard failures, 1 explicit scope warning |
| Scope warning | EXPECTED/NON-CLOSURE — upstream DS4 design-suite residuals and four upstream-design probe families remain outside this DS5 probe-machinery candidate scope |
| Matrix LF digest recomputation | PASS — `ec5bb77c51c8a446fa2a2ca7a2d149e1b7d33954d2890afecd654628ba464487` |
| Matrix canonical JSON digest recomputation | PASS — `07b750bc066e305bacd3099f56d0e13384be88995c42698bb791f60c9354684f` |
| Extraction-profile LF digest recomputation | PASS — `b635d00c89a564726d8424c6a2727cf8475467dd97bf7bfd4e7cfc0012efe9a4` |
| Extraction-profile canonical JSON digest recomputation | PASS — `96b3765ee7b4a082e800dbfff31afdfd49678d053505f8d0052807c912c9edfd` |
| Contradiction-rules LF digest recomputation | PASS — `43bfd36f271b29303faf2b0d9f9bb37c00832782d3967fb9c72c3db15e734521` |
| Contradiction-rules canonical JSON digest recomputation | PASS — `24bcd39d51d33a8c614907c713899bd3434f5ec0769f48dd184610c6d28b9b8b` |
| Acceptance-contract LF digest recomputation | PASS — `414fac0958c107957a37b26890ac96b1703cd7e51783a1a5dd6d78ce6866f2fb` |
| LF-only committed blobs | PASS — zero CR bytes in the four design artifacts |
| Probe/row coverage | PASS — 48 probe IDs, 110 rows, 48 positive rows, 62 negative rows, positive+negative coverage for every probe |
| Contract/matrix probe identity closure | PASS — 48 contract probe headings exactly match 48 matrix probe IDs |
| Row digest recomputation | PASS — 110/110 `fixtureCaseSpecDigest` values recompute from row-minus-digest objects |
| Unique logical cases | PASS — 110 unique case IDs, fixture cases, and fixture-case digests |
| Canonical array ordering | PASS — top-level rows, schema controlled values, row arrays, and object-array canonical ordering checks pass |
| Duplicate detection | PASS — zero duplicate row IDs, probe/case pairs, canonical set entries, fixture cases, fixture-case digests, requirement IDs, or contradiction class IDs |
| Artifact/policy key closure | PASS — all row references resolve to matrix catalogs; every row pins `design_extraction_profile` and `design_contradiction_rules` |
| Matrix schema/version congruence | PASS — matrix `HS-PROBE-COVERAGE-2026-12-18.v8`, schema `HS-PROBE-COVERAGE-SCHEMA-3`, rows `HS-FIXTURE-CASE-2026-12-18.v8` |
| Row member exactness | PASS — every row has exactly the 23 schema-3 members; no member added, omitted, renamed, or retyped |
| Requirement-binding resolution | PASS — 1,200 total bindings; every binding requirement ID resolves exactly once in the pinned extraction-profile inventory |
| Requirement-binding class congruence | PASS — every binding class equals the inventory entry class |
| Requirement-binding population | PASS — every row binds exactly its probe canonical heading plus every inventory entry in that probe section |
| Tier-necessity exactness | PASS — design-tier necessity is `required` for all 1,200 bindings; no blank or unauthorized design-tier omission exists |
| Operation/environment/audit applicability | PASS — all four controlled tier keys present in each map; absent tiers are exactly `tier_not_applicable` |
| Environment-shape congruence | PASS — observed distribution is 52 `in_memory_or_nonpersistent_execution`, 50 `canonical_persistence_backed`, and 8 `not_applicable_design_only` rows |
| Evidence nullability congruence | PASS — nullable/conditional fields are absent from blanket `mandatoryEvidenceFields` and represented only in exact conditional metadata |
| Unconditional mandatory evidence population | PASS — uniform 37 unconditional envelope members across rows |
| New DS5 probe rows | PASS — both new probe families have one positive and one negative digest-reproducible row |
| Extraction-profile inventory integrity | PASS — 1,730 unique requirement IDs; coverage counts match every artifact inventory partition |
| Extraction-profile succession integrity | PASS — all 1,694 v3 IDs preserved; zero tombstoned IDs; 36 v4 additions are previously unused IDs |
| Extraction-profile byte-range integrity | PASS — every inventory byte range is in bounds and every extracted-byte SHA-256 recomputes against canonical LF artifact bytes |
| Extraction-profile line-span congruence | PASS — byte ranges match declared source line spans |
| Extraction-profile reference integrity | PASS — all direct requirement-reference IDs resolve exactly and are canonically ordered |
| Contradiction-rules integrity | PASS — class vocabulary exactly matches rule set, predicate kinds exactly match predicate-kind definitions, and outcome mappings are present for every rule |
| Contradiction severity/outcome vocabularies | PASS — declared controlled token sets exactly match observed severity/outcome usage |
| Exact upstream artifact pins | PASS — grammar, vocabulary, governance, source, entity, resolver, domain-context, and plan-context hashes reproduce under canonical LF/git-blob bytes |
| Exact v0.3 artifact preservation | PASS |
| `git diff --check` | PASS |
| frozen/product-surface probe | PASS — design commit touches only three `docs/HYBRID_OPERATING_MODEL_*` artifacts |
| `npm run scan:secrets` | PASS — 2,315 tracked files including this evidence file |
| `npm run scan:host-paths` | PASS — 2,315 tracked files including this evidence file |
| `npm run typecheck` | PASS — `tsc --noEmit` exited 0 |

## 6. Exact interpretation of requirement coverage

The v1.0 matrix binding population is exact and machine-verifiable: each row binds the canonical requirement heading for its probe section and every extraction-inventory entry inside that acceptance-probe section. A binding means the row participates in the probe-level evidence set for that requirement; it does not assert that one positive or negative row alone satisfies every bound requirement. Positive/negative row pairing remains mandatory.

This is an exact acceptance-probe-section binding model. It is not a silent claim of complete semantic coverage for every upstream grammar/source/entity/resolver requirement. Upstream design extraction remains independently governed by the pinned extraction profile, and whether additional direct upstream requirement-to-probe traceability is required is a semantic design-review question for QA/Compliance/CTO rather than an unstated omission in this candidate.

## 7. Explicit bootstrap limitation and non-closure scope

The extraction profile remains bootstrap-honest. It covers canonical headings carrying canonical uppercase identifiers, Markdown leaf numbered/bullet items, and Markdown table data rows in the listed Markdown artifacts. It does **not** claim complete semantic coverage of prose paragraphs, nested multi-line prose, fenced code blocks, or machine-readable JSON policy members. Out-of-inventory material cannot produce machine structural PASS merely by omission.

This v1.0 candidate does **not** claim to close all of Compliance DS4-R1 through DS4-R4 or DS5-R1 through DS5-R5. In particular, it does not implement:

- DS4-R1 canonical object succession congruence across domain/entity/source/resolver objects;
- DS4-R2 controlled-vocabulary use congruence across legacy unions, inline unions, registry values, and ruleset-local vocabularies;
- DS4-R3 asserted-relationship evidence derivation-input lineage;
- DS4-R4 access/artifact policy boundary exactness;
- the upstream-design probe families for canonical object succession, controlled-vocabulary use congruence, relationship-evidence derivation lineage, and access/artifact policy boundary exactness.

The v1.0 candidate is responsive to the DS5-R3/DS5-R4 probe-machinery successor items described above, but software-factory does not declare those requirements closed. Closure requires independent QA exact-hash review, Compliance exact-hash canon review, and CTO/architecture disposition.

## 8. Boundaries and requested disposition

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

Software-factory requests exact-hash review of design commit `e23c88559b355892daa0cde50bda290abc2f24e1`, superseding the v0.9 acceptance/matrix/profile/rules set for machine-consumability review. The candidate remains off-integration pending QA exact-hash machine-consumability disposition, CTO/architecture review, and Compliance exact-hash canon review.
