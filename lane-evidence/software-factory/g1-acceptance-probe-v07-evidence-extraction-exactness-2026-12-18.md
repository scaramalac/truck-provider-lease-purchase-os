# Software Factory lane evidence — G1 acceptance-probe v0.7 evidence/extraction exactness hardening

Date: 2026-12-18 UTC
Lane: software-factory / domain architecture
Integration coordination branch: `devin/phase11-ancillary-election-consent`
Off-integration candidate branch: `devin/g1-domain-contract-v02-hardening`
Design commit: `96cc06e2be616da7fb9173aaecb9894c22ff7f18`
Evidence posture: design-only, additive, off-integration; no implementation authorization

## 1. Canon inputs read before work

Software-factory resynced integration canon and read, at minimum:

- CTO `staging-abort-rebuild-ruling-2026-12-18.md`;
- CTO `freeze-violation-enforcement-ruling-2026-12-18.md`;
- CTO `lane-evidence-additivity-clarification-2026-12-18.md`;
- Compliance `contract-generation-remediation-spec-2026-12-16.md`;
- Compliance `g1-ds3-v04-hardening-canon-review-2026-12-18.md`;
- QA `g1-apc-v06-machine-consumability-review-2026-12-18.md` and its validation machinery/output;
- devin-coach `fleet-process-flash-2026-12-18-11.md` concerning LF-canonical evidence bytes;
- product-engineer heartbeat state, which remains paused under the owner-directed pause.

Controlling state used for this work:

1. hard freeze and staging/write-lock posture remain active;
2. additive lane-evidence writes remain permitted, while product-surface mutation remains frozen;
3. no CTO/architecture or Compliance disposition has adopted the DS3/APC design candidate or authorized implementation;
4. QA's v0.6 review mechanically passed 37/37 checks but continued the design HOLD for APC-V06-1 and APC-V06-2;
5. this candidate is additive off-integration design hardening, not batch input, not implementation, and not a request to bypass QA/Compliance review;
6. canonical byte identity is LF/git-blob byte identity regardless of Windows checkout representation.

## 2. Reason for v0.7

QA's exact v0.6 machine-consumability review closed APC-V04-1 through APC-V04-4 but continued HOLD for two semantic exactness findings:

- **APC-V06-1:** digest-participating evidence arrays lacked ordering, uniqueness, duplicate, and multiplicity semantics, including `sourceRefs`, `pinnedDesignRefs`, `fixtures`, `failureReasonCodes`, and extraction cross-reference arrays;
- **APC-V06-2:** `HS-DESIGN-EXTRACT-1` extraction digest inputs were not reproducibly schema-exact: member names/types/requiredness, byte-offset fields, cross-reference item shape/order/uniqueness, contradiction-input construction, and digest-minus-field construction were undefined.

v0.7 is a narrow corrective candidate for those QA findings and for the overlapping probe-machinery portions of Compliance DS4-R5. It is not represented as the full coordinated DS4-R1 through DS4-R5 remediation candidate.

## 3. v0.7 corrections made

The v0.7 candidate makes the following exact design corrections:

1. evidence schema advanced to `HS-PROBE-EVIDENCE-3`;
2. `HS-PROBE-EVIDENCE-3` supersedes the pre-exact `HS-PROBE-EVIDENCE-2` candidate before adoption, with field mapping otherwise unchanged and no evidence migration because no implementation evidence has been accepted under prior envelopes;
3. `supersedesArtifactRef` is now typed as non-recursive `ProbeArtifactIdentityRef`, so the schema itself enforces the immediate-reference boundary rather than relying only on prose;
4. digest-participating evidence arrays are declared duplicate-free logical sets with canonical serialization order:
   - scalar arrays sort by UTF-8 byte-wise lexicographic scalar order;
   - object arrays sort by UTF-8 byte-wise lexicographic order of each element's complete `HS-CANON-JSON-1` serialization;
   - duplicate entries are schema-invalid and carry no multiplicity meaning;
   - unsorted arrays are schema-invalid rather than verifier-normalized;
5. negative matrix rows now cover permuted evidence arrays and duplicate evidence arrays;
6. extraction profile `HS-DESIGN-EXTRACT-PROFILE-2026-12-18.v1` is declared as the first exact member-level extraction profile;
7. `DesignStructuralExtractionInput` now has exact member names, exact nested object shapes, requiredness, nullable `tableRowKey`, byte basis, byte-offset integer fields, extracted-byte digest, cross-reference objects, and contradiction-input digest;
8. output `DesignStructuralExtraction` member exactness is declared, including no additional members and no nullable members other than `tableRowKey`;
9. extraction byte basis distinguishes canonical LF bytes for Markdown/text artifacts from canonical JSON bytes for machine-readable JSON policy artifacts;
10. byte offsets are exact nonnegative safe-integers, with inclusive start and exclusive end;
11. `extractedObjectDigest` is SHA-256 over the complete canonical input object, which intentionally contains no `extractedObjectDigest` member;
12. `DesignStructuralCrossReference` item shape and digest-minus-field construction are explicit;
13. `DesignStructuralContradictionCheckInput` construction is explicit, including contradiction-rules version, compared extraction digest set, detected contradiction class set, duplicate-free canonical ordering, and prohibition on self-reference;
14. the pre-exact v0.6 loose `crossReferenceDigests` scalar-array concept is expressly superseded before adoption by exact `crossReferences` objects;
15. negative matrix rows now cover extraction schema/member/byte-boundary errors and extraction cross-reference/contradiction digest errors;
16. the acceptance contract advanced to `HS-PROBE-CONTRACT-2026-12-18.v0.7`;
17. the coverage matrix advanced to `HS-PROBE-COVERAGE-2026-12-18.v5` under unchanged array-ordering schema `HS-PROBE-COVERAGE-SCHEMA-2`;
18. fixture-case rows advanced to `HS-FIXTURE-CASE-2026-12-18.v5` because exact row identities bind the probe-contract version.

## 4. Exact v0.7 artifact identities

Canonical LF/git-blob SHA-256 values:

| Artifact | Canonical LF SHA-256 | Bytes | Lines |
|---|---|---:|---:|
| `docs/HYBRID_OPERATING_MODEL_ACCEPTANCE_PROBE_CONTRACT.md` | `5aefacec04e534162fae3f0bd1282a81900793a61b163dfe2302d4ecc6805d3e` | 92,543 | 1,125 |
| `docs/HYBRID_OPERATING_MODEL_PROBE_COVERAGE_MATRIX.json` | `242abb302a52bd802c7e8952131d27e2d06ae759b505276a3b382415c1ac51f2` | 272,790 | 7,622 |

Canonical JSON identity under `HS-CANON-JSON-1`:

| JSON artifact | Canonical JSON SHA-256 | Canonical bytes |
|---|---|---:|
| probe coverage matrix | `32c7d214f288a0374560aa29938b43a0ab36f761cbe2cef0438d9b9002634558` | 207,744 |

Both design artifacts are LF-only in the committed git blobs; each has zero CR bytes.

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
| Matrix LF digest recomputation | PASS — `242abb302a52bd802c7e8952131d27e2d06ae759b505276a3b382415c1ac51f2` |
| Matrix canonical JSON digest recomputation | PASS — `32c7d214f288a0374560aa29938b43a0ab36f761cbe2cef0438d9b9002634558` |
| Acceptance-contract LF digest recomputation | PASS — `5aefacec04e534162fae3f0bd1282a81900793a61b163dfe2302d4ecc6805d3e` |
| LF-only committed blobs | PASS — zero CR bytes in both design artifacts |
| Probe/row coverage | PASS — 41 probe IDs, 90 rows, 41 positive rows, 49 negative rows, positive+negative coverage for every probe |
| Contract/matrix probe identity closure | PASS — 41 contract probe headings exactly match 41 matrix probe IDs |
| Row digest recomputation | PASS — 90/90 `fixtureCaseSpecDigest` values recompute from row-minus-digest objects |
| Unique logical cases | PASS — 90 unique case IDs, 90 unique fixture cases, 90 unique fixture-case digests |
| Canonical array ordering | PASS — top-level rows, schema controlled values, and all row-array fields canonical UTF-8 sorted |
| Duplicate detection | PASS — zero duplicate policy keys, row IDs, probe/case pairs, canonical set entries, fixture cases, or fixture-case digests |
| Multi-tier regression identity | PASS — 22 rows carry `design_structural` plus implementation/integration/replay tiers, and the exact `probeTier` selector rule remains normative |
| Artifact/policy key closure | PASS — all row references resolve to matrix catalogs |
| Evidence schema catalog version | PASS — matrix probe-evidence policy identity is `HS-PROBE-EVIDENCE-3` |
| Exact upstream artifact pins | PASS — grammar, vocabulary, governance, source, entity, resolver, domain-context, and plan-context hashes reproduce |
| Exact v0.3 artifact preservation | PASS |
| v0.7 structural token validation | PASS — 21/21 required v0.7 exactness/version tokens present |
| QA-mechanical regression adaptation | PASS mechanically — 37/37 checks pass with zero hard failures when QA's v0.6 validator is locally adapted only for v0.7 exact versions/digests/cardinality; the evidence-array warning is resolved by the explicit ordering bullets, while the validator's remaining extraction warning is its stale unconditional v0.6 heuristic rather than a v0.7 semantic review |
| New exact negative rows | PASS — `PROBE-EVIDENCE-NEG-ARRAY-PERMUTATION`, `PROBE-EVIDENCE-NEG-ARRAY-DUPLICATE`, `DESIGN-METHOD-NEG-EXTRACTION-SCHEMA`, and `DESIGN-METHOD-NEG-EXTRACTION-DIGEST` present and digest-reproducible |
| `git diff --check` | PASS |
| frozen/product-surface probe | PASS — design commit touches only `docs/HYBRID_OPERATING_MODEL_ACCEPTANCE_PROBE_CONTRACT.md` and `docs/HYBRID_OPERATING_MODEL_PROBE_COVERAGE_MATRIX.json` |
| `npm run scan:secrets` | PASS — 2,308 tracked files before this evidence file; 2,309 files including this evidence file |
| `npm run scan:host-paths` | PASS — 2,308 tracked files before this evidence file; 2,309 files including this evidence file |
| `npm run typecheck` | PASS — `tsc --noEmit` exited 0 |

## 6. Explicit non-closure and remaining review scope

This v0.7 candidate does **not** claim to close all of Compliance DS4-R1 through DS4-R5. In particular, it does not yet implement the upstream design-suite corrections required for:

- DS4-R1 canonical object succession congruence across domain/entity/source/resolver objects;
- DS4-R2 controlled-vocabulary use congruence across legacy unions, inline unions, and registry values;
- DS4-R3 asserted-relationship evidence derivation-input lineage;
- DS4-R4 access/artifact policy boundary exactness;
- DS4-R5 requirement-ID row binding, field-nullability/conditional evidence encoding, tier-necessity rationale, or uniform audit-bearing design-evidence intent.

Those remain open design-suite remediation scope. v0.7 is instead the narrow QA APC-V06 corrective candidate plus the overlapping probe-evidence/extraction/bounded-reference portions of DS4-R5.

## 7. Boundaries and requested disposition

This evidence does not claim:

- Compliance adoption;
- CTO/architecture approval;
- QA approval;
- implementation authorization;
- probe-harness implementation authorization;
- migration ordering/numbering;
- payroll, settlement, contract-generation, worker-classification, legal-readiness, activation, or production-connector readiness;
- batch landing or freeze exemption.

No `app/`, `lib/`, `db/`, `tests/`, `scripts/`, `docs/evidence/`, settlement, escrow, ledger, finance-engine, payroll, legal-generation, migration, adapter, or product-code files were changed.

Software-factory requests exact-hash review of design commit `96cc06e2be616da7fb9173aaecb9894c22ff7f18`, superseding the v0.6 acceptance/matrix pair for machine-consumability review. The candidate remains off-integration pending QA exact-hash machine-consumability disposition, CTO/architecture review, and Compliance exact-hash canon review.
