# QA lane evidence — G1 acceptance-probe v0.7 machine-consumability review

**Date:** 2026-12-18T08:29:47Z
**Lane:** qa-engineer
**Scope:** narrow independent exact-hash/machine-consumability review for future fixture/probe harness readiness
**Reviewed design commit:** `96cc06e2be616da7fb9173aaecb9894c22ff7f18` on off-integration branch `devin/g1-domain-contract-v02-hardening`
**Integration head when review evidence was prepared:** `673dbec245698c3b1ab691594be8c490a3bfd9a1`
**Review posture:** evidence-only. This review does not adopt the design, authorize implementation, authorize product/test/script changes, or satisfy Compliance/architecture review.

## 1. Exact inputs

Primary exact artifacts independently read as git blobs from the reviewed design commit, never from the Windows working-tree checkout:

| Artifact | Canonical LF SHA-256 | Bytes | LF lines |
|---|---|---:|---:|
| `docs/HYBRID_OPERATING_MODEL_ACCEPTANCE_PROBE_CONTRACT.md` | `5aefacec04e534162fae3f0bd1282a81900793a61b163dfe2302d4ecc6805d3e` | 92,543 | 1,125 |
| `docs/HYBRID_OPERATING_MODEL_PROBE_COVERAGE_MATRIX.json` | `242abb302a52bd802c7e8952131d27e2d06ae759b505276a3b382415c1ac51f2` | 272,790 | 7,622 |

The matrix canonical JSON SHA-256 under `HS-CANON-JSON-1` independently recomputes as `32c7d214f288a0374560aa29938b43a0ab36f761cbe2cef0438d9b9002634558` over 207,744 canonical bytes.

The reviewed design commit touches only:

- `docs/HYBRID_OPERATING_MODEL_ACCEPTANCE_PROBE_CONTRACT.md`
- `docs/HYBRID_OPERATING_MODEL_PROBE_COVERAGE_MATRIX.json`

Its direct file-history predecessor for this design line is v0.6 commit `aba7d64af3818a9518c14f394ec67246756f113e`. `git diff-tree --check` for the reviewed commit produced no whitespace errors.

Review machinery published with this evidence:

- `lane-evidence/qa-engineer/validate-g1-apc-v07-machine-consumability.py`
  - 41,147 bytes, 662 LF lines, SHA-256 `90126b2fa32472986a63ff6cab6cb09a6bcdec5580a053d7e4f6896beaa403af`
- `lane-evidence/qa-engineer/g1-apc-v07-machine-consumability-validation-2026-12-18.json`
  - 16,219 bytes, 567 LF lines, SHA-256 `bc544ef2a2661b77f8bb287dc335541d69e3bdd89d2172dddf20d78ddc56bd1e`

Both machinery/output artifacts are LF-only in the prepared working tree and have no trailing-whitespace lines. Python compilation of the validator passed; the temporary `__pycache__` product was removed and is not evidence.

## 2. Structural validation result

Validator result: **FAIL — 43 of 45 structural/exactness checks PASS, 2 hard machine-consumability exactness checks FAIL, 1 coordinated-scope warning**.

Passing checks include:

- exact canonical LF identity for all pinned acceptance/design artifacts;
- canonical JSON recomputation for the controlled-vocabulary registry, governance-policy registry, and coverage matrix;
- exact matrix version/status shape for `HS-PROBE-COVERAGE-2026-12-18.v5` and `HS-PROBE-COVERAGE-SCHEMA-2`;
- exact 41/41 probe-ID correspondence between acceptance-probe headings and matrix rows;
- matrix cardinality: 41 probes and 90 rows;
- row/case/fixture/probe-case uniqueness;
- positive and negative coverage for every probe;
- controlled enum consistency;
- artifact/policy reference closure;
- exact pinned LF/canonical JSON identities in the artifact catalog;
- mandatory evidence-field coverage matching the declared `HybridProbeRunEvidence` field set exactly;
- `environmentRef` required wherever implementation, integration-negative, or replay tiers appear;
- all 90 `fixtureCaseSpecDigest` values recompute exactly under the declared row-minus-digest rule;
- explicit fixture-case digest construction and probe-tier-selected fixture-input digest rules;
- all rows use probe version `HS-PROBE-CONTRACT-2026-12-18.v0.7` and fixture-case version `HS-FIXTURE-CASE-2026-12-18.v5`;
- acceptance-contract matrix pin prose exactly matches canonical JSON hash, 7,622 lines, and 272,790 canonical LF bytes;
- exact v0.7 self-reference and no stale v0.0-v0.5 self-reference;
- zero duplicate entries in row artifact/policy arrays;
- all row-array fields duplicate-free and UTF-8 byte-wise lexicographically sorted in 90/90 rows;
- all `schemaControlledValues.*` arrays duplicate-free canonical sorted sets;
- top-level rows canonical UTF-8 byte-wise ordered by `(probeId, caseId)`;
- every `rowId` exactly equals `probeId + '/' + caseId`;
- explicit evidence-array logical-set, ordering, duplicate, and unsorted-invalid rules;
- explicit non-recursive `ProbeArtifactIdentityRef` supersession boundary;
- exact `DesignStructuralExtraction`, `DesignStructuralExtractionInput`, `DesignStructuralCrossReference`, and `DesignStructuralContradictionCheckInput` member shapes;
- explicit extraction digest-minus-field and contradiction-input digest construction text;
- all four new v0.7 negative rows present with negative/rejected outcomes;
- matrix `probe_evidence_schema` policy identity advanced to `HS-PROBE-EVIDENCE-3`;
- positive/negative outcome-class coherence;
- implementation-authorization boundary language remains present;
- validation-contract numbering remains monotonic 1 through 15.

Measured matrix state:

| Measurement | Value |
|---|---:|
| probes | 41 |
| rows | 90 |
| positive rows | 41 |
| negative rows | 49 |
| unique fixture cases | 90 |
| unique fixture-case digests | 90 |
| duplicate reference rows | 0 |
| rows with design plus implementation-family tiers | 22 |
| pure `design_structural` rows | 8 |
| rows with requirement-binding fields | 0 |
| missing Compliance coordinated probe IDs measured | 5 |

## 3. v0.6 and DS5 findings dispositioned

### Closed or materially corrected

1. **APC-V06-1 / DS5-R1 closed.** v0.7 expressly declares digest-participating evidence/extraction arrays duplicate-free logical sets with canonical serialization order. Scalar arrays sort by UTF-8 byte-wise lexicographic scalar order; object arrays sort by UTF-8 byte-wise lexicographic order of complete canonical object serializations. Duplicates and unsorted arrays are schema-invalid rather than verifier-normalized. The rule expressly covers `sourceRefs`, `pinnedDesignRefs`, `fixtures`, `failureReasonCodes`, `crossReferences`, and nested extraction arrays.
2. **APC-V06-2 schema-construction portion closed.** v0.7 now supplies exact extraction input/output member names, nested shapes, requiredness, byte basis, inclusive/exclusive byte-offset fields, extracted-byte digest rule, cross-reference object shape, cross-reference digest-minus-field construction, contradiction-input object shape, canonical array ordering, and self-reference prohibition.
3. **DS5-R5 closed.** `supersedesArtifactRef` is now non-recursive `ProbeArtifactIdentityRef | null`, so a nested superseded reference cannot itself carry unbounded recursive supersession/source-reference structure. The contract also requires finite, acyclic, tenant-consistent, forward-only chains.
4. **Matrix hardening remains intact.** The v0.6 canonical matrix ordering, row digest, probe-tier fixture digest, exact version, and cardinality controls continue to pass at v0.7 cardinality 41/90.

These are substantial corrections. The evidence-envelope and extraction schemas are much closer to machine-consumable form.

### Explicitly not closed by software-factory's own scope mapping

Software-factory's supplement correctly states that v0.7 does not close:

- DS5-R3 requirement coverage binding and tier-necessity rationale;
- DS5-R4 evidence nullability and conditional audit/environment semantics;
- the coordinated successor probe-family additions required by Compliance.

QA independently confirms the measurable matrix state behind that non-closure: zero of 90 rows carry `requirementId` or `requirementIds`; all 90 rows list `environmentRef` and `auditEventRef` as mandatory evidence fields, including all 8 pure `design_structural` rows; the matrix still has no per-row nullable/conditional-requiredness metadata. The following Compliance-named probe families are absent: `G1-PROBE-EVIDENCE-ARRAY-CANONICALITY`, `G1-DESIGN-EXTRACTION-DIGEST-PROFILE`, `G1-PROBE-ARTIFACT-SUPERSESSION-BOUND`, `G1-PROBE-REQUIREMENT-COVERAGE-BINDING`, and `G1-PROBE-EVIDENCE-NULLABILITY-CONGRUENCE`.

Those items are not counted as regressions because software-factory explicitly scoped v0.7 narrowly. They remain coordinated-design-adoption blockers.

## 4. New hard machine-consumability findings

The v0.7 exact schema corrections expose a remaining generation-side reproducibility gap. Digest construction is now exact once a completed extraction object is supplied, but the contract still does not machine-bind how an extractor derives the complete requirement inventory and digest-input populations from the artifact. Two hard exactness checks therefore fail.

### APC-V07-1 — extraction-profile generation content is not machine-bound

`HS-DESIGN-EXTRACT-PROFILE-2026-12-18.v1` is named as the first exact extraction profile, but the profile content needed to generate reproducible extraction objects is not present as an exact machine-readable artifact or embedded policy.

Measured state:

- the profile version occurs three times in the acceptance contract and nowhere else in the reviewed artifact set;
- no coverage-matrix artifact or policy catalog key identifies an extraction-profile artifact/policy;
- no exact requirement inventory exists for the stable normative requirement identifiers the extractor must emit;
- no machine-readable anchor/ordinal assignment table exists for `sectionAnchor`, `requirementOrdinal`, or `tableRowKey` selection;
- no exact byte-range selection/minimality algorithm or profile vector set exists beyond the general boundary rules;
- no reference-selection closure says whether `crossReferences` are direct-only, transitive, typed by reference class, or otherwise bounded;
- no exact population rule says which other extraction outputs belong in `comparedRequirementExtractionDigests`.

The exact digest-input schema tells a verifier how to recompute a digest from a populated input object. It does not tell two independent extractors how to choose the same requirement set, cross-reference set, compared extraction digest set, or byte-minimal ranges from the same artifact bytes. Two conforming implementations can therefore emit different extraction objects while both satisfy the visible member schema. That defeats the contract's independent reproducibility objective.

### APC-V07-2 — contradiction ruleset and contradiction-class vocabulary are undefined

`DesignStructuralContradictionCheckInput` pins literal version `HS-DESIGN-CONTRADICTION-RULES-2026-12-18.v1`, but that version identifies no machine-readable ruleset artifact, registry entry, embedded policy, or controlled class vocabulary.

Measured state:

- `HS-DESIGN-CONTRADICTION-RULES-2026-12-18.v1` occurs exactly once in the reviewed artifact set, as the TypeScript literal in the acceptance contract;
- no coverage-matrix artifact or policy catalog key contains a contradiction-rules artifact/policy;
- the controlled-vocabulary registry contains no contradiction-class vocabulary;
- the governance-policy registry contains no contradiction ruleset;
- the acceptance contract defines no exact machine-readable `contradiction_*` class identifiers;
- `detectedContradictionClasses` remains `string[]`, with no controlled enum or exact class-binding rule.

The prose says extractors must detect dangling references, dependency inversion, duplicate IDs with different meanings, stale hashes, conflicting conditional rules, and unauthorized claims, but it does not assign exact class tokens, predicates, severity/result mapping, or rule-artifact digests. Consequently `contradictionCheckDigest` has an exact container shape but not a reproducible semantic input population. A verifier can recompute whatever digest a producer supplies, yet cannot determine whether the correct contradiction classes fired or whether the producer omitted a contradiction.

## 5. Coordinated-scope warning

QA records one warning rather than a hard v0.7 regression: software-factory expressly does not represent this candidate as the full coordinated DS4/DS5 successor. Under Compliance's v0.6 canon review, design adoption remains blocked independently of APC-V07-1/2 until at least requirement coverage binding, evidence nullability/conditional audit congruence, upstream DS4 residuals, and required probe-family additions are remediated or explicitly dispositioned.

Accordingly, even a narrow QA PASS on APC-V07-1/2 alone would not be design adoption, implementation authorization, or Compliance closure.

## 6. QA recommendation

**Continue the design HOLD. Do not treat v0.7 as fully machine-consumable or forward it as implementation-ready.**

Minimum corrective successor scope requested:

1. pin or embed an exact machine-readable extraction-profile artifact/policy for `HS-DESIGN-EXTRACT-PROFILE-2026-12-18.v1` or its successor, including exact requirement inventory, stable IDs, anchor/ordinal/table-row assignments, byte-range selection/minimality rules, direct/transitive reference-selection closure, and compared-extraction population rules;
2. pin or embed an exact contradiction-rules artifact/policy for the contradiction-rules version or successor, with controlled machine-readable contradiction class identifiers, predicates, outcome mappings, and exact artifact/policy digest identity;
3. add matrix negative/positive rows for wrong extraction-profile identity, missing requirement inventory entries, wrong ordinal/anchor assignment, wrong reference-selection closure, wrong compared-extraction population, unregistered contradiction class, missing contradiction class, and wrong contradiction-rules artifact digest;
4. coordinate with Compliance rather than unilaterally expanding scope: DS5-R3, DS5-R4, upstream DS4 residuals, and the named successor probe families remain open coordinated-candidate scope.

## 7. Boundaries

This review:

- does not authorize implementation in `app/`, `lib/`, `db/`, `tests/`, or `scripts/`;
- does not claim a physical fixture registry exists;
- does not execute implementation-tier probes;
- does not satisfy Compliance or architecture review;
- does not approve batch landing or integration;
- does not use confidential V4/V5 oracle contents;
- does not mutate product state, database state, or the reviewed off-integration branch.

QA's seeded consent-semantics repair and twelve-case golden-fixture harness remain previously completed. This review supplies exact probe-contract/machine-consumability feedback so future G1 implementation evidence can drop into a waiting test bed only after extraction-generation exactness, contradiction-rules exactness, and the coordinated Compliance scope are corrected and implementation is separately authorized.
