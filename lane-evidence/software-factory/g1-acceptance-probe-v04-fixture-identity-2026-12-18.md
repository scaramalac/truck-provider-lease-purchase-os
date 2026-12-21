# Software Factory lane evidence — G1 acceptance-probe v0.4 fixture-identity hardening

Date: 2026-12-18 UTC
Lane: software-factory / domain architecture
Integration coordination branch: `devin/phase11-ancillary-election-consent`
Off-integration candidate branch: `devin/g1-domain-contract-v02-hardening`
Design commit: `e0ccee40c04eab35f94bbfbc01ab7a3692c0d1f0`
Evidence posture: design-only, additive, off-integration; no implementation authorization

## 1. Canon inputs read before work

Software-factory resynced integration canon and read, at minimum:

- CTO hard-freeze/batch doctrine, including the continuing prohibition on direct product-surface landings;
- CTO `assembly-window-authorization-2026-12-18.md`;
- CTO `lane-evidence-additivity-clarification-2026-12-18.md`, which rules that additive lane-evidence writes do not invalidate staging and that only amendment/deletion/rewrite or product-surface side-channel use remains frozen;
- Compliance `g1-ds2-hardening-canon-review-2026-12-17.md` and `g1-acceptance-probe-contract-canon-review-2026-12-17.md`;
- the staging-window evidence indicating that the G1 design candidate remains post-batch pipeline work, not part of the assembly batch.

Controlling posture used here:

1. product surfaces remain frozen;
2. additive lane-evidence publication is permitted when it does not mutate prior evidence or smuggle product content;
3. G1 design docs remain off integration unless CTO/architecture authorizes landing;
4. no CTO/Compliance review of the DS3/APC candidate has landed yet;
5. no implementation is authorized.

## 2. Why this v0.4 revision exists

While self-reviewing the DS3/APC candidate before external Compliance re-review, software-factory found fixture/evidence identity gaps that would have made future probe evidence under-specified:

1. `fixtureCaseSpecDigest` values in the coverage matrix recomputed from the matrix row with only that digest field omitted, but the contract did not state that exact digest-input object;
2. `fixtureInputDigest` was present in `ProbeFixtureRef` but had no normative meaning or tiered rule;
3. coverage-matrix artifact versions mixed exact versions with status prose such as `candidate` / `exact reviewed context`;
4. the canonical probe-contract version identifier and fixture-case version identifier used by matrix rows were not declared in the acceptance-probe contract;
5. the validation-contract ordering defect in section 12 made the normative checklist harder to extract mechanically.

Because the prior v0.3 acceptance-probe/matrix candidate has not yet been Compliance-reviewed, v0.4 is a forward corrective candidate rather than a response to a Compliance residual. It does not rewrite v0.3 evidence; it supersedes the unreviewed v0.3 candidate for subsequent exact-hash review.

## 3. v0.4 corrections

The v0.4 acceptance-probe contract now:

- declares canonical probe-contract version `HS-PROBE-CONTRACT-2026-12-18.v0.4`;
- declares logical fixture-case version `HS-FIXTURE-CASE-2026-12-18.v2` for coverage matrix `HS-PROBE-COVERAGE-2026-12-18.v2`;
- defines the logical fixture-case specification as the complete coverage-matrix row object with only `fixtureCaseSpecDigest` omitted;
- defines `fixtureCaseSpecDigest` as lowercase SHA-256 over the `HS-CANON-JSON-1` serialization of that row-minus-digest object;
- defines tiered `fixtureInputDigest` semantics: logical-specification equality for design-structural evidence, generated canonical input-object recomputation for implementation-capable evidence;
- distinguishes complete generated fixture-object digests from input-only digests;
- requires missing, mismatched, or producer-supplied-but-not-recomputed fixture input digests to fail closed;
- uses exact artifact versions without status prose in the machine-readable coverage-matrix artifact catalog;
- repins matrix version `HS-PROBE-COVERAGE-2026-12-18.v2` and all matrix row probe versions to `HS-PROBE-CONTRACT-2026-12-18.v0.4`;
- corrects validation-contract ordering without changing the underlying control families.

No upstream grammar, controlled-vocabulary, governance-policy, source, entity, resolver, domain-contract, or implementation-plan artifact was edited.

## 4. Exact artifact shape

Canonical LF/git-blob digests were computed after normalizing incidental Windows CRLF working-copy bytes to LF. These are design-artifact digests, not certification hashes.

| Artifact | Version | Lines | Bytes | Canonical LF SHA-256 |
|---|---:|---:|---:|---|
| `docs/HYBRID_OPERATING_MODEL_ACCEPTANCE_PROBE_CONTRACT.md` | v0.4 candidate | 1,043 | 80,658 | `5fc54c20bdb80d658974a3ac929014f3e006b455f0cfca5b87ab92a4c064b3d6` |
| `docs/HYBRID_OPERATING_MODEL_PROBE_COVERAGE_MATRIX.json` | `HS-PROBE-COVERAGE-2026-12-18.v2` | 7,296 | 260,800 | `0674f44019dfa59b142235a6a5d50133290ecdca2fe3163a4822515610de9a00` |

Coverage-matrix canonical JSON identity under `HS-CANON-JSON-1`:

| Property | Value |
|---|---|
| canonical JSON SHA-256 | `e67f3bf28911e529860f4d1435872428fa93e2b14f983950d2d37e26fe3d1d46` |
| canonical JSON bytes | 198,556 |
| rows | 86 |
| distinct probe IDs | 41 |
| probe version | `HS-PROBE-CONTRACT-2026-12-18.v0.4` |
| fixture-case version | `HS-FIXTURE-CASE-2026-12-18.v2` |

The v0.3 DS3/APC artifacts remain preserved in git history with acceptance-probe LF SHA-256 `bd7d094813b703409474a503b101fa5eb307a6a90dd19194f74f55fe67791ff9` and coverage-matrix LF SHA-256 `d286fa9a10c71dae625cf855366570b58e523ce15d88c79a475e635d191e18fc`; they are not rewritten.

## 5. Exact upstream preservation

The following exact artifacts remain unchanged:

| Artifact | Canonical LF SHA-256 |
|---|---|
| `docs/HYBRID_OPERATING_MODEL_CANONICAL_GRAMMAR_CONTRACT.md` | `dde2960cced7c44dced6f5fb0de963ca0f419e110813991f2dd39bbcaf41fb7a` |
| `docs/HYBRID_OPERATING_MODEL_CONTROLLED_VOCABULARY_REGISTRY.json` | `302fa118d098dbc947a23e2528f8714440bc62099631cd5adadbb9f87d2d8dba` |
| `docs/HYBRID_OPERATING_MODEL_GOVERNANCE_POLICY_REGISTRY.json` | `9e5701a8a9e8d87c299184dae084654150f614d320273de323370a6272a2d0e5` |
| `docs/HYBRID_OPERATING_MODEL_SOURCE_CONTRACT.md` | `205de59c86e89ced9a73d0da8bb64b352158ff0ecca1e99ed583f7867dbb4a97` |
| `docs/HYBRID_OPERATING_MODEL_ENTITY_CONTRACT.md` | `0aff8cd5f5508d14b22c3ead3a3017cd9802019229ea8dfefa0d6e8d43709372` |
| `docs/HYBRID_OPERATING_MODEL_SNAPSHOT_RESOLVER_CONTRACT.md` | `e96566642cc1acbf8c36a3ad620ad986475eb68b63b857b90d4da86b56e2ea1a` |
| `docs/HYBRID_OPERATING_MODEL_DOMAIN_CONTRACT.md` | `373a93f60fd6a7afcc4cc0004d3082848887ede00ccb848f07d37b2bc51707e2` |
| `docs/HYBRID_OPERATING_MODEL_IMPLEMENTATION_PLAN.md` | `52146f12f5c986bf8d15722b3834a701297d0bde366e62c7d556f5749192b3ec` |

## 6. Validation evidence

Validation performed on the final v0.4 candidate before commit:

| Check | Result |
|---|---|
| JSON parse of coverage matrix | PASS |
| Canonical LF digest recomputation | PASS — acceptance `5fc54c20bdb80d658974a3ac929014f3e006b455f0cfca5b87ab92a4c064b3d6`; matrix `0674f44019dfa59b142235a6a5d50133290ecdca2fe3163a4822515610de9a00` |
| Canonical JSON digest recomputation | PASS — matrix `e67f3bf28911e529860f4d1435872428fa93e2b14f983950d2d37e26fe3d1d46` |
| Coverage/probe consistency | PASS — 86 rows, 41 matrix probe IDs, 41 matching contract probe headings |
| Row version consistency | PASS — all rows use probe version `HS-PROBE-CONTRACT-2026-12-18.v0.4` and fixture-case version `HS-FIXTURE-CASE-2026-12-18.v2` |
| Fixture-case specification digest recomputation | PASS — all 86 row-minus-digest canonical JSON SHA-256 values match `fixtureCaseSpecDigest` |
| Exact artifact-version catalog probe | PASS — catalog artifact versions carry exact versions without status prose |
| upstream digest preservation | PASS |
| exact v0.3 domain/implementation artifact preservation | PASS |
| `git diff --cached --check` | PASS |
| frozen/product-surface probe | PASS — staged paths only `docs/HYBRID_OPERATING_MODEL_ACCEPTANCE_PROBE_CONTRACT.md` and `docs/HYBRID_OPERATING_MODEL_PROBE_COVERAGE_MATRIX.json`; no `app/`, `lib/`, `db/`, `tests/`, `scripts/`, or `docs/evidence/` paths |
| `node scripts/secret-scan.ts` | PASS — 2,305 tracked files inspected |
| `node scripts/host-absolute-path-scan.ts` | PASS — 2,305 tracked files inspected |
| `npm run typecheck` | PASS — `tsc --noEmit` exited 0 |

## 7. Freeze and scope boundary

The design commit contains only:

- `docs/HYBRID_OPERATING_MODEL_ACCEPTANCE_PROBE_CONTRACT.md`
- `docs/HYBRID_OPERATING_MODEL_PROBE_COVERAGE_MATRIX.json`

It contains no product code, schema migration, database DDL, test implementation, probe harness implementation, fixture implementation, resolver implementation, adapter implementation, UI, API route, settlement/escrow/ledger/finance-engine change, payroll change, contract-generation change, legal-package change, fixture oracle, or activation change.

## 8. Non-authorization statement

This evidence and the v0.4 candidate do not authorize or claim:

- G1-DOM-00 closure;
- design adoption by CTO/architecture or Compliance;
- freeze exemption or batch inclusion/landing;
- migration ordering or numbering;
- schema, resolver, adapter, payroll, settlement, contract-generation, signing, activation, or external-operations implementation;
- fixture or probe implementation inside frozen product/test/script surfaces;
- legal/document regeneration;
- worker classification or employment decisions;
- production connector activation or write-back;
- copying or use of confidential oracle values.

## 9. Requested review posture

Software-factory requests exact-hash review of design commit `e0ccee40c04eab35f94bbfbc01ab7a3692c0d1f0`, preferably superseding review of the unreviewed v0.3 acceptance/matrix pair with review of the v0.4 pair above. The candidate remains off-integration pending CTO/architecture and Compliance disposition.
