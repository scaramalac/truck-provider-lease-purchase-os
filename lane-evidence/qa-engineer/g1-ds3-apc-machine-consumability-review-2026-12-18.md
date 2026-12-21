# QA independent review — G1 DS3/APC machine consumability and fixture-scaffolding readiness (2026-12-18)

Date: 2026-12-18 UTC
Lane: qa-engineer
Review claim: heartbeat line in `18f949573511e97de9f9a514f7616861fceb66f9` before verdict execution
Reviewed design commit: `b5b9f4edfe51ae49369e5f2b46310abc309384bd`
Candidate branch: `devin/g1-domain-contract-v02-hardening`
Integration canon at review start: `18f949573511e97de9f9a514f7616861fceb66f9`
Scope: narrow QA review of exact artifact identity, machine consumability of the probe coverage matrix, and readiness of future executable fixture/probe scaffolding
Verdict: **mechanical machine-consumability PASS-with-warnings (25/25 structural checks), but QA recommends continued design HOLD pending exactness amendments MC-1 and MC-2**

This is an evidence-only independent review. It is not a Compliance canon-adoption decision, not CTO/architecture approval, not implementation authorization, not a product probe harness, not batch input, and not certification evidence.

## 1. Exact artifacts reviewed

The review read git blobs directly from design commit `b5b9f4edfe51ae49369e5f2b46310abc309384bd`, avoiding Windows checkout CRLF mutation. Canonical LF identities independently reproduced:

| Artifact | Canonical LF SHA-256 | Bytes | Lines |
|---|---|---:|---:|
| `docs/HYBRID_OPERATING_MODEL_ACCEPTANCE_PROBE_CONTRACT.md` | `bd7d094813b703409474a503b101fa5eb307a6a90dd19194f74f55fe67791ff9` | 77,724 | 1,037 |
| `docs/HYBRID_OPERATING_MODEL_PROBE_COVERAGE_MATRIX.json` | `d286fa9a10c71dae625cf855366570b58e523ce15d88c79a475e635d191e18fc` | 260,896 | 7,296 |
| `docs/HYBRID_OPERATING_MODEL_GOVERNANCE_POLICY_REGISTRY.json` | `9e5701a8a9e8d87c299184dae084654150f614d320273de323370a6272a2d0e5` | 65,159 | 1,594 |
| `docs/HYBRID_OPERATING_MODEL_CONTROLLED_VOCABULARY_REGISTRY.json` | `302fa118d098dbc947a23e2528f8714440bc62099631cd5adadbb9f87d2d8dba` | 164,680 | 4,912 |

Canonical JSON identities independently reproduced under the review's restricted RFC-8785-style integer-only canonicalizer:

| JSON artifact | Canonical JSON SHA-256 | Canonical bytes |
|---|---|---:|
| governance policy registry | `ad6de23c012f94171723125927ee2672aae94f6701ba45dbe27a7b913e7afb11` | 49,647 |
| probe coverage matrix | `bda40b1c545779f737d2c3f3f2e291abe478e0b091de1a6c9e8e781e2b7e086c` | 198,652 |
| controlled vocabulary registry | `085cd476beb99739437448cf296a43dabf00e38e6338a2c8df44f177a8a98931` | 109,645 |

## 2. Mechanical probe result

Machine validation artifact:

- script: `lane-evidence/qa-engineer/validate-g1-ds3-apc-machine-consumability.py`
- output: `lane-evidence/qa-engineer/g1-ds3-apc-machine-consumability-validation-2026-12-18.json`
- script sha256: `750d9afe0dc7da10297ece8634dbce91aa99bccd635550d77c89de88ec1a6b75`
- output sha256: `f33a7da9e3eed81ea271230e0194b80cb47364d95f0de630ae345fe865ed1caf`
- command: `python lane-evidence/qa-engineer/validate-g1-ds3-apc-machine-consumability.py --commit b5b9f4edfe51ae49369e5f2b46310abc309384bd --json-out lane-evidence/qa-engineer/g1-ds3-apc-machine-consumability-validation-2026-12-18.json`
- result: exit 0, **25/25 checks PASS**, zero failed checks

Positive mechanical facts:

1. all ten exact design/context artifacts are present at the expected canonical LF digests, byte counts, and line counts with zero CR bytes;
2. all three machine-readable JSON artifacts recompute to the expected canonical JSON digests and byte counts;
3. matrix version is exactly `HS-PROBE-COVERAGE-2026-12-18.v1`, schema version `HS-PROBE-COVERAGE-SCHEMA-1`, status `candidate_design_off_integration`, digest algorithm `sha256`, digest encoding `lowercase_hex`;
4. exactly 41 distinct contract probe headings exactly match 41 distinct matrix probe IDs;
5. exactly 86 matrix rows are present: 41 positive rows and 45 negative rows;
6. every probe has at least one positive and at least one negative row;
7. row IDs, case IDs, fixture cases, and probe/case pairs are unique;
8. controlled enum values are internally consistent for control class, outcome class, fixture-case version, negative-control class, probe version, audit class, and tier;
9. all required artifact and policy keys resolve to catalog entries, and catalog LF/canonical JSON pins match the exact extracted artifact bytes;
10. the mandatory evidence-field set exactly matches the 42 fields represented by `HybridProbeRunEvidence`, including the nested `policyRefs.*` members;
11. implementation/integration/replay-tier rows all require `environmentRef`;
12. all positive rows expect `accepted_within_scope`; no negative row expects `accepted_within_scope`;
13. all 86 declared `fixtureCaseSpecDigest` values are unique;
14. all 86 digests recompute exactly under the inferred rule described in MC-1;
15. the acceptance contract preserves the explicit no-implementation/no-harness/no-product authorization boundary.

## 3. Amendment-required finding MC-1 — fixture-case digest construction is implicit, not normative

The matrix rows' `fixtureCaseSpecDigest` values are mechanically reproducible, but only after reverse-engineering the producer's construction.

Observed exact rule: for every row, the declared digest equals lowercase SHA-256 over the `HS-CANON-JSON-1` canonical serialization of the **complete row object excluding only the `fixtureCaseSpecDigest` field**. That input includes `rowId`, probe identity/version, case identity, control/outcome class, fixture identity/version, input class, negative-control class, artifact/policy references, mandatory evidence fields, audit class, and tiers.

The acceptance contract says design-tier evidence must independently recompute the matrix row's `fixtureCaseSpecDigest`, but it does **not** normatively state that input-object construction. An implementer must infer or reverse-engineer:

- whether `rowId` is digest input;
- whether required artifact/policy references are digest input;
- whether mandatory evidence fields and audit class are digest input;
- whether tiers and expected outcome class are digest input;
- whether the digest means a narrow fixture-input specification digest or a broader coverage-row binding digest.

Those are not interchangeable semantics. A fixture-input specification digest and a coverage-row binding digest change for different reasons. Under the candidate's own exactness doctrine, independent recomputation cannot depend on producer behavior inference.

Required correction before machine-consumability adoption: define the exact digest input schema in the acceptance contract or matrix schema, including field inclusion/exclusion and naming/meaning. Either:

1. explicitly ratify the current construction as a **coverage-row logical-case-binding digest** and rename/document it accordingly; or
2. introduce a distinct canonical logical fixture-case specification object whose digest is independent of coverage/evidence metadata, while separately digesting the coverage-row binding.

Any correction changes digests and therefore requires a new matrix version, canonical JSON/LF repinning, and acceptance-contract repinning.

## 4. Amendment-required finding MC-2 — array ordering/uniqueness semantics are undeclared even though ordering affects canonical identity

`HS-CANON-JSON-1` states that arrays are ordered and that their order must either be semantically fixed by the schema or canonicalized by an explicitly named sort rule. The coverage matrix contains multiple arrays whose order changes canonical JSON bytes and therefore changes every inferred row digest:

| Field | Observed ordering facts |
|---|---|
| `tiers` | lexicographically sorted in 86/86 rows; 5 unique order combinations |
| `requiredArtifactRefKeys` | one stable ordering across 86/86 rows; not lexicographically sorted, apparently dependency/order-of-context |
| `mandatoryEvidenceFields` | one stable ordering across 86/86 rows; not lexicographically sorted, apparently interface declaration order |
| `requiredPolicyKeys` | 16 distinct orderings across 86 rows; not lexicographically sorted |

The candidate does not explicitly declare whether these arrays are semantic ordered tuples, dependency order, interface order, canonically sorted sets, or accidental producer order. That omission matters because canonical JSON makes their order byte-significant.

The same review found six rows with duplicate `requiredPolicyKeys` entries:

- `G1-FROZEN-SURFACE-BOUNDARY/FROZEN-BOUNDARY-NEG-1` and positive counterpart duplicate `probe_coverage_matrix`;
- `G1-VOCAB-REGISTRY-ARTIFACT/VOCAB-REGISTRY-NEG-1` and positive counterpart duplicate `vocabulary_registry`;
- `SNAP-FACT-ACTOR-IDENTITY/SNAP-IDENTITY-NEG-1` and positive counterpart duplicate `vocabulary_registry`.

The contract does not prohibit duplicate policy keys, but neither does it define whether duplicates are meaningful. If the arrays are sets, duplicates are accidental and should be removed. If they are ordered multisets, the semantic meaning of duplication must be stated. Current bytes are internally consistent, but not implementation-grade self-describing.

Required correction before machine-consumability adoption: declare ordering and uniqueness semantics for each array field, normalize or explicitly ratify current ordering, remove or justify duplicates, and repin the matrix/acceptance contract.

## 5. Non-blocking observations

1. Validation-contract numbering is non-monotonic: items run `1` through `12`, then `15`, `13`, `14`. This is editorial, but exact structural extraction systems often use ordinal identity; it should be corrected in the next revision.
2. Rows bind negative-control classes and expected outcome classes, but do not bind exact expected `ControlledReasonCode` values. That is not a present Compliance violation because the contract requires emitted failure reason codes to resolve to the controlled registry rather than requiring per-row expected reason codes. It does mean future harnesses can verify broad outcome class but not exact reason-code precision from the matrix alone.
3. Every row carries an audit requirement class stronger than `not_required`, including design-structural rows. This is conservative and not inherently contradictory, but the contract describes `not_required` as possible for pure synthetic design structural extraction when the matrix says so. The matrix never says so. If intentional, the design should state that all probe evidence, including pure extraction evidence, is audit-bearing.
4. `environmentRef` is mandatory in every row, including design-only rows. This is stricter than the optional design-tier escape and is acceptable if intentional, but the design should say whether that is deliberate conservative evidence policy or simply uniform row generation.

## 6. Consequence for the QA V5/G1 executable-scaffolding mission

The already landed V5 golden-fixture harness (`6005bce`) remains valid for the separate V5 twelve-golden-case domain track. This DS3/APC matrix is broader hybrid-operating-model acceptance machinery, not a replacement for those twelve V5 golden cases.

For the DS3/APC design suite:

1. QA can already reuse the validated canonicalization, exact-git-blob identity, matrix parsing, probe/case coverage, controlled-enum, artifact-pin, and digest-recomputation logic as the foundation of a future matrix-validation harness.
2. QA must **not** treat implementation-tier executable fixtures as ready. The candidate explicitly says no physical fixture registry exists and none is claimed before implementation authorization.
3. QA should not write product/test/script probe implementation under the active freeze or before CTO/architecture and Compliance adopt corrected design artifacts.
4. Once MC-1/MC-2 are corrected and the design is adopted, the next QA infrastructure unit should be a freeze-compliant proposal for:
   - canonical matrix loader/validator;
   - exact artifact-pin resolver;
   - fixture-registry schema validator;
   - deterministic synthetic fixture-builder interface;
   - `HS-PROBE-EVIDENCE-2` envelope builder/validator;
   - positive/negative execution dispatcher keyed by probe ID and tier.

## 7. Review verdict

Mechanical exact-byte and matrix-structure review: **PASS**, 25/25 checks.

QA machine-consumability recommendation: **HOLD pending MC-1 and MC-2**. The candidate is substantially machine-readable and unusually exact compared with ordinary prose design documentation, but it is not yet self-describing enough for independent executable harness construction because core digest-input and array-order semantics must currently be inferred from producer output.

This verdict is narrow. It does not reverse or preempt Compliance review of DS3-R1 through DS3-R4/APC-R1 through APC-R5, does not adjudicate the governance access algorithm semantically, does not authorize design landing, does not authorize probe implementation, and does not close G1-DOM-00 or any V5/G1 gate.
