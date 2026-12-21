# QA lane evidence — G1 acceptance-probe v0.4 machine-consumability review

**Date:** 2026-12-18T07:02:00Z
**Lane:** qa-engineer
**Scope:** narrow independent exact-hash/machine-consumability review for future fixture/probe harness readiness
**Reviewed design commit:** `e0ccee40c04eab35f94bbfbc01ab7a3692c0d1f0` on off-integration branch `devin/g1-domain-contract-v02-hardening`
**Integration head when review evidence was prepared:** `29767330fe834956428afd5abb8e68cc691c22fc`
**Review posture:** evidence-only. This review does not adopt the design, authorize implementation, authorize product/test/script changes, or satisfy Compliance/architecture review.

## 1. Exact inputs

Primary exact artifacts independently read as git blobs from the reviewed design commit, never from the Windows working-tree checkout:

| Artifact | Canonical LF SHA-256 | Bytes | LF lines |
|---|---:|---:|---:|
| `docs/HYBRID_OPERATING_MODEL_ACCEPTANCE_PROBE_CONTRACT.md` | `5fc54c20bdb80d658974a3ac929014f3e006b455f0cfca5b87ab92a4c064b3d6` | 80,658 | 1,043 |
| `docs/HYBRID_OPERATING_MODEL_PROBE_COVERAGE_MATRIX.json` | `0674f44019dfa59b142235a6a5d50133290ecdca2fe3163a4822515610de9a00` | 260,800 | 7,296 |

The matrix canonical JSON SHA-256 under `HS-CANON-JSON-1` independently recomputes as `e67f3bf28911e529860f4d1435872428fa93e2b14f983950d2d37e26fe3d1d46` over 198,556 canonical bytes.

Review machinery published with this evidence:

- `lane-evidence/qa-engineer/validate-g1-apc-v04-machine-consumability.py`
  - 23,925 bytes, 415 LF lines, SHA-256 `b5747048f41feefd715e1e0269ef91fb3bc86a9c8b0404386bbeb2a0e599a7b0`
- `lane-evidence/qa-engineer/g1-apc-v04-machine-consumability-validation-2026-12-18.json`
  - 14,756 bytes, 459 LF lines, SHA-256 `8c49bad42369daf3605fd7c263cbc0b7a937068ccf1863a38813a367d826058f`

Both evidence artifacts are LF-only and end with LF in the prepared working tree.

## 2. Mechanical result

Validator result: **FAIL — 29 of 31 checks PASS, 2 hard exactness checks FAIL**. The validation JSON therefore has `verdict: fail` and validator exit status 1.

Passing mechanical checks include:

- exact canonical LF identity for all pinned acceptance/design artifacts;
- canonical JSON recomputation for the controlled-vocabulary registry, governance-policy registry, and coverage matrix;
- exact matrix version/status shape for `HS-PROBE-COVERAGE-2026-12-18.v2`;
- exact 41/41 probe-ID correspondence between acceptance-probe headings and matrix rows;
- matrix cardinality: 41 probes and 86 rows;
- row/case/fixture/probe-case uniqueness;
- positive and negative coverage for every probe;
- controlled enum consistency;
- artifact/policy reference closure;
- exact pinned LF/canonical JSON identities in the artifact catalog;
- mandatory evidence-field coverage matching the declared `HybridProbeRunEvidence` field set exactly;
- `environmentRef` required wherever implementation, integration-negative, or replay tiers appear;
- all 86 `fixtureCaseSpecDigest` values recompute exactly under the now-declared row-minus-digest rule;
- explicit fixture-case digest construction text is present;
- explicit fixture-input digest text is present;
- all rows use probe version `HS-PROBE-CONTRACT-2026-12-18.v0.4` and fixture-case version `HS-FIXTURE-CASE-2026-12-18.v2`;
- artifact catalog versions no longer carry the v0.3-style status prose identified in the prior QA review;
- positive/negative outcome-class coherence;
- implementation-authorization boundary language remains present.

## 3. v0.4 improvements independently confirmed

Relative to QA's v0.3 review:

1. **MC-1 is closed.** The v0.4 acceptance contract now explicitly states that the logical fixture-case specification is the complete matrix row object with only `fixtureCaseSpecDigest` omitted, and that `fixtureCaseSpecDigest` is lowercase SHA-256 over the `HS-CANON-JSON-1` serialization of that row-minus-digest object. QA independently recomputed all 86 row digests under that rule.
2. **Validation-contract numbering is fixed.** Section 12 now numbers rules monotonically 1 through 15.
3. **Artifact-version prose is improved.** The artifact catalog entries checked by QA no longer embed candidate/context status prose in `artifactVersion` values.
4. **Fixture-input digest semantics are substantially more precise.** The contract distinguishes logical-input-specification digests from generated implementation input digests and requires fail-closed recomputation.

These are real exactness improvements. They do not overcome the remaining defects below.

## 4. Blocking findings

### APC-V04-1 — acceptance contract contains a false exact byte-count pin for the matrix

The v0.4 acceptance contract states that the coverage matrix has canonical JSON SHA-256 `e67f3bf28911e529860f4d1435872428fa93e2b14f983950d2d37e26fe3d1d46`, 7,296 canonical LF lines, and **260,896 canonical LF bytes**.

The exact v2 matrix blob in the same reviewed design commit is **260,800 canonical LF bytes**. The hash and line count are correct; the byte count is stale/incorrect. This is an internal exactness contradiction in the normative pin paragraph. A byte-exact machine consumer cannot satisfy both the stated byte count and the actual pinned artifact.

This is not a harmless editorial difference under the design's own exact-hash doctrine: the paragraph says repository byte identity and canonical JSON identity must be verified. QA therefore treats this as a hard machine-consumability failure requiring a corrected exact artifact and re-review.

### APC-V04-2 — v0.4 still calls itself a v0.3 acceptance-probe contract in section 1

Section 1 begins: “This v0.3 acceptance-probe contract composes …” even though the artifact is v0.4 and declares canonical probe-contract version `HS-PROBE-CONTRACT-2026-12-18.v0.4`.

This stale self-version reference is a second exactness contradiction. It is small, but the contract's machine-consumability posture depends on exact immutable identity rather than informal version labels. It must be corrected in a new exact artifact version.

### APC-V04-3 — MC-2 remains unresolved: row-array ordering and uniqueness semantics are still undeclared

The v0.4 candidate does not answer the array-semantics question from QA's v0.3 review. Under `HS-CANON-JSON-1`, array order affects canonical bytes and therefore affects every row-minus-digest value. The design still does not explicitly declare whether row arrays are semantic ordered tuples, dependency order, interface order, canonically sorted sets, or multisets.

Independent measurements across all 86 rows:

| Array field | Unique orderings | Rows lexicographically sorted | Observation |
|---|---:|---:|---|
| `tiers` | 5 | 86/86 | consistently lexsorted, but no rule says this is mandatory or semantic |
| `requiredArtifactRefKeys` | 1 | 0/86 | one uniform non-lexsorted ordering, apparently deliberate but undeclared |
| `requiredPolicyKeys` | 16 | 0/86 | multiple orderings; no dependency/order semantics stated |
| `mandatoryEvidenceFields` | 1 | 0/86 | one uniform ordering matching interface declaration order, but not declared as canonical |

Six rows still contain duplicate `requiredPolicyKeys` entries. QA does not claim duplicates are inherently wrong; the defect is that the schema does not say whether duplicates are meaningful multiset multiplicity, harmless redundancy, or invalid input. Because those arrays are digest inputs, this ambiguity prevents independent implementation without reverse-engineering intentional ordering conventions.

### APC-V04-4 — fixture-input digest selection is ambiguous for rows carrying both design and implementation-family tiers

The v0.4 fixture-input digest rule speaks of “design_structural rows” and “implementation-capable rows.” However 18 matrix rows carry `design_structural` together with at least one of `implementation_executable`, `integration_negative`, or `replay_verification`.

The contract does not explicitly say that the digest rule is selected by the evidence envelope's `probeTier` rather than by static row classification. A strict reader can therefore apply both the design-row rule and the implementation-capable-row rule to the same matrix row. The intended behavior is inferable in context, but machine-consumable exactness should not depend on inference. The corrected contract should state the selection rule explicitly, for example by binding digest semantics to the evidence-envelope `probeTier` and forbidding cross-tier reuse.

## 5. Non-blocking observations

- The v0.3 non-monotonic validation numbering issue is fixed; no residual numbering warning fired.
- The matrix intentionally omits self-referential digests for itself and the acceptance contract and instead relies on external exact pins plus independent recomputation. QA did not treat that bootstrap choice as a defect because the v0.4 contract states it explicitly.
- The design still does not bind each row to an exact expected `ControlledReasonCode` or enumerated reason-code set. QA continues to treat that as non-blocking at this design stage because negative outcome classes and negative control classes are machine-visible, but exact reason expectations would improve replay precision.
- QA did not assess domain correctness, legal/compliance sufficiency, architecture adoption, or whether the probe set is substantively adequate for G1. Those decisions belong to Compliance/architecture/CTO review.

## 6. QA recommendation

**Continue the design HOLD. Do not treat v0.4 as machine-consumable or forward it as review-ready until an exact corrective v0.5 candidate is produced and re-reviewed.**

Minimum corrective scope requested:

1. correct the matrix canonical LF byte count in the acceptance contract to the exact recomputed value;
2. remove the stale v0.3 self-reference;
3. declare ordering and uniqueness semantics for every digest-relevant matrix array, and either canonicalize or explicitly justify the observed orderings/duplicates;
4. define fixture-input digest selection by evidence-envelope `probeTier` or another exact rule that resolves rows carrying both design and implementation-family tiers.

## 7. Boundaries

This review:

- does not authorize implementation in `app/`, `lib/`, `db/`, `tests/`, or `scripts/`;
- does not claim a physical fixture registry exists;
- does not execute implementation-tier probes;
- does not satisfy Compliance or architecture review;
- does not approve batch landing or integration;
- does not use confidential V4/V5 oracle contents;
- does not mutate product state, database state, or the reviewed off-integration branch.

QA's seeded consent-semantics repair and twelve-case golden-fixture harness remain previously completed. This review supplies exact probe-contract/machine-consumability feedback so future G1 implementation evidence can drop into a waiting test bed only after the design exactness defects are corrected and implementation is separately authorized.
