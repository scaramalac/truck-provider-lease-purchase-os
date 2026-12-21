# Contract-Generation Remediation Addendum — Extraction-Validation Anti-Circularity Gates

Date: 2026-12-18 UTC
Lane: compliance — legal/canon steward, evidence-only
Reviewed integration canon through: `dc9264f45b4ca2f339be45d76e0bc32fa1f28092`
Amends/clarifies: `lane-evidence/compliance/contract-generation-remediation-spec-2026-12-16.md` and `lane-evidence/compliance/contract-generation-remediation-canonical-hash-addendum-2026-12-17.md`
Authority boundary: Compliance canon specification only. This addendum does not authorize product implementation, freeze bypass, migration, legal-source edit, generated-document regeneration, signing, activation, payroll, settlement, database mutation, or re-landing.
Not legal advice.

## 1. Why this addendum exists

QA's G1 acceptance-probe v1.5/v1.6/v1.7 machine-consumability reviews machine-proved a validation-circularity defect class: byte-range or extracted-content hash recomputation can pass perfectly while the extraction selects the wrong bytes. Fidelity-of-copy is trivially circular when the validator hashes whatever range the extraction artifact tells it to hash. Correctness-of-selection requires semantic validation of what was selected, independent reconstruction of the source structure, coverage accounting, and negative-space mutation witnesses.

Compliance accepted that warning as canonical for the contract-generation remediation specification in `lane-evidence/compliance/g1-apc-v17-extraction-inventory-canon-review-2026-12-18.md`. The base contract-generation specification and canonical-hash addendum already require exact implementation behavior, canonical object identity, database-backed integration probes, negative mutation probes, machine-readable evidence, and fail-closed posture. They did not yet state implementation-grade anti-circularity rules for extraction inventories, extraction-derived validation, generated-document extraction, or extraction-shaped evidence. This addendum closes that specification gap.

This is a forward-looking specification amendment. It does not retroactively falsify the exact reviewed bytes of QA's v1.7 candidate or product-engineer's matrix v4. It does mean that matrix v4, which was reviewed as queue-stage complete before this addendum existed, is no longer a sufficient execution matrix for a future authorized landing unless a matrix v5 or exact equivalent incorporates the probes and evidence requirements below.

## 2. Exact governing artifact identities at issuance

Canonical LF/git-blob identities independently recomputed at reviewed head `dc9264f45b4ca2f339be45d76e0bc32fa1f28092`:

| Artifact | Canonical LF SHA-256 | Bytes | Lines |
|---|---|---:|---:|
| `lane-evidence/compliance/contract-generation-remediation-spec-2026-12-16.md` | `5277d72f63d25cb65b3ad6f04c1d379820c748e24cab96a5a680c82e140bb638` | 71,510 | 684 |
| `lane-evidence/compliance/contract-generation-remediation-canonical-hash-addendum-2026-12-17.md` | `2554eaaaa67c463729dcbeb2a3819a381877e3781d92450a46613474c0083fd9` | 17,398 | 203 |
| `lane-evidence/compliance/fixture-anticircularity-doctrine-canon-review-2026-12-18.md` | `7f464a3f5dec858630026d6261166083a879a52261e1bbdfb346b24d89f3fd5b` | 19,423 | 181 |
| `lane-evidence/compliance/g1-apc-v17-extraction-inventory-canon-review-2026-12-18.md` | `fba760333f5f786f383651b419e120b7813816e03c40627876656dae6f193faf` | 17,946 | 158 |
| `lane-evidence/qa-engineer/g1-apc-v17-machine-consumability-review-2026-12-18.md` | `92b5ad46769fb5aed6bf8fb7b65917befa0f759f910c41df19fdd132d86c032c` | 7,803 | 51 |
| `lane-evidence/product-engineer/relanding-probe-matrix-v4-2026-12-18.json` | `2d9c28ed859be73acdc2db309ac802140b4c9f9bfb7a67fd25f2e8a2bfc7e2bb` | 28,397 | 567 |
| `lane-evidence/product-engineer/relanding-matrix-v4-addendum-2026-12-18.md` | `400f1787054974d3b69e4df6fe1e0781a489f516f6cd6fa54e8cf00479a6bc69` | 4,693 | 36 |
| `lane-evidence/product-engineer/relanding-plan-canon-compliance-v2-2026-12-18.md` | `8f47421aafe151bf6b4cf10559ade4f64d9c0460759896aa9ab6bb96aeecb66c` | 8,907 | 63 |

The matrix-v4 JSON contains zero `extraction`, `circularity`, or probe-section-exactness machinery. That absence was not a defect when matrix v4 was reviewed because these gates had not yet been incorporated into the remediation specification. It is now a forward execution blocker under this addendum.

## 3. Scope of extraction validation

This addendum governs every extraction artifact, extraction profile, extraction-derived binding, generated-artifact parser, or machine-readable inventory used to specify, implement, validate, or evidence C-1/C-2/C-2A/H-0 closure. It applies to three planes:

1. **Canon/source extraction** — extraction from legal package markdown, canon extracts, requirements documents, probe specifications, or lane-canon source into requirement/probe inventories or bindings.
2. **Implementation/source extraction** — extraction from product source, field dictionaries, templates, migrations, tests, or database object definitions into implementation/evidence mappings.
3. **Generated-artifact extraction** — parsing or extracting controlled values, sections, unresolved lines, applicability facts, elections, matrix rows, or cross-document consistency facts from generated/rendered contract artifacts.

Direct database-backed behavior tests remain mandatory. This addendum does not replace them. It also does not require product-engineer to create a separate extraction profile where direct implementation tests are sufficient. However, product-engineer may not evade these gates by embedding extraction output into expected values, copying validator output into fixtures, or using an unvalidated extraction artifact as if it were independent evidence. Any extraction actually used in closure evidence must satisfy this addendum.

## 4. Governing anti-circularity rule

Extraction validation must prove **both** of the following independent properties:

1. **fidelity-of-copy** — declared byte ranges, line ranges, JSON pointers, generated-artifact sections, or object anchors reproduce the bytes/value they claim to reproduce; and
2. **correctness-of-selection** — those bytes/value are the semantically correct object, heading, section, line, field, control value, or binding target.

A validator that only recomputes extracted-content hashes, compares an extractor output to itself, validates line ranges copied from the same inventory, or compares implementation output to implementation-derived expectations is circular and insufficient. The validator must independently parse/reconstruct the authoritative source structure and compare the extraction artifact against that independently reconstructed structure.

The fixture-hallucination doctrine remains conjunctive: machinery-output-shaped validation evidence is admissible only when it is machine-produced by a real emitter or machine-verified against one **and** consumer-citation discipline binds the claim to what the validation actually proves. Extraction validation can prove extraction correctness; it cannot by itself prove runtime behavior, legal completeness, production correctness, contractor consent, or signing readiness.

## 5. Required extraction-inventory record shape

If an extraction inventory/profile is used for specification, implementation, validation, or closure evidence, every record must conform exactly to the following logical shape. Physical storage may use different file layout only if every logical field is present exactly or is mechanically traceable without loss.

```json
{
  "extractionSchemaVersion": "cg-extraction-inventory-v1",
  "canonicalizationVersion": "CG-CANON-JSON-1",
  "recordId": "<stable unique record identifier>",
  "bindingScope": "canon_source|implementation_source|generated_artifact|validation_evidence",
  "semanticClass": "markdown_heading|markdown_probe_section|legal_template_line|field_mapping|schema_constraint|generated_control_value|generated_unresolved_line|database_object|test_evidence",
  "semanticKey": "<exact stable key or identifier>",
  "requirementId": "<exact requirement/finding id or null>",
  "probeId": "<exact probe id or null>",
  "nullabilityReason": null,
  "sourceArtifact": {
    "artifactId": "<uuid-or-stable-id>",
    "artifactVersion": "<exact version>",
    "artifactSha256": "<64 lowercase hex>",
    "canonicalizationVersion": "CG-CANON-JSON-1",
    "byteLength": 0,
    "lineEndingClass": "lf|crlf|mixed|not_applicable",
    "mediaType": "<exact source media type>"
  },
  "anchorType": "byte_range|line_range|json_pointer|markdown_heading_path|sql_object_path|generated_section_path",
  "anchor": {},
  "extractedByteLength": 0,
  "extractedLineCount": null,
  "extractedBytesSha256": "<64 lowercase hex>",
  "extractedCanonicalLfSha256": null,
  "extractedCanonicalJsonSha256": null,
  "recordCanonicalJsonSha256": "<64 lowercase hex>"
}
```

Normative field requirements:

1. `extractionSchemaVersion` is exactly `cg-extraction-inventory-v1` for the first governed implementation. A successor requires additive versioning and fresh Compliance review.
2. `canonicalizationVersion` is exactly `CG-CANON-JSON-1`; canonical object hashing follows the canonical-hash addendum.
3. `recordId` is stable across successor inventories when semantic identity is unchanged. Display ordering, ordinal position, byte offset, and line number are not identity.
4. `bindingScope` and `semanticClass` use exactly the controlled tokens shown. Unknown tokens are schema-invalid.
5. If both `requirementId` and `probeId` are non-null, each must exactly match a governed requirement/finding/probe identifier and `nullabilityReason` must be null. If either identifier is null, `nullabilityReason` is mandatory and must be exactly one of `coverage_inventory_only` (neither requirement nor probe binding is applicable), `implementation_detail_not_requirement_bound` (a probe or implementation-detail record has no separate requirement binding), `negative_control_internal` (the record exists only as validation negative-space machinery), or `tombstoned_superseded` (the record is retired and carries a successor binding elsewhere). The reason must truthfully describe every null binding on the record.
6. `sourceArtifact.artifactSha256` is the exact raw-byte SHA-256 of the authoritative source artifact unless the artifact is itself a canonical JSON object, in which case the exact canonical artifact tuple rules of the canonical-hash addendum apply. Floating `HEAD`, `latest`, mutable title, or unversioned path references are invalid.
7. `lineEndingClass` must be measured, not assumed. Windows working-copy bytes, committed raw bytes, and canonical LF bytes must not be conflated.
8. `extractedBytesSha256` is always the SHA-256 of the exact selected representation. For byte/line anchors it is the exact selected source byte sequence. For `json_pointer` it is the canonical UTF-8 byte sequence of the resolved JSON value under `CG-CANON-JSON-1`. For generated-artifact sections it is the exact generated-artifact byte sequence selected. `extractedByteLength` is the byte length of that same representation. `extractedLineCount` is a nonnegative integer for text byte/line/generated-section selections and explicit `null` for non-text object selections. For text, `extractedCanonicalLfSha256` is additionally required. For canonical JSON objects, `extractedCanonicalJsonSha256` is additionally required and must equal the digest of the canonical representation used for `extractedBytesSha256` where the selected value is the whole object. Inapplicable digests must be explicit null, not absent.
9. `recordCanonicalJsonSha256` is a self-exclusion-aware hash of the schema-defined semantic input object. Mutable validation status, execution timestamps, and host paths are excluded; source identity, semantic identity, anchor, and extracted-content digests are included.
10. Unknown, additional, ORM, database-bookkeeping, display/cache, or implementation-only members in the canonical input are schema-invalid. Null and absent remain distinct.

## 6. Exact anchor contracts

The `anchor` object must exactly match its `anchorType`. Unknown extra anchor members are invalid.

| `anchorType` | Required exact members and semantics |
|---|---|
| `byte_range` | `byteStart` and `byteEndExclusive`, nonnegative safe integers, zero-based, `byteStart < byteEndExclusive`; selection is exact source bytes. |
| `line_range` | `lineStart` and `lineEndInclusive`, positive safe integers, one-based inclusive; `newlineSemantics` exactly `raw_lines` or `canonical_lf_lines`; selection must state whether line terminators are included through `includeTerminators` boolean. |
| `json_pointer` | `pointer` exact RFC 6901 JSON pointer string. `~0` and `~1` escaping are mandatory; missing keys, type mismatch, or duplicate alternate unescaping are failures. The resolved value/type must match the declared semantic class/key. |
| `markdown_heading_path` | `headingPath` ordered array of exact objects `{ "level": <integer>, "text": "<exact heading text>" }`; selected content must be independently reparsed as markdown headings. Regex-only substring matching is insufficient where heading hierarchy matters. |
| `sql_object_path` | `migrationVersion`, `objectType`, `objectSchema`, `objectName`, and where applicable `objectMember`; the referenced migration/schema bytes must be exact-hash pinned. |
| `generated_section_path` | `documentSlug`, `generatedArtifactSha256`, `sectionKey`, `fieldKey`, and optional `occurrenceIndex`; the generated artifact identity is exact and synthetic/nonproduction scope is explicit. |

Byte and line positions are validity metadata, not semantic identity. Inserting lines before an anchor must not silently preserve correctness merely because stale numeric positions still select stable but wrong bytes.

## 7. Mandatory semantic validation gates

Every governed extraction artifact or extraction-derived validation package must pass all of the following gates. These are semantic requirements independent of the probe IDs in section 9.

### 7.1 Form/content congruence

For every extraction record, the selected bytes/value must be inspected for the declared semantic class:

1. a `markdown_heading` selection must be a true markdown heading line at the declared level and must contain the exact semantic key, requirement identifier, or probe identifier it claims to identify;
2. a `markdown_probe_section` selection must begin at the true canonical probe heading and extend through exactly that heading's section under independently reconstructed markdown structure;
3. a `legal_template_line` selection must contain the declared legal marker/token or exact controlled text it claims to extract; normalized comparison rules must be explicit and must not erase legally material whitespace, numbering, or punctuation;
4. a `field_mapping` selection must resolve to the exact field key, document slug, and mapping semantics declared;
5. a `schema_constraint` selection must resolve to the exact database object/constraint and must not confuse a comment, test string, or similarly named object with the schema object;
6. a `generated_control_value` selection must identify exact document identity, section, field key, occurrence, typed value, unit, and source artifact hash;
7. a `generated_unresolved_line` selection must expose exact document/section/line identity and blocker classification, not merely an aggregate count;
8. `test_evidence` must identify exact test file, test name, command, exit code, and machine-readable result scope.

A wrong selection must fail even if the copied bytes hash exactly as declared.

### 7.2 Required-source coverage

The validator must independently derive the required coverage set from the authoritative source or governing specification and prove:

1. every required heading/probe/field/document/section/object is covered exactly once;
2. zero required entries are omitted;
3. zero duplicate entries exist;
4. zero blank, non-heading, non-section, wrong-artifact, or unclassified entries masquerade as valid coverage;
5. coverage cardinality and exact key membership match the independent reconstruction.

### 7.3 Requirement/probe binding section exactness

For every requirement or probe binding, the validator must independently reconstruct section membership or equivalent logical membership from raw source bytes. Declared bindings must equal that reconstruction exactly: no missing member, no extra member, no stale line-number inheritance, no ordering invention where ordering is semantic, and no cross-heading cascade.

Where the binding is a set rather than ordered sequence, the schema must declare set semantics explicitly. Where ordering is semantic, the ordering key must be explicit and stable.

### 7.4 Independent reconstruction and non-self-location

The validator may use the extraction artifact to know what claims are made, but may not use the extraction artifact as the locator that proves those claims. It must independently parse raw source bytes, markdown structure, JSON data, SQL object definitions, or generated artifact structure. Recompute checks are integrity controls only. A pass requires both independent semantic reconstruction and exact digest fidelity.

### 7.5 Negative-space mutation witnesses

The validation suite must include permanent negative witnesses proving that at least the following mutations are detected:

1. an anchor shifted to the wrong line/heading while extracted-content hashes still internally recompute;
2. insertion of lines before an anchored section with stale numeric line assignments;
3. omission of one required inventory entry;
4. duplication of one inventory entry or probe binding;
5. an extra binding not present in the independently reconstructed section;
6. wrong semantic class with correct copied bytes;
7. source-artifact hash/version mismatch;
8. generated-artifact controlled-value mutation by one cent, one basis point, one date, one enum value, one artifact hash, or one document slug.

Each negative witness must have `expectedResult:"fail"` and must actually fail for the specified semantic reason. A witness that fails only because the harness crashes, cannot parse, or produces an unrelated error is not a valid semantic witness.

### 7.6 Succession integrity

Successor extraction artifacts must preserve stable `recordId` identity for unchanged semantic entries, explicitly tombstone retired entries with successor pointers where applicable, and use additive supersession. Ordinals, array positions, byte offsets, and line numbers must not be treated as identity. In-place mutation of a previously relied-upon extraction artifact is invalid for closure evidence.

### 7.7 Consumer-citation scope

Every extraction-validation output must state the exact plane and source artifact validated. It may not claim that extraction correctness proves runtime behavior, generated-document legal correctness, production readiness, contractor consent, signing readiness, or completeness-audit coverage. Runtime claims require the separate database-backed/integration probes already required by the base specification.

## 8. Contract-generation-specific application

The gates apply concretely to C-1/C-2/C-2A/H-0 as follows.

1. **Applicability/election extraction.** Any extraction of TP-LP-004/036/040 applicability or election requirements must bind exact document/version/source lines to requirement identifiers. It may not infer affirmative consent from management input, test fixture convenience, or prose labels.
2. **Field-dictionary and template extraction.** Any inventory of field keys, template placeholders, control sections, or unresolved-line mappings must prove form/content congruence against actual source/template bytes. Missing acquisition/election/matrix mappings cannot be hidden by aggregate counts.
3. **Cross-document consistency extraction.** Extraction of controlled transaction terms from generated artifacts must identify exact document slug, artifact hash, section, field key, occurrence, typed value, and unit. Consistency comparison must use typed exact values, not merely identical rendered substrings.
4. **Unresolved-line extraction.** Scanner evidence must distinguish pre-signing material facts, future/signature completion blanks, and counsel/business blockers. Aggregate unresolved counts are insufficient; exact line/field identity and classification must be machine-visible.
5. **Financing-election extraction.** Exactly-one election, contractor affirmation, provider identity, template identity, and evidence-reference extraction must be validated against the artifact object, not narrative text. A polished rendered statement is not evidence of contractor action.
6. **Related-party matrix extraction.** Matrix rows must expose structured booleans/tri-states, basis points, evidence identity, counsel state, and row hashes. Narrative strings cannot satisfy structured extraction or semantic mutation witnesses.
7. **Canonical hash evidence.** Extraction evidence must use `CG-CANON-JSON-1` object identity where applicable. Recomputing a hash over the wrong selected bytes is a circularity example, not closure.
8. **Generated-artifact extraction.** F-ACC/F-WALK closure evidence must extract and compare controlled values from actual generated synthetic artifacts, not merely inspect input payloads or test fixtures.

## 9. Required acceptance probes

The base probes and canonical-hash probes remain binding. Add the following probes before Compliance can verify C-1/C-2/C-2A/H-0 closure if any governed extraction artifact or extraction-derived validation is used — and generated-artifact extraction is required for closure evidence regardless:

| Probe ID | Required pass condition |
|---|---|
| `XVAL-CG-EXTRACTION-SCHEMA-EXACT` | Every extraction record validates against `cg-extraction-inventory-v1`, exact controlled enums, exact source artifact tuple, exact anchor shape, exact digest/nullability rules, `CG-CANON-JSON-1`, and self-exclusion-aware record hashing. Unknown/additional canonical-input members fail. |
| `XVAL-CG-FORM-CONTENT-CONGRUENCE` | 100% of active extraction records satisfy class-specific form/content congruence. Zero wrong-heading, wrong-line, wrong-object, wrong-class, wrong-field, wrong-document, or correct-bytes/wrong-selection entries exist. |
| `XVAL-CG-REQUIRED-COVERAGE` | Independently derived required source coverage is exact: every required element covered exactly once, zero omissions, zero duplicates, zero blank/nonconforming entries. |
| `XVAL-CG-PROBE-SECTION-EXACTNESS` | For every requirement/probe binding, independently reconstructed section or logical membership exactly equals declared membership, with zero missing/extra/cross-section entries. |
| `XVAL-CG-INDEPENDENT-RECONSTRUCTION` | The validator independently reparses raw authoritative source/generated artifacts and does not use extraction output as its own locator. Disagreement between independent reconstruction and declared extraction fails closed. |
| `XVAL-CG-RECOMPUTE-NOT-SELF-SUFFICIENT` | A controlled wrong-selection fixture whose declared byte-range digest still recomputes fails form/content or binding validation. This proves recompute-only validation is not treated as sufficient. |
| `XVAL-CG-NEG-MISPLACED-ANCHOR` | A wrong-line/wrong-heading mutation is detected for the specified semantic reason even when copied bytes are internally consistent. |
| `XVAL-CG-NEG-STALE-LINE-ASSIGNMENT` | Inserting lines before an anchored section while retaining stale numeric assignments is detected; content-anchored correct reassignment passes only after semantic revalidation. |
| `XVAL-CG-NEG-COVERAGE-OMISSION` | Deleting one required inventory entry or required source element produces a coverage failure naming the omitted key. |
| `XVAL-CG-NEG-DUPLICATE-BINDING` | Duplicating an entry or adding an extra member to a probe/requirement binding produces an exact duplicate/extra-binding failure. |
| `XVAL-CG-GENERATED-ARTIFACT-EXTRACTION` | For F-ACC and F-WALK synthetic packages, controlled values are extracted from actual generated artifact bytes with exact document/section/field/occurrence identity; all expected positions are present exactly once; typed values match doctrine; one-cent/one-enum/one-hash mutations fail. |
| `XVAL-CG-EVIDENCE-SCOPE-CITATION` | Machine-readable validation output binds every pass claim to exact extraction plane, source artifact identity, synthetic scope, and what it does/does not prove. No extraction pass is cited as runtime, legal, production, consent, or signing-readiness proof. |
| `XVAL-CG-SUCCESSION-INTEGRITY` | Successor inventories preserve stable semantic IDs, use explicit tombstones/additive supersession, and never treat ordinals/positions as identity. In-place mutation of relied-upon artifacts is rejected. |

These probes are additive. They do not replace `APPLY-C1-CONGRUENCE`, `GEN-C2A-HARDFAIL`, `SIGN-C2A-GATE`, `PURCH-C2-SCHEDULE`, the H0 probes, the canonical `HASH-CG-*` probes, or database-backed integration evidence.

## 10. Required machine-readable evidence output

Every extraction-validation probe result must emit machine-readable evidence with at least this shape:

```json
{
  "probeId": "XVAL-CG-FORM-CONTENT-CONGRUENCE",
  "extractionSchemaVersion": "cg-extraction-inventory-v1",
  "canonicalizationVersion": "CG-CANON-JSON-1",
  "sourceArtifact": {
    "artifactId": "<uuid-or-stable-id>",
    "artifactVersion": "<exact version>",
    "artifactSha256": "<64 lowercase hex>",
    "canonicalizationVersion": "CG-CANON-JSON-1"
  },
  "bindingScope": "canon_source|implementation_source|generated_artifact|validation_evidence",
  "fixtureId": "<exact synthetic fixture or null>",
  "recordsEvaluated": 0,
  "recordsPassed": 0,
  "coverageRequired": 0,
  "coverageMissing": [],
  "coverageDuplicate": [],
  "semanticFailures": [],
  "negativeWitnesses": [
    {
      "witnessId": "<stable id>",
      "mutationClass": "<exact mutation class>",
      "expectedResult": "fail",
      "actualResult": "fail",
      "failureReason": "<exact semantic reason>"
    }
  ],
  "expectedResult": "pass",
  "actualResult": "pass",
  "claimScope": "<exact sentence-bound claim scope>",
  "notProven": ["runtime behavior", "legal sufficiency", "production readiness"],
  "validatorArtifactSha256": "<64 lowercase hex>",
  "evidenceArtifactSha256": "<64 lowercase hex>"
}
```

Exact integer fields are computed values in implementation evidence; zero appears above only as schema illustration. Empty arrays are meaningful only when the corresponding population is genuinely empty. Host-specific absolute paths, wall-clock dependence, and unversioned validator identity are prohibited. Evidence must be LF-only or carry exact measured newline provenance.

## 11. Effect on product-engineer matrix v4 and future execution planning

Product-engineer's matrix v4 was reviewed as queue-stage complete against the specification then in force. This addendum postdates it. Therefore:

1. matrix v4 remains accurate as a historical planning artifact at its exact bytes;
2. matrix v4 is not sufficient as the execution matrix for any future authorized re-landing after this addendum;
3. before implementation execution, product-engineer must publish matrix v5 or an exact equivalent binding every applicable probe in section 9 to implementation units, machine-readable evidence outputs, negative witnesses, database-backed scope where applicable, controlled diff surfaces, and rollback expectations;
4. extraction-validation machinery used for closure must itself be part of the controlled diff and validation evidence; an unreviewed validator cannot validate itself into authority;
5. the existing global gates remain unchanged: explicit authorization, exact base, migration-steward disposition, controlled diff, no freeze/write-lock violation, fresh post-authorization validation, and Viktor adversarial review.

## 12. Amended minimum closure definition

Section 7 of the base specification is amended by adding the following closure conditions:

1. every applicable probe in section 9 of this addendum passes at the then-current integration head;
2. wrong-selection, stale-line, omission, duplicate, and generated-artifact mutation negative witnesses fail for their specified semantic reasons;
3. extraction correctness is never cited as a substitute for database-backed runtime behavior, contractor consent, legal sufficiency, signing readiness, or production correctness;
4. matrix v5 or exact equivalent binds the extraction-validation probes before any future implementation execution;
5. Compliance independently verifies the extraction-validation evidence and records exact artifact hashes, probe outputs, negative-witness outcomes, and claim-scope boundaries in lane evidence.

The canon-compliance track remains open until those conditions and all pre-existing base-specification/canonical-hash closure conditions are satisfied.

## 13. Non-claims and unchanged constraints

This addendum modifies no product code, migration, schema, test, script, legal source, generated legal document, database state, production configuration, controlled fixture, or controlled evidence input. It does not authorize implementation, migration, re-landing, legal redlining, generated-document revision, database mutation, signing, activation, payroll, settlement, production scanning, freeze bypass, or batch landing. It does not close C-1/C-2/C-2A/H-0, any release-candidate blocker, any counsel/security-review requirement, or any completeness-audit deficiency.

Product-engineer remains implementation owner after explicit authorization. Compliance remains verification/canon steward. Viktor/adversarial review remains mandatory after the mechanical probe surface exists.
