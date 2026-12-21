# QA lane evidence — G1 acceptance-probe v0.6 machine-consumability review

**Date:** 2026-12-18T07:47:05Z
**Lane:** qa-engineer
**Scope:** narrow independent exact-hash/machine-consumability review for future fixture/probe harness readiness
**Reviewed design commit:** `aba7d64af3818a9518c14f394ec67246756f113e` on off-integration branch `devin/g1-domain-contract-v02-hardening`
**Integration head when review evidence was prepared:** `0c67d6e74925fd51efbbeee35449d1c677b47de4`
**Review posture:** evidence-only. This review does not adopt the design, authorize implementation, authorize product/test/script changes, or satisfy Compliance/architecture review.

## 1. Exact inputs

Primary exact artifacts independently read as git blobs from the reviewed design commit, never from the Windows working-tree checkout:

| Artifact | Canonical LF SHA-256 | Bytes | LF lines |
|---|---:|---:|---:|
| `docs/HYBRID_OPERATING_MODEL_ACCEPTANCE_PROBE_CONTRACT.md` | `e91ce5b96c8829fd1dff64974416012621860730850c205b89971f5ee58a7d19` | 84,062 | 1,053 |
| `docs/HYBRID_OPERATING_MODEL_PROBE_COVERAGE_MATRIX.json` | `6a0e27639deb62400f0c3c0cc8cce148147e79b00da30e1930ccf6b44d69f268` | 260,610 | 7,290 |

The matrix canonical JSON SHA-256 under `HS-CANON-JSON-1` independently recomputes as `4e8d9aad3d4cb361ad9d8562b8253174cc46a47bb19a9ea52676d2e513690d68` over 198,420 canonical bytes.

The reviewed design commit touches only:

- `docs/HYBRID_OPERATING_MODEL_ACCEPTANCE_PROBE_CONTRACT.md`
- `docs/HYBRID_OPERATING_MODEL_PROBE_COVERAGE_MATRIX.json`

Review machinery published with this evidence:

- `lane-evidence/qa-engineer/validate-g1-apc-v06-machine-consumability.py`
  - 28,862 bytes, 479 LF lines, SHA-256 `ed367a2b6227fa9e02fda92812f20a7d8d4d01dbe91e71d8789f1f2d6d55dfb8`
- `lane-evidence/qa-engineer/g1-apc-v06-machine-consumability-validation-2026-12-18.json`
  - 14,793 bytes, 503 LF lines, SHA-256 `db4d7060902360ec383ba17f78cec1d808f338d1737740007d9edbce13b6278c`

Both machinery/output artifacts are LF-only in the prepared working tree and in their staged git blobs.

## 2. Mechanical result

Validator result: **PASS-WITH-WARNINGS — 37 of 37 mechanical checks PASS, 0 hard mechanical failures, 2 semantic exactness warnings**.

Passing mechanical checks include:

- exact canonical LF identity for all pinned acceptance/design artifacts;
- canonical JSON recomputation for the controlled-vocabulary registry, governance-policy registry, and coverage matrix;
- exact matrix version/status shape for `HS-PROBE-COVERAGE-2026-12-18.v4` and `HS-PROBE-COVERAGE-SCHEMA-2`;
- exact 41/41 probe-ID correspondence between acceptance-probe headings and matrix rows;
- matrix cardinality: 41 probes and 86 rows;
- row/case/fixture/probe-case uniqueness;
- positive and negative coverage for every probe;
- controlled enum consistency;
- artifact/policy reference closure;
- exact pinned LF/canonical JSON identities in the artifact catalog;
- mandatory evidence-field coverage matching the declared `HybridProbeRunEvidence` field set exactly;
- `environmentRef` required wherever implementation, integration-negative, or replay tiers appear;
- all 86 `fixtureCaseSpecDigest` values recompute exactly under the declared row-minus-digest rule;
- explicit fixture-case digest construction text is present;
- explicit probe-tier-selected fixture-input digest text is present;
- all rows use probe version `HS-PROBE-CONTRACT-2026-12-18.v0.6` and fixture-case version `HS-FIXTURE-CASE-2026-12-18.v4`;
- the acceptance contract's matrix pin prose exactly matches the matrix canonical JSON hash, 7,290 lines, and 260,610 canonical LF bytes;
- the acceptance contract exactly self-references v0.6 and carries no stale v0.0-v0.5 self-reference;
- zero duplicate entries in row artifact/policy arrays;
- all row-array fields are duplicate-free and UTF-8 byte-wise lexicographically sorted in 86/86 rows;
- all `schemaControlledValues.*` arrays are duplicate-free canonical sorted sets;
- top-level rows are canonical UTF-8 byte-wise ordered by `(probeId, caseId)`;
- every `rowId` exactly equals `probeId + '/' + caseId`;
- positive/negative outcome-class coherence;
- implementation-authorization boundary language remains present;
- validation-contract numbering remains monotonic 1 through 15.

Measured matrix state:

| Measurement | Value |
|---|---:|
| probes | 41 |
| rows | 86 |
| positive rows | 41 |
| negative rows | 45 |
| unique fixture cases | 86 |
| unique fixture-case digests | 86 |
| duplicate reference rows | 0 |
| rows with design plus implementation-family tiers | 18 |

## 3. v0.4 findings independently dispositioned

QA verifies that v0.6 closes every blocking finding from the v0.4 review:

1. **APC-V04-1 closed.** The acceptance contract now states the exact matrix canonical LF byte count, 260,610, matching the actual pinned v4 matrix blob.
2. **APC-V04-2 closed.** Section 1 now says “This v0.6 acceptance-probe contract”; no stale v0.3/v0.4/v0.5 self-reference remains.
3. **APC-V04-3 closed for the coverage matrix.** `HS-PROBE-COVERAGE-SCHEMA-2` normatively declares duplicate-free logical-set semantics and UTF-8 byte-wise lexicographic ordering for row arrays, controlled-value arrays, and top-level rows. QA independently verified the declared ordering and zero duplicates.
4. **APC-V04-4 closed.** The controlling fixture-input digest selector is now explicitly the evidence envelope's `probeTier`, never the static union of matrix-row tiers. The rule covers the 18 rows that carry both `design_structural` and implementation/integration/replay tiers and forbids cross-tier evidence reuse.

These are substantial corrections. The v0.6 acceptance/matrix pair is mechanically coherent under the checks above.

## 4. Remaining blocking semantic exactness findings

The mechanical PASS does not end the machine-consumability review. While verifying the v0.6 corrections, QA applied the same canonical-array and digest-construction standards to the evidence/extraction schemas themselves. Two broader exactness defects remain. They are not regressions introduced by v0.6; they are pre-existing design gaps made visible now that the matrix-side ordering/digest semantics are exact.

### APC-V06-1 — digest-participating evidence arrays still lack ordering and uniqueness semantics

`HS-CANON-JSON-1` requires every array order either to be semantically fixed by the schema or canonicalized by an explicitly named sort rule. `HS-PROBE-EVIDENCE-2` and its nested artifact/extraction schemas contain digest-participating arrays, but the acceptance contract does not declare whether they are semantic ordered tuples, producer-ordered multisets, or duplicate-free logical sets, nor does it name canonical sort keys.

Affected arrays include:

- `ExactProbeArtifactRef.sourceRefs` at design-contract line 109;
- `HybridProbeRunEvidence.pinnedDesignRefs` at line 197;
- `HybridProbeRunEvidence.fixtures` at line 216;
- `HybridProbeRunEvidence.failureReasonCodes` at line 224;
- `DesignStructuralExtraction.crossReferenceDigests` at line 924.

`probeRunEvidenceDigest` is defined at line 257 as SHA-256 over the canonical evidence object excluding `probeRunEvidenceDigest` itself. Because canonical JSON preserves array order, permuting any of those arrays changes the evidence digest unless the schema canonicalizes or semantically fixes the order. The contract does not say which permutation is valid, whether duplicates are meaningful, or whether duplicate entries are invalid. Matrix rows now solve this problem for matrix arrays, but the solution has not been extended to the evidence envelope that future probes must emit.

This is a machine-consumability blocker because independent evidence producers and verifiers cannot yet determine whether two evidence objects differing only in array order are the same logical evidence, different evidence, or schema-invalid evidence.

### APC-V06-2 — `HS-DESIGN-EXTRACT-1` digest inputs are not yet reproducibly schema-exact

Section 9.7 says a normative extraction input object contains `extractionGrammar`, exact artifact identity, `requirementId`, `requirementClass`, `sectionAnchor`, `requirementOrdinal`, nullable `tableRowKey`, inclusive byte start, exclusive byte end, SHA-256 of the extracted byte slice, canonically ordered resolved cross-reference IDs/digests, and contradiction-check input digest. It then defines `extractedObjectDigest` as SHA-256 over “that canonical extraction input object excluding the digest field itself.”

This is not yet implementable as a byte-identical independent recomputation protocol:

1. exact member names, types, requiredness, nested object shape, and artifact-identity embedding for the extraction input object are not defined;
2. the exact inclusive/exclusive byte-offset field names and integer representation are not defined;
3. the exact shape of each resolved cross-reference ID/digest item is not defined;
4. “canonically ordered” does not name a sort rule or sort key as required by the canonical grammar;
5. duplicate cross-reference semantics are undeclared;
6. the input object list does not itself identify a digest field, making “excluding the digest field itself” ambiguous;
7. `contradictionCheckDigest` input construction is not defined at all;
8. no exact versioned extraction profile is pinned that could supply these missing member-level rules.

A versioned implementation could choose reasonable names and rules, but two independent implementations would not be compelled to choose the same bytes. That is the same class of defect QA previously flagged as MC-1: digest construction must be normative, not inferable.

## 5. Non-blocking observations

- The v0.6 matrix-side array canonicality correction is exact and independently verified; APC-V06-1 concerns evidence/extraction arrays, not the already-fixed matrix arrays.
- Eighteen rows still carry both design and implementation-family tiers, but that is now acceptable because v0.6 explicitly selects fixture-input semantics by evidence-envelope `probeTier` and forbids cross-tier reuse.
- The matrix artifact catalog uses short document artifact versions such as `v0.6` for the acceptance contract while rows use the exact canonical probe-contract identifier `HS-PROBE-CONTRACT-2026-12-18.v0.6`. QA does not treat this as a blocker because the document declares `v0.6` as its artifact version and `probeVersion` carries the canonical contract identifier, but a future revision could make that relationship even more explicit.
- The design still does not bind each matrix row to an exact expected `ControlledReasonCode` or enumerated reason-code set. QA continues to treat that as non-blocking at this design stage because negative outcome classes and negative control classes are machine-visible.
- QA did not assess domain correctness, legal/compliance sufficiency, architecture adoption, or whether the probe set is substantively adequate for G1. Those decisions belong to Compliance/architecture/CTO review.

## 6. QA recommendation

**Continue the design HOLD. Do not treat v0.6 as fully machine-consumable or forward it as review-ready until an exact corrective v0.7 candidate is produced and re-reviewed.**

Minimum corrective scope requested:

1. declare ordering, duplicate, and multiplicity semantics for every digest-participating array in `HS-PROBE-EVIDENCE-2`, `ExactProbeArtifactRef`, and `DesignStructuralExtraction`; either fix semantic tuple meanings or define exact canonical logical-set sort keys;
2. add negative controls for permuted, duplicate, and semantically ambiguous evidence-array use;
3. specify `HS-DESIGN-EXTRACT-1` extraction digest inputs with exact member names, types, requiredness, nested object shapes, byte-offset fields, cross-reference item shape/order/uniqueness, contradiction-input construction, and digest-minus-field construction, or pin an exact versioned extraction profile that does so;
4. add negative extraction vectors proving wrong byte boundaries, wrong member names/shapes, wrong cross-reference ordering, duplicate cross-references, and wrong contradiction-input digests fail closed.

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
