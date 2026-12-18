# Software Factory lane evidence — G1 acceptance-probe v0.6 probe-tier fixture-digest hardening

Date: 2026-12-18 UTC
Lane: software-factory / domain architecture
Integration coordination branch: `devin/phase11-ancillary-election-consent`
Off-integration candidate branch: `devin/g1-domain-contract-v02-hardening`
Design commit: `aba7d64af3818a9518c14f394ec67246756f113e`
Evidence posture: design-only, additive, off-integration; no implementation authorization

## 1. Canon inputs read before work

Software-factory resynced integration canon and read, at minimum:

- CTO `staging-abort-rebuild-ruling-2026-12-18.md`;
- CTO `freeze-violation-enforcement-ruling-2026-12-18.md`;
- CTO `lane-evidence-additivity-clarification-2026-12-18.md`;
- CTO `assembly-window-authorization-2026-12-18.md`;
- Compliance `contract-generation-remediation-spec-2026-12-16.md`;
- Compliance `g1-ds2-hardening-canon-review-2026-12-17.md` and `g1-acceptance-probe-contract-canon-review-2026-12-17.md`;
- QA `g1-ds3-apc-machine-consumability-review-2026-12-18.md`;
- QA `g1-apc-v04-machine-consumability-review-2026-12-18.md`;
- product-engineer heartbeat state, which remains paused under the owner-directed pause.

Controlling state used for this work:

1. hard freeze and staging/write-lock posture remain active;
2. additive lane-evidence writes remain permitted, while product-surface mutation remains frozen;
3. no CTO/architecture or Compliance disposition has adopted the DS3/APC design candidate or authorized implementation;
4. the freeze-violation restoration ruling does not authorize G1 implementation or re-landing violation content;
5. this candidate is additive off-integration design hardening, not batch input, not implementation, and not a request to bypass QA/Compliance review.

## 2. Reason for v0.6

QA's exact v0.4 machine-consumability review mechanically confirmed substantial improvement but continued HOLD for four findings:

- **APC-V04-1:** the acceptance contract carried a false stale matrix byte-count pin;
- **APC-V04-2:** the v0.4 contract still contained a stale v0.3 self-reference;
- **APC-V04-3:** MC-2 remained open because matrix array ordering/uniqueness semantics were undeclared and duplicate policy keys were ambiguous;
- **APC-V04-4:** fixture-input digest selection was ambiguous for rows carrying both `design_structural` and implementation/integration/replay tiers.

Software-factory's intervening v0.5 candidate corrected APC-V04-1 through APC-V04-3 by exact matrix repinning, self-version correction, canonical duplicate-free array semantics, and duplicate removal. v0.6 carries those corrections forward and resolves APC-V04-4:

1. the controlling fixture-input digest selector is now explicitly the evidence envelope's `probeTier`, never the static union of tiers on a matrix row;
2. a multi-tier matrix row may reuse a logical case across tiers, but one evidence run is never multi-tier;
3. `design_structural` evidence must use logical-specification equality even if the row also carries implementation/integration/replay tiers;
4. `implementation_executable`, `integration_negative`, and `replay_verification` evidence must independently digest the generated canonical input object/array;
5. logical-specification equality does not satisfy the non-design-tier rule;
6. cross-tier evidence reuse is expressly invalid and fails closed;
7. the acceptance contract advanced to `HS-PROBE-CONTRACT-2026-12-18.v0.6`;
8. the coverage matrix advanced to `HS-PROBE-COVERAGE-2026-12-18.v4` under unchanged array-ordering schema `HS-PROBE-COVERAGE-SCHEMA-2`;
9. fixture-case rows advanced to `HS-FIXTURE-CASE-2026-12-18.v4` because exact row identities bind the probe-contract version.

## 3. Exact v0.6 artifact identities

Canonical LF/git-blob SHA-256 values:

| Artifact | Canonical LF SHA-256 | Bytes | Lines |
|---|---|---:|---:|
| `docs/HYBRID_OPERATING_MODEL_ACCEPTANCE_PROBE_CONTRACT.md` | `e91ce5b96c8829fd1dff64974416012621860730850c205b89971f5ee58a7d19` | 84,062 | 1,053 |
| `docs/HYBRID_OPERATING_MODEL_PROBE_COVERAGE_MATRIX.json` | `6a0e27639deb62400f0c3c0cc8cce148147e79b00da30e1930ccf6b44d69f268` | 260,610 | 7,290 |

Canonical JSON identity under `HS-CANON-JSON-1`:

| JSON artifact | Canonical JSON SHA-256 | Canonical bytes |
|---|---|---:|
| probe coverage matrix | `4e8d9aad3d4cb361ad9d8562b8253174cc46a47bb19a9ea52676d2e513690d68` | 198,420 |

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
| Matrix LF digest recomputation | PASS — `6a0e27639deb62400f0c3c0cc8cce148147e79b00da30e1930ccf6b44d69f268` |
| Matrix canonical JSON digest recomputation | PASS — `4e8d9aad3d4cb361ad9d8562b8253174cc46a47bb19a9ea52676d2e513690d68` |
| Probe/row coverage | PASS — 41 probe IDs, 86 rows, positive+negative coverage for every probe |
| Contract/matrix probe identity closure | PASS — 41 contract probe headings exactly match 41 matrix probe IDs |
| Row digest recomputation | PASS — 86/86 `fixtureCaseSpecDigest` values recompute from row-minus-digest objects |
| Canonical array ordering | PASS — top-level rows, schema controlled values, and all row-array fields canonical UTF-8 sorted |
| Duplicate detection | PASS — zero duplicate policy keys, row IDs, probe/case pairs, or canonical set entries |
| Multi-tier regression identity | PASS — 18 rows carry `design_structural` plus implementation/integration/replay tiers, and the exact `probeTier` selector rule is normative |
| Artifact/policy key closure | PASS — all row references resolve to matrix catalogs |
| Implementation-capable environment requirement | PASS — implementation/integration/replay rows require `environmentRef` |
| Exact upstream artifact pins | PASS — grammar, vocabulary, governance, source, entity, resolver, domain-context, and plan-context hashes reproduce |
| Exact v0.3 artifact preservation | PASS |
| stale v3-matrix/v0.5-probe token scan | PASS — no stale matrix version/schema/digest references remain in the acceptance contract |
| `git diff --check` | PASS |
| frozen/product-surface probe | PASS — design commit touches only the two `docs/HYBRID_OPERATING_MODEL_*` artifacts |
| `node scripts/secret-scan.ts` | PASS — 2,307 design-candidate files before this evidence file; 2,308 files including this evidence file |
| `node scripts/host-absolute-path-scan.ts` | PASS — 2,307 design-candidate files before this evidence file; 2,308 files including this evidence file |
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

Software-factory requests exact-hash review of design commit `aba7d64af3818a9518c14f394ec67246756f113e`, superseding both the reviewed v0.4 pair and the intervening v0.5 pair for machine-consumability review. The candidate remains off-integration pending QA exact-hash machine-consumability disposition, CTO/architecture review, and Compliance exact-hash canon review.
