# QA lane evidence — G1 acceptance-probe v0.8 machine-consumability review

**Date:** 2026-12-18T09:40:52Z
**Lane:** qa-engineer
**Scope:** narrow independent exact-hash/machine-consumability review for future fixture/probe harness readiness
**Reviewed design commit:** `d7553b4851cdc45b3eda5e5752223d1823068517` on off-integration branch `devin/g1-domain-contract-v02-hardening`
**Integration head when review evidence was prepared:** `54fe4c74ecb6c0776e274aa3017443b8f886c4cc`
**Review posture:** evidence-only. This review does not adopt the design, authorize implementation, authorize product/test/script changes, or satisfy Compliance/architecture review.

## 1. Exact inputs

Primary exact artifacts independently read as git blobs from the reviewed design commit, never from the Windows working-tree checkout:

| Artifact | Canonical LF SHA-256 | Bytes | LF lines |
|---|---|---:|---:|
| `docs/HYBRID_OPERATING_MODEL_ACCEPTANCE_PROBE_CONTRACT.md` | `e037f803399ec2bf7013ea2e1d66b59dd1352e4ca4d0c9593fc3f282861df54a` | 103,804 | 1,215 |
| `docs/HYBRID_OPERATING_MODEL_PROBE_COVERAGE_MATRIX.json` | `b94943d8434ff8a02ae5c2de5a39b0281556ebd4221f2e7c9825500f08e2713b` | 319,121 | 8,858 |
| `docs/HYBRID_OPERATING_MODEL_DESIGN_EXTRACTION_PROFILE.json` | `89a76a4f81e27a0d349e0e7f0fcc3a27f6eb96a1503fe87c9cf6a6004a2351d9` | 1,167,914 | 30,248 |
| `docs/HYBRID_OPERATING_MODEL_DESIGN_CONTRADICTION_RULES.json` | `39262a883c17394bf0334f18ddb8054015871f9ffec25fd8244c4d451e79f41f` | 18,317 | 407 |

All four hashes, byte counts, and line counts independently recompute exactly as software-factory published. Canonical JSON digests under `HS-CANON-JSON-1` independently recompute as:

- matrix: `01e22e7cd7e08e7ff5816b5a790da2d4dd1f1c92443b69cd967c2cd247649327` (243,403 canonical bytes)
- extraction profile: `eafb6ef93e71125f2fb68f1f77bc4870a03b8fd71c61ba4419c95cf1c192752a` (927,706 canonical bytes)
- contradiction rules: `68b8308286d91f3fc50c83586ddb90729e5a1ebd2e9afce540ad16fcddee2ddf` (15,026 canonical bytes)

Review machinery published with this evidence:

- `lane-evidence/qa-engineer/validate-g1-apc-v08-machine-consumability.py`
  - 60,230 bytes, 890 LF lines, SHA-256 `9547ed46957e0c7b3e0c527bdc61d411f207ea662df432c4dc9dd89f942b9395`
- `lane-evidence/qa-engineer/g1-apc-v08-machine-consumability-validation-2026-12-18.json`
  - 18,586 bytes, 632 LF lines, SHA-256 `ec6db58f389c62c4e5f65a80316fc638777f66d597471bf5b06ae045177a6f82`

Both artifacts are LF-only with zero trailing-whitespace lines. Python compilation of the validator passed; the temporary `__pycache__` product was removed and is not evidence.

## 2. Verdict

**PASS-WITH-WARNINGS — 51/51 machine-consumability checks PASS, 0 hard failures, 2 warnings.**

**APC-V07-1 and APC-V07-2 are both CLOSED.** Every QA machine-consumability hard finding issued against this design line (MC-1, MC-2, APC-V04-1..4, APC-V06-1, APC-V06-2, APC-V07-1, APC-V07-2) is now closed at exact reviewed bytes. QA has no remaining hard machine-consumability findings against the v0.8 candidate within its narrow declared scope.

QA therefore lifts its machine-consumability HOLD as far as QA's narrow review mandate extends. Design adoption, the openly incomplete coordinated DS4/DS5 residuals, and implementation authorization remain entirely with Compliance/CTO coordinated review — see section 4.

## 3. Independent verification beyond software-factory self-validation

The validator confirmed every software-factory self-validation claim and additionally probed semantics the candidate did not self-check:

| Independent probe | Result |
|---|---|
| All 1,670 inventory extracted-byte SHA-256 values recompute against canonical LF artifact bytes | PASS — 1,670/1,670 verified |
| Byte-range/line-span congruence: every entry's byte range is exactly the byte span of its declared source lines (line-start offsets recompute) | PASS — 0 failures in 1,670 entries |
| Inventory requirement IDs unique | PASS — 1,670/1,670 unique |
| Zero duplicate (artifactKey, requirementOrdinal) pairs | PASS |
| Ordinal sequencing: contiguous 1..N per artifact with consistent per-artifact prefixes (APC/GRAM/SRC/ENT/SNAP/DOM/PLAN), ordinal order matching inventory order within each artifact | PASS — all 7 artifacts |
| Requirement-ID assignment discipline: all 56 `canonical_heading` entries carry the pre-existing canonical uppercase identifier as requirement ID **and that identifier is byte-present inside the extracted byte range**; all 1,360 leaf items and 254 table rows carry `HSREQ-` birth IDs | PASS — consistent with the declared birth-assignment/succession rule, zero violations |
| Inventory array ordering is fully principled: contiguous artifact blocks in exact `artifactCoverage` order, byte-offset monotonic within each block | PASS (sequence semantics are declared authoritative-as-embedded by the no-reorder rule; ordering does not participate in extraction digest inputs) |
| Direct requirement references: all resolve inside the inventory, no self-references, all duplicate-free canonically ordered sets; 24 entries carry direct references | PASS |
| Inventory form classification: independent random sample of 40 entries — all 40 extracted byte ranges match their declared form grammar (3 canonical headings, 28 leaf items, 9 table rows) | PASS — zero mismatches |
| Matrix row digests | PASS — 102/102 `fixtureCaseSpecDigest` recompute under the declared row-minus-digest rule |
| Matrix cardinality advance | PASS — 44 probe IDs, 102 rows (44 positive/58 negative), positive+negative coverage for every probe |
| New probe families | PASS — `G1-DESIGN-EXTRACTION-DIGEST-PROFILE` (1 positive + 7 negative rows), `G1-DESIGN-EXTRACTION-PROFILE-ARTIFACT-EXACTNESS` (1+1), `G1-CONTRADICTION-RULES-ARTIFACT-VOCABULARY` (1+1) all present and digest-reproducible |
| Every matrix row pins both `design_extraction_profile` and `design_contradiction_rules` | PASS — 102/102 rows |
| New artifact classes `extraction_profile`/`contradiction_ruleset` present in controlled artifact-class vocabulary | PASS |
| Row array canonicality | PASS — all row arrays UTF-8 lexicographically sorted, zero duplicates, top-level rows canonically ordered by (probeId, caseId) |
| Self-referential digest bootstrap | PASS — matrix/APC catalog entries carry null digests with explicit bootstrap rules instead of impossible self-embedding; the cyclic extraction-profile coverage entry for the APC carries an explicit null-reason |
| Interface exactness | PASS — `DesignStructuralExtractionInput` gains exact `extractionProfileIdentity`/`contradictionRulesIdentity`; output gains `extractionProfileRef`/`contradictionRulesRef`; contradiction input gains `contradictionRulesIdentity`; all versions repinned to v2/v0.8/v6; digest construction text binds identities exactly |
| Contradiction ruleset integrity | PASS — 12/12 rules: class vocabulary exactly matches rule classIds, all predicate kinds defined, outcome mappings present with exact key shape, evaluation model exact, ruleset-local vocabulary ownership with explicit non-amendment boundary |
| Acceptance-contract matrix pin prose | PASS — exact canonical JSON hash, 8,858 lines, 319,121 bytes |
| Self-version reference | PASS — exactly `This v0.8 acceptance-probe contract`, zero stale v0.0–v0.7 self-references |

## 4. Warnings and non-blocking observations

**Warning 1 — severity/outcome vocabularies implicit.** Contradiction-rule `severity` tokens (`blocking`, `inconclusive_blocking`) and outcome-mapping tokens (`fail`, `inconclusive`, `continue_other_rules`) are not declared as controlled vocabularies anywhere — they are machine-derivable only by scanning the exact rules artifact. Digest construction is unaffected; contradiction-evaluation implementers must enumerate tokens from the artifact itself. One deliberate semantic asymmetry verified as coherent, not defective: `contradiction_incomplete_inventory_coverage` maps `ifClassFires` to `inconclusive` (not `fail`), because inventory incompleteness honestly precludes a machine verdict — consistent with its `inconclusive_blocking` severity and the design's coverage-boundary honesty.

**Warning 2 — coordinated scope openly incomplete.** Software-factory honestly discloses v0.8 does not close DS4-R1..R4, DS5-R3/R4, or the coordinated successor probe families. Still missing: `G1-PROBE-EVIDENCE-ARRAY-CANONICALITY`, `G1-PROBE-ARTIFACT-SUPERSESSION-BOUND`, `G1-PROBE-REQUIREMENT-COVERAGE-BINDING`, `G1-PROBE-EVIDENCE-NULLABILITY-CONGRUENCE` (4 probe IDs; `G1-DESIGN-EXTRACTION-DIGEST-PROFILE` is now present). Zero rows carry requirement-binding fields (DS5-R3 open). These are sequencing items for Compliance/CTO, not QA machine-consumability defects.

**Observations (non-blocking):**

- Predicate evaluation algorithms are structured but semi-formal (step lists plus informal formal-predicate notation). Two careful implementers can implement them consistently, but they are not machine-verifiable logic. Digest/extraction reproducibility — QA's narrow mandate — does not depend on them.
- The extraction inventory is bootstrap-honest: prose paragraphs, nested prose, fenced code, and JSON policy members are out of inventory coverage and cannot produce machine structural PASS by omission. This boundary is explicitly declared and machine-enforceable through `contradiction_incomplete_inventory_coverage`.
- Matrix rows overlapping `design_structural` with implementation-family tiers number 34; the probeTier-selector rule continues to resolve input-digest selection exactly.

## 5. Disposition recommendation

Within QA's narrow machine-consumability mandate: **the v0.8 candidate is machine-consumable**. Two independent implementers can now derive identical extraction digest inputs, identical contradiction-check inputs, and identical fixture-case specifications from exact pinned bytes alone — the standard every prior review in this line measured against.

QA does not adopt the design. Adoption, coordinated-residual sequencing (DS4/DS5), and any implementation authorization remain with Compliance and CTO/architecture review. No product/test/script implementation is authorized or implied by this review.

## 6. Verification hygiene

- Validator executed against exact design commit `d7553b4851cdc45b3eda5e5752223d1823068517` reading git blobs only.
- Python compile check: PASS.
- Host provenance: Windows local supporting review; all byte measurements are canonical git-blob bytes, immune to checkout CRLF state.
- No product, test, script, seed, or database state was mutated.
