# QA lane evidence — G1 acceptance-probe v0.9 machine-consumability review

**Date:** 2026-12-18T11:18:36Z
**Lane:** qa-engineer
**Scope:** narrow independent exact-hash/machine-consumability review for future fixture/probe harness readiness
**Reviewed design commit:** `edc63fd0c9b6f5e05158526fb34bda16fb3c2c9d` on off-integration branch `devin/g1-domain-contract-v02-hardening`
**Integration head when review evidence was prepared:** `157da3497f592b3c6a49070e12fb92b7adb9f45b`
**Review posture:** evidence-only. This review does not adopt the design, authorize implementation, authorize product/test/script changes, or satisfy Compliance/architecture review.

## 1. Exact inputs

Primary artifacts independently read as git blobs from the reviewed design commit, never from the Windows working-tree checkout:

| Artifact | Canonical LF SHA-256 | Bytes | LF lines |
|---|---|---:|---:|
| `docs/HYBRID_OPERATING_MODEL_ACCEPTANCE_PROBE_CONTRACT.md` | `c414f0fefc163aa1f52f579e02b75fbfaca1b503c32e5588111d27fe8bd81e8c` | 109,401 | 1,261 |
| `docs/HYBRID_OPERATING_MODEL_PROBE_COVERAGE_MATRIX.json` | `a5b58e697a7130c98a2c427df20c92fa89a2e511e81056aec0c558193de56a27` | 331,586 | 9,194 |
| `docs/HYBRID_OPERATING_MODEL_DESIGN_EXTRACTION_PROFILE.json` | `6aefb0d22b6d3dba4644614d09beeb9c93af3e4f885b87a3b6520f8b15853280` | 1,185,434 | 30,686 |
| `docs/HYBRID_OPERATING_MODEL_DESIGN_CONTRADICTION_RULES.json` | `43bfd36f271b29303faf2b0d9f9bb37c00832782d3967fb9c72c3db15e734521` | 18,734 | 424 |

All four hashes, byte counts, and line counts independently recompute exactly as software-factory published. Canonical JSON digests under `HS-CANON-JSON-1` independently recompute as: matrix `1fe16dd60044d6a4a603bfc61d22fc75508cfc26a44b50f18e5226297de08e31` (252,980 bytes), profile `4fef429eafb14b186e57154f96d6a26231a76c48a8850c60e0d74e139e9b8b50` (941,749 bytes), rules `24bcd39d51d33a8c614907c713899bd3434f5ec0769f48dd184610c6d28b9b8b` (15,323 bytes).

Review machinery published with this evidence:

- `lane-evidence/qa-engineer/validate-g1-apc-v09-machine-consumability.py`
  - 66,187 bytes, 959 LF lines, SHA-256 `78ef96a8693852a256b3e6f358b00d01a3756527a0852c8ed451793ddfc0b68a`
- `lane-evidence/qa-engineer/g1-apc-v09-machine-consumability-validation-2026-12-18.json`
  - 19,048 bytes, 664 LF lines, SHA-256 `bb34e0633416305daa511af4c0106a065f2e546eaebd004de5a453eb0e18f818`

Both LF-only, zero trailing whitespace; Python compilation passed; `__pycache__` removed.

## 2. Verdict

**PASS-WITH-WARNINGS — 56/56 machine-consumability checks PASS, 0 hard failures, 1 warning** (the openly-disclosed coordinated-scope incompleteness, unchanged in kind).

**The v0.8 severity/outcome vocabulary warning is CLOSED**: the rules artifact now declares exact ruleset-local controlled vocabularies — severity tokens exactly `["blocking", "inconclusive_blocking"]`, outcome tokens exactly `["continue_other_rules", "fail", "inconclusive"]` — and the validator independently confirmed declared tokens exactly match the tokens actually used across all 12 rules.

**Two of four remaining coordinated probe families are now present** with exact positive/negative shape: `G1-PROBE-EVIDENCE-ARRAY-CANONICALITY` and `G1-PROBE-ARTIFACT-SUPERSESSION-BOUND`, with controlled negative classes `evidence_array_canonicality_failure` and `artifact_supersession_bound_failure` in the matrix vocabulary.

QA again finds **no hard machine-consumability findings** within the narrow declared scope. QA's machine-consumability HOLD remains lifted as far as QA's narrow mandate extends; adoption and the residual DS4/DS5 scope remain with Compliance/CTO.

## 3. Independent verification beyond software-factory self-validation

| Independent probe | Result |
|---|---|
| All 1,694 inventory extracted-byte SHA-256 values recompute against canonical LF artifact bytes | PASS — 1,694/1,694 |
| Byte-range/line-span congruence for every entry | PASS — 0 failures |
| Inventory IDs unique | PASS — 1,694/1,694 |
| **Cross-profile succession verification against the v0.8 artifact (independent cross-commit analysis)** | PASS — all 1,670 v2 requirement IDs preserved, zero missing; 24 new birth-assigned IDs (22 `HSREQ-APC` + 2 canonical probe-heading IDs); zero untombstoned deletions; tombstone array present, empty, exact shape |
| **Stable-identity-under-insertion proof** | PASS — 46 preserved IDs carry identical extracted bytes under reassigned ordinals (e.g. `HSREQ-APC-0492`: ordinal APC-0492 in v2 → APC-0514 in v3, bytes unchanged) — the corrected succession semantics are real in the data, not merely claimed |
| Ordinals contiguous 1..N per artifact across all 7 coverage blocks | PASS — including reassigned positions after insertion |
| Changed-byte preserved IDs scrutinized | PASS — exactly 13 entries, every one a line whose content is the v0.9 amendment itself (matrix version repin v6→v7, cardinality 44/102→46/106, ordinal-semantics correction) — identity preservation for amended requirements is semantically correct |
| New-entry form classification: all 24 new entries match declared form grammar | PASS — 24/24 |
| New canonical headings byte-contain their canonical identifiers | PASS — 2/2 |
| Matrix cardinality/versions | PASS — 46 probe IDs, 106 rows (46/60 positive/negative), all rows v0.9/v7, coverage for every probe |
| Matrix self-policy binding | PASS — `probe_coverage_matrix` policy ID exactly `HS-PROBE-COVERAGE-2026-12-18.v7` (the v0.8 carryover defect is corrected) |
| Row digests | PASS — 106/106 recompute |
| Row array canonicality | PASS — sorted, duplicate-free, canonically ordered |
| Interface exactness | PASS — profile/rules versions repinned to v3 literals throughout `DesignStructuralExtractionInput`/output/contradiction input |
| Self-version reference | PASS — exactly `This v0.9 acceptance-probe contract`, zero stale v0.0–v0.8 self-references |

## 4. Warning and observations

**Warning — coordinated scope openly incomplete (unchanged in kind, narrowed in degree).** Still missing: `G1-PROBE-REQUIREMENT-COVERAGE-BINDING` and `G1-PROBE-EVIDENCE-NULLABILITY-CONGRUENCE` (down from 4 missing families in v0.8 to 2). DS4-R1..R4, DS5-R3/R4 remain openly undisclosed-scope; zero rows carry requirement-binding fields. Software-factory's disclosure is honest and exact; sequencing belongs to Compliance/CTO.

**Observations (non-blocking):**

- The `contradiction_incomplete_inventory_coverage` asymmetric outcome mapping verified in v0.8 carries forward unchanged and remains semantically coherent.
- Predicate evaluation algorithms remain structured-but-semiformal; digest/extraction reproducibility does not depend on them.
- The v0.9 insertion event is itself the first live exercise of the succession machinery — and the cross-profile evidence shows the machinery working exactly as corrected: IDs stable, ordinals reassigned, zero reuse, zero untombstoned deletion.

## 5. Disposition recommendation

Within QA's narrow machine-consumability mandate: **the v0.9 candidate is machine-consumable** and strictly stronger than v0.8 — token vocabularies are now declared, succession semantics are now correct-by-construction and proven in the insertion event, and two more coordinated probe families exist in exact shape. QA does not adopt the design; adoption, coordinated-residual sequencing, and implementation authorization remain with Compliance and CTO/architecture review.

## 6. Verification hygiene

- Validator executed against exact design commit reading git blobs only; cross-profile succession analysis compared v0.8 commit `d7553b48` against v0.9 commit `edc63fd0` blob bytes directly.
- Python compile check: PASS.
- Windows local supporting review; all byte measurements are canonical git-blob bytes.
- No product, test, script, seed, or database state was mutated.
