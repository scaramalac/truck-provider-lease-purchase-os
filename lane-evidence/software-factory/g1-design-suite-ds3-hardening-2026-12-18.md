# Software Factory lane evidence — G1 design-suite DS3/APC hardening candidate

Date: 2026-12-18 UTC
Lane: software-factory / domain architecture
Integration coordination branch: `devin/phase11-ancillary-election-consent`
Off-integration candidate branch: `devin/g1-domain-contract-v02-hardening`
Design commit: `b5b9f4edfe51ae49369e5f2b46310abc309384bd`
Evidence posture: design-only, additive, off-integration; no implementation authorization

## 1. Canon inputs read before work

Software-factory resynced integration canon and used the current CTO/Compliance posture, including:

- CTO hard-freeze/scope, scanner-boundary, batching, and implementation-surface rulings;
- Compliance `contract-generation-remediation-spec-2026-12-16.md`;
- Compliance `hybrid-g1-design-suite-compliance-matrix-2026-12-17.md`;
- Compliance `g1-ds2-hardening-canon-review-2026-12-17.md`, which gave DS2 hardening responsiveness credit but continued design-adoption HOLD pending DS3-R1 through DS3-R4;
- Compliance `g1-acceptance-probe-contract-canon-review-2026-12-17.md`, which continued the acceptance-probe HOLD pending APC-R1 through APC-R5;
- product-engineer heartbeat state, which remains paused under the owner-directed pause.

Controlling state used for this work:

1. the hard freeze still blocks implementation surfaces;
2. design documentation outside `docs/evidence/` may be queued off-integration, but certification/evidence assertions remain controlled;
3. no CTO/architecture disposition has closed G1-DOM-00 or authorized implementation;
4. no Compliance disposition has adopted the DS3/APC candidate;
5. product-engineer C-1/C-2/C-2A/H-0 remediation remains independent and blocking for legal/document regeneration.

## 2. Compliance residuals addressed

This candidate is a direct design response to DS3-R1 through DS3-R4 and APC-R1 through APC-R5.

| Residual | Design response in candidate |
|---|---|
| DS3-R1 — derived-fact revision/correction-chain lineage was insufficiently exact | Grammar v0.3 now requires exact derived-fact revision, correction-chain identity, `correctsDerivedFactRef`, typed input revision/correction/payload/artifact/time lineage, and `inputDerivationDigest` when a derived fact is input to another derivation. Superseded, mismatched, cyclic, or unknown lineage fails closed. Probe `G1-DERIVED-FACT-REVISION-LINEAGE` is now specified. |
| DS3-R2 — controlled population/artifact/adaptation/access policy artifact identity was not exact | Added machine-readable governance policy registry `HS-GOV-POLICY-REG-2026-12-17.v1`, exact `GovernancePolicyUse`, `ControlledPopulationRef.policyUse`, and registry digest pinning. Probe `G1-SCOPE-POLICY-ARTIFACT-IDENTITY` is now specified. |
| DS3-R3 — access-decision algorithm was not deterministic/exact enough | Registry access policy `G1-ACCESS-2026-12-17.v2` now carries ordered algorithm `HS-ACCESS-ALGO-1`: context validation, synthetic-misuse prohibition, subject gate, raw-identity gate, sensitivity collection, matrix matching, no-match fail-closed suppression, precedence/restrictiveness merge, cross-sensitivity merge, decision-AI non-authority, state mapping, and audit fail-closed ordering. Probe `G1-ACCESS-DECISION-ALGORITHM-EXACTNESS` is now specified. |
| DS3-R4 — acceptance-probe contract had to be revised after upstream correction | Acceptance-probe contract revised to v0.3 and repinned to exact upstream grammar/source/entity/resolver/governance artifacts. |
| APC-R1 — probe evidence artifact identity grammar was too loose | Added `HS-PROBE-EVIDENCE-2`, `ExactProbeArtifactRef`, conditional digest/null-reason rules, exact version identity, commit identity, supersession lineage, and bootstrap restrictions. Probe `G1-PROBE-EVIDENCE-IDENTITY-GRAMMAR` is now specified. |
| APC-R2 — probe coverage was not machine-verifiable | Added `docs/HYBRID_OPERATING_MODEL_PROBE_COVERAGE_MATRIX.json` version `HS-PROBE-COVERAGE-2026-12-18.v1` with 41 probe IDs and 86 positive/negative rows. Probe `G1-PROBE-COVERAGE-MATRIX-COMPLETENESS` is now specified. |
| APC-R3 — design-tier probes could degenerate into text-presence checks | Added `HS-DESIGN-EXTRACT-1` design-structural extraction grammar and probe `G1-DESIGN-STRUCTURAL-PROBE-METHOD`, requiring machine extraction plus human canon review composition rather than prose grep alone. |
| APC-R4 — audit/reference/reason-code requirements were unconditional or circular | Evidence envelopes now carry conditional `auditRequirementClass`, `auditEventRef`, and controlled reason-code usage, with audit ordering and failure classes defined. Probe `G1-PROBE-AUDIT-REASON-CONDITIONALITY` is now specified. |
| APC-R5 — fixture/evidence provenance and exact fixture identity needed machine-readable binding | Coverage-matrix rows bind exact fixture IDs, artifact references, embedded policy references, expected outcome classes, negative controls, audit classes, and controlled reason codes; repository fixture identity remains synthetic and non-confidential. |

## 3. Exact artifact shape

Canonical LF/git-blob digests were computed after normalizing incidental Windows CRLF working-copy bytes to LF. These are design-artifact digests, not certification hashes.

| Artifact | Version | Lines | Bytes | Canonical LF SHA-256 |
|---|---:|---:|---:|---|
| `docs/HYBRID_OPERATING_MODEL_CANONICAL_GRAMMAR_CONTRACT.md` | v0.3 candidate | 839 | 54,987 | `dde2960cced7c44dced6f5fb0de963ca0f419e110813991f2dd39bbcaf41fb7a` |
| `docs/HYBRID_OPERATING_MODEL_GOVERNANCE_POLICY_REGISTRY.json` | `HS-GOV-POLICY-REG-2026-12-17.v1` | 1,594 | 65,159 | `9e5701a8a9e8d87c299184dae084654150f614d320273de323370a6272a2d0e5` |
| `docs/HYBRID_OPERATING_MODEL_SOURCE_CONTRACT.md` | v0.4 candidate | 545 | 35,648 | `205de59c86e89ced9a73d0da8bb64b352158ff0ecca1e99ed583f7867dbb4a97` |
| `docs/HYBRID_OPERATING_MODEL_ENTITY_CONTRACT.md` | v0.4 candidate | 458 | 46,138 | `0aff8cd5f5508d14b22c3ead3a3017cd9802019229ea8dfefa0d6e8d43709372` |
| `docs/HYBRID_OPERATING_MODEL_SNAPSHOT_RESOLVER_CONTRACT.md` | v0.4 candidate | 525 | 44,534 | `e96566642cc1acbf8c36a3ad620ad986475eb68b63b857b90d4da86b56e2ea1a` |
| `docs/HYBRID_OPERATING_MODEL_ACCEPTANCE_PROBE_CONTRACT.md` | v0.3 candidate | 1,037 | 77,724 | `bd7d094813b703409474a503b101fa5eb307a6a90dd19194f74f55fe67791ff9` |
| `docs/HYBRID_OPERATING_MODEL_PROBE_COVERAGE_MATRIX.json` | `HS-PROBE-COVERAGE-2026-12-18.v1` | 7,296 | 260,896 | `d286fa9a10c71dae625cf855366570b58e523ce15d88c79a475e635d191e18fc` |

Machine-readable registry/matrix canonical JSON identities under `HS-CANON-JSON-1`:

| Artifact | Canonical JSON SHA-256 | Canonical JSON bytes |
|---|---:|---:|
| `docs/HYBRID_OPERATING_MODEL_GOVERNANCE_POLICY_REGISTRY.json` | `ad6de23c012f94171723125927ee2672aae94f6701ba45dbe27a7b913e7afb11` | 49,647 |
| `docs/HYBRID_OPERATING_MODEL_PROBE_COVERAGE_MATRIX.json` | `bda40b1c545779f737d2c3f3f2e291abe478e0b091de1a6c9e8e781e2b7e086c` | 198,652 |
| `docs/HYBRID_OPERATING_MODEL_CONTROLLED_VOCABULARY_REGISTRY.json` | `085cd476beb99739437448cf296a43dabf00e38e6338a2c8df44f177a8a98931` | 109,645 |

The controlled-vocabulary registry remains unchanged at canonical LF SHA-256 `302fa118d098dbc947a23e2528f8714440bc62099631cd5adadbb9f87d2d8dba`.

## 4. Governance registry contents

`HS-GOV-POLICY-REG-2026-12-17.v1` is the machine-readable authority for:

- 8 controlled populations;
- 17 artifact/review requirement matrix rows;
- 9 existing-row adaptation matrix rows;
- 9 actor-authority groups;
- 9 controlled entitlement predicates;
- 61 access matrix entries;
- dimension overlays;
- access policy `G1-ACCESS-2026-12-17.v2` and ordered decision algorithm `HS-ACCESS-ALGO-1`.

Design validation of the registry found zero validation errors, no same-rank overlap conflict, and full sensitivity/purpose coverage across the declared seven-by-seven matrix.

## 5. Dependency pinning

The candidate preserves the required dependency order:

```text
shared canonical grammar v0.3
  + controlled vocabulary registry HS-VOCAB-REG-2026-12-17.v1
  + governance policy registry HS-GOV-POLICY-REG-2026-12-17.v1
  -> source-envelope v0.4
  -> canonical entity v0.4
  -> snapshot resolver v0.4
  -> acceptance-probe contract v0.3
  -> probe coverage matrix HS-PROBE-COVERAGE-2026-12-18.v1
```

Pin verification performed:

- grammar pins exact controlled-vocabulary and governance-policy registry digests;
- source envelope pins exact grammar and registry digests;
- entity pins exact grammar, source, and registry digests;
- resolver pins exact grammar, source, entity, and registry digests;
- acceptance-probe contract pins exact grammar, controlled-vocabulary registry, governance registry, coverage matrix, source, entity, and resolver digests;
- coverage matrix pins exact upstream artifact digests while intentionally omitting its own self-referential digest; the acceptance-probe contract externally pins the matrix LF and canonical JSON digests.

## 6. Probe coverage matrix summary

`HS-PROBE-COVERAGE-2026-12-18.v1` contains:

- 41 distinct probe IDs;
- 86 rows total;
- paired positive and negative controls;
- exact fixture/case identity references;
- audit requirement classes;
- controlled reason-code expectations;
- design-tier structural method bindings and future implementation-tier obligations.

Covered families include shared grammar, source envelope, entity topology, snapshot resolver, DS2/DS3 governance probes, APC evidence/coverage/method/audit probes, frozen-surface boundary, confidential-oracle boundary, design hash pinning, and no-activation-inflation controls.

## 7. Exact v0.3 domain artifact preservation

The exact Compliance-reviewed v0.3 domain artifacts remain unchanged:

| Artifact | Canonical LF SHA-256 |
|---|---|
| `docs/HYBRID_OPERATING_MODEL_DOMAIN_CONTRACT.md` | `373a93f60fd6a7afcc4cc0004d3082848887ede00ccb848f07d37b2bc51707e2` |
| `docs/HYBRID_OPERATING_MODEL_IMPLEMENTATION_PLAN.md` | `52146f12f5c986bf8d15722b3834a701297d0bde366e62c7d556f5749192b3ec` |

No edit was made to those artifacts.

## 8. Validation evidence

Validation performed on the design candidate before commit:

| Check | Result |
|---|---|
| JSON parse of governance policy registry | PASS |
| JSON parse of probe coverage matrix | PASS |
| Governance registry structural integrity probe | PASS — 8 populations, 17 artifact rows, 9 adaptation rows, 9 actor groups, 9 entitlement predicates, 61 access entries, 12 ordered algorithm steps |
| Coverage/probe consistency probe | PASS — 86 rows, 41 matrix probe IDs, 41 matching contract probe headings |
| Canonical LF digest recomputation for all design artifacts | PASS |
| Canonical JSON digest recomputation for governance registry and coverage matrix | PASS |
| Controlled-vocabulary registry preservation | PASS — LF `302fa118d098dbc947a23e2528f8714440bc62099631cd5adadbb9f87d2d8dba`, canonical JSON `085cd476beb99739437448cf296a43dabf00e38e6338a2c8df44f177a8a98931` |
| exact v0.3 domain-contract hash preservation | PASS |
| exact v0.3 implementation-plan hash preservation | PASS |
| `git diff --cached --check` | PASS |
| frozen/product-surface probe | PASS — staged paths only seven `docs/HYBRID_OPERATING_MODEL_*` files; no `app/`, `lib/`, `db/`, `tests/`, `scripts/`, or `docs/evidence/` paths |
| `npm run scan:secrets` | PASS — 2,304 tracked files inspected |
| `npm run scan:host-paths` | PASS — 2,304 tracked files inspected |
| `npm run typecheck` | PASS — `tsc --noEmit` exited 0 |

## 9. Freeze and scope boundary

The design commit contains only:

- `docs/HYBRID_OPERATING_MODEL_ACCEPTANCE_PROBE_CONTRACT.md`
- `docs/HYBRID_OPERATING_MODEL_CANONICAL_GRAMMAR_CONTRACT.md`
- `docs/HYBRID_OPERATING_MODEL_ENTITY_CONTRACT.md`
- `docs/HYBRID_OPERATING_MODEL_GOVERNANCE_POLICY_REGISTRY.json`
- `docs/HYBRID_OPERATING_MODEL_PROBE_COVERAGE_MATRIX.json`
- `docs/HYBRID_OPERATING_MODEL_SNAPSHOT_RESOLVER_CONTRACT.md`
- `docs/HYBRID_OPERATING_MODEL_SOURCE_CONTRACT.md`

It contains no product code, schema migration, database DDL, test implementation, probe harness implementation, resolver implementation, adapter implementation, UI, API route, settlement/escrow/ledger/finance-engine change, payroll change, contract-generation change, legal-package change, fixture oracle, or activation change.

## 10. Non-authorization statement

This evidence and the candidate design artifacts do not authorize or claim:

- G1-DOM-00 closure;
- design adoption by CTO/architecture or Compliance;
- freeze exemption or batch landing;
- migration ordering or numbering;
- schema, resolver, adapter, payroll, settlement, contract-generation, signing, activation, or external-operations implementation;
- probe implementation inside frozen product/test/script surfaces;
- legal/document regeneration;
- worker classification or employment decisions;
- production connector activation or write-back;
- copying or use of confidential oracle values.

## 11. Requested review posture

Software-factory requests exact-hash review of design commit `b5b9f4edfe51ae49369e5f2b46310abc309384bd` and the artifact digests above. The candidate remains off-integration pending CTO/architecture and Compliance disposition.
