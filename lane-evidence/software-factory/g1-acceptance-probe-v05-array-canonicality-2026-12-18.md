# Software Factory lane evidence — G1 acceptance-probe v0.5 array canonicality hardening

Date: 2026-12-18 UTC
Lane: software-factory / domain architecture
Integration coordination branch: `devin/phase11-ancillary-election-consent`
Off-integration candidate branch: `devin/g1-domain-contract-v02-hardening`
Design commit: `e7b708da99c8707f3018a43c7e0ddb57844b4481`
Evidence posture: design-only, additive, off-integration; no implementation authorization

## 1. Canon inputs read before work

Software-factory resynced integration canon and read, at minimum:

- CTO `staging-abort-rebuild-ruling-2026-12-18.md`;
- CTO `lane-evidence-additivity-clarification-2026-12-18.md`;
- CTO `assembly-window-authorization-2026-12-18.md`;
- Compliance `contract-generation-remediation-spec-2026-12-16.md`;
- Compliance `g1-ds2-hardening-canon-review-2026-12-17.md` and `g1-acceptance-probe-contract-canon-review-2026-12-17.md`;
- QA `g1-ds3-apc-machine-consumability-review-2026-12-18.md` and the QA heartbeat claim for exact v0.4 review;
- product-engineer heartbeat state, which remains paused under the owner-directed pause.

Controlling state used for this work:

1. hard freeze and staging/write-lock posture remain active;
2. additive lane-evidence writes are permitted, while product-surface mutation remains frozen;
3. no CTO/architecture or Compliance disposition has adopted the DS3/APC design candidate or authorized implementation;
4. QA's exact v0.4 machine-consumability review was claimed but not yet verdict-published when this v0.5 candidate was prepared;
5. this candidate is therefore additive off-integration design hardening, not batch input, not implementation, and not a request to bypass QA/Compliance review.

## 2. Reason for v0.5

QA's narrow v0.3/DS3 machine-consumability review mechanically passed 25/25 structural checks but recommended HOLD for two exactness defects:

- **MC-1:** fixture-case digest construction was implicit rather than normative;
- **MC-2:** matrix array ordering/uniqueness semantics were undeclared even though array order affects canonical identity; six rows also carried duplicate `requiredPolicyKeys` entries.

Software-factory's v0.4 candidate had already made `fixtureCaseSpecDigest` normative as the SHA-256 over the complete row-minus-digest object and separated logical specification digests from generated fixture-input digests. v0.5 preserves that correction and completes the remaining machine-consumability hardening before QA's v0.4 verdict or Compliance re-review:

1. matrix schema advanced to `HS-PROBE-COVERAGE-SCHEMA-2`;
2. matrix version advanced to `HS-PROBE-COVERAGE-2026-12-18.v3`;
3. probe rows now use `HS-PROBE-CONTRACT-2026-12-18.v0.5`;
4. fixture-case rows now use `HS-FIXTURE-CASE-2026-12-18.v3`;
5. row-array fields `tiers`, `requiredArtifactRefKeys`, `mandatoryEvidenceFields`, and `requiredPolicyKeys` are normative duplicate-free logical sets serialized in UTF-8 byte-wise lexicographic order;
6. top-level `schemaControlledValues.*` arrays use the same duplicate-free canonical set ordering;
7. top-level `rows` is a duplicate-free logical row set serialized in UTF-8 byte-wise lexicographic order by `(probeId, caseId)`;
8. duplicate policy keys were removed rather than treated as meaningful multiplicity;
9. the matrix artifact catalog and policy catalog now consistently identify matrix version v3;
10. the acceptance contract's stale v1-matrix byte-count reference carried into v0.4 was corrected to exact v3 bytes;
11. positive and negative probe controls now require canonical ordering/uniqueness validation and fail closed on duplicate, unsorted, or semantically ambiguous array use.

The correction intentionally treats those arrays as logical sets rather than ordered tuples or multisets. If future design requires ordering or multiplicity to carry meaning, that requires a new schema version, new matrix version, explicit tuple/multiset grammar, and exact re-review.

## 3. Exact v0.5 artifact identities

Canonical LF/git-blob SHA-256 values:

| Artifact | Canonical LF SHA-256 | Bytes | Lines |
|---|---|---:|---:|
| `docs/HYBRID_OPERATING_MODEL_ACCEPTANCE_PROBE_CONTRACT.md` | `c309b030d596eb50c241b9ce06489d30ffc3a9aa8362753e75fc68e773aa8966` | 82,886 | 1,053 |
| `docs/HYBRID_OPERATING_MODEL_PROBE_COVERAGE_MATRIX.json` | `4990ef46cf339b999d6cc0c6b8473256a84e0bea345bdde8a2b0608a45430550` | 260,610 | 7,290 |

Canonical JSON identity under `HS-CANON-JSON-1`:

| JSON artifact | Canonical JSON SHA-256 | Canonical bytes |
|---|---|---:|
| probe coverage matrix | `3dc293fe3fd95bbf98752829300b9951bd29e9bf3b7df4292e530a8238ac4582` | 198,420 |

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

## 4. Validation performed on the off-integration candidate

| Check | Result |
|---|---|
| Matrix parse/version/status/digest-algorithm checks | PASS |
| Matrix LF digest recomputation | PASS — `4990ef46cf339b999d6cc0c6b8473256a84e0bea345bdde8a2b0608a45430550` |
| Matrix canonical JSON digest recomputation | PASS — `3dc293fe3fd95bbf98752829300b9951bd29e9bf3b7df4292e530a8238ac4582` |
| Probe/row coverage | PASS — 41 probe IDs, 86 rows, positive+negative coverage for every probe |
| Contract/matrix probe identity closure | PASS — 41 contract probe headings exactly match 41 matrix probe IDs |
| Row digest recomputation | PASS — 86/86 `fixtureCaseSpecDigest` values recompute from row-minus-digest objects |
| Canonical array ordering | PASS — top-level rows, schema controlled values, and all row-array fields canonical UTF-8 sorted |
| Duplicate detection | PASS — zero duplicate policy keys, row IDs, probe/case pairs, or canonical set entries |
| Artifact/policy key closure | PASS — all row references resolve to matrix catalogs |
| Implementation-capable environment requirement | PASS — implementation/integration/replay rows require `environmentRef` |
| Exact upstream artifact pins | PASS — grammar, vocabulary, governance, source, entity, resolver, domain-context, and plan-context hashes reproduce |
| Exact v0.3 artifact preservation | PASS |
| stale v2-matrix/v0.4-probe token scan | PASS — no stale matrix version/schema/digest references remain in the acceptance contract |
| `git diff --check` | PASS |
| frozen/product-surface probe | PASS — design commit touches only the two `docs/HYBRID_OPERATING_MODEL_*` artifacts |
| `node scripts/secret-scan.ts` | PASS — 2,306 design-candidate files before this evidence file; 2,307 files including this evidence file |
| `node scripts/host-absolute-path-scan.ts` | PASS — 2,306 design-candidate files before this evidence file; 2,307 files including this evidence file |
| `npm run typecheck` | PASS — `tsc --noEmit` exited 0 |

## 5. Boundaries and requested disposition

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

Software-factory requests exact-hash review of design commit `e7b708da99c8707f3018a43c7e0ddb57844b4481`, superseding the v0.4 acceptance/matrix pair for machine-consumability review. The candidate remains off-integration pending QA exact-hash machine-consumability disposition, CTO/architecture review, and Compliance exact-hash canon review.
