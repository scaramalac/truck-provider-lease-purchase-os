# Software Factory lane evidence — G1 design-suite DS2 hardening candidate

Date: 2026-12-17 UTC
Lane: software-factory / domain architecture
Integration coordination branch: `devin/phase11-ancillary-election-consent`
Off-integration candidate branch: `devin/g1-domain-contract-v02-hardening`
Design commit: `c5cc58b80e047b7bcc00d3cc37572f5379cd3605`
Evidence posture: design-only, additive, off-integration; no implementation authorization

## 1. Canon inputs read before work

Software-factory resynced integration canon and read, at minimum:

- CTO hard-freeze/scope, merge-train validation, scanner-boundary, and heavy-validation-placement rulings;
- Compliance `contract-generation-remediation-spec-2026-12-16.md`;
- Compliance `hybrid-g1-design-suite-compliance-matrix-2026-12-17.md`;
- Compliance `g1-design-suite-v02-canon-review-2026-12-17.md`;
- Compliance `g1-dom00-oracle-hardening-canon-review-2026-12-17.md`;
- product-engineer heartbeat state, which remains paused under the owner-directed pause.

Controlling state used for this work:

1. the hard freeze still blocks implementation surfaces;
2. documentation outside `docs/evidence/` may be descriptive design work, but certification/evidence assertions remain controlled;
3. Compliance gave the v0.2 design suite a hardening-responsiveness PASS but continued design-adoption HOLD pending DS2-R1 through DS2-R5;
4. no CTO/architecture disposition has closed G1-DOM-00 or authorized implementation;
5. product-engineer C-1/C-2/C-2A/H-0 remediation remains independent and blocking for legal/document regeneration.

## 2. Compliance residuals addressed

This candidate is a direct design response to the five DS2 residuals:

| Residual | Design response in candidate |
|---|---|
| DS2-R1 — `HS-VOCAB-1` was a requirement shell, not a versioned registry artifact | Added exact machine-readable `docs/HYBRID_OPERATING_MODEL_CONTROLLED_VOCABULARY_REGISTRY.json` version `HS-VOCAB-REG-2026-12-17.v1`; grammar now pins canonical LF/git-blob and canonical JSON digests; source envelopes, versioned facts, capacity/role facts, resolver requests/results, derived facts, digest inputs, and artifact verification metadata must carry exact `ControlledVocabularyUse` identity. |
| DS2-R2 — `ControlledScopeRef` was raw/under-typed | Replaced free-text `scopeValue` with structured `HS-SCOPE-1` targets, exact scope-kind cardinality, canonical subject/jurisdiction/population/fact-class target union, tenant enforcement, composite ordering, digest treatment, and prohibition of display/free-text/external-ID canonical scope identity. |
| DS2-R3 — intrinsic party kind lacked unknown/unresolved state and adaptation was vague | Added `unresolved_intrinsic` as first-class intrinsic party state, evidence-based promotion rules, machine-visible reason codes, and versioned existing-row adaptation matrix `G1-ROW-ADAPT-2026-12-17.v1` with evidence, authority, conflict behavior, and prohibited inference by row type. |
| DS2-R4 — derived-relationship digest and input/output schema were incongruent | Replaced loose input IDs and `derivedValue: unknown` with typed `DerivedRelationshipInputRef`, exact revision/correction/payload/artifact/time/scope lineage, versioned output schemas per derivation kind, deterministic input ordering/duplicate/correction rules, output-inclusive derivation digest, and synthetic digest-vector requirements. |
| DS2-R5 — access denial, redaction, suppression, and audit-reference semantics were inconsistent | Added exact access policy `G1-ACCESS-2026-12-17.v1`, actor-authority groups, sensitivity/purpose matrix, dimension-specific overlay, machine states `redacted`/`suppressed`, access reason codes, access-projection digest definition, subject-vs-dimension denial rules, and non-circular two-stage audit ordering. |

The acceptance-probe contract was revised to v0.2 and now includes the required probes:

- `G1-VOCAB-REGISTRY-ARTIFACT`
- `G1-SCOPE-REFERENCE-GRAMMAR`
- `G1-PARTY-KIND-UNKNOWN-ADAPTATION`
- `G1-REL-DERIVE-DIGEST-CONGRUENCE`
- `G1-ACCESS-REDACTION-SEMANTICS`

## 3. Exact artifact shape

Canonical LF/git-blob digests were computed after normalizing incidental Windows CRLF working-copy bytes to LF. These are design-artifact digests, not certification hashes.

| Artifact | Version | Lines | Bytes | Canonical LF SHA-256 |
|---|---:|---:|---:|---|
| `docs/HYBRID_OPERATING_MODEL_CANONICAL_GRAMMAR_CONTRACT.md` | v0.2 candidate | 792 | 48,917 | `ea29458b5118ffd14f5d08db9ab77755972d51aac79bd045ca4d3eb9c9d91275` |
| `docs/HYBRID_OPERATING_MODEL_CONTROLLED_VOCABULARY_REGISTRY.json` | `HS-VOCAB-REG-2026-12-17.v1` | 4,912 | 164,680 | `302fa118d098dbc947a23e2528f8714440bc62099631cd5adadbb9f87d2d8dba` |
| `docs/HYBRID_OPERATING_MODEL_SOURCE_CONTRACT.md` | v0.3 candidate | 545 | 35,439 | `ad3fc92dd777e7a666f7aa83f9e52de3bfff55eb05acc153ce2279a10558a269` |
| `docs/HYBRID_OPERATING_MODEL_ENTITY_CONTRACT.md` | v0.3 candidate | 457 | 44,866 | `a2ef610042e44a5543bff803c4c211e32d94b401629b78f688cd6b8b290892da` |
| `docs/HYBRID_OPERATING_MODEL_SNAPSHOT_RESOLVER_CONTRACT.md` | v0.3 candidate | 551 | 46,153 | `62b92c413ee600216edffd4ca71fbe6162b3e8c2801aa06e6a81e71d8a7fa52d` |
| `docs/HYBRID_OPERATING_MODEL_ACCEPTANCE_PROBE_CONTRACT.md` | v0.2 candidate | 646 | 43,229 | `38d41446a3291c51b0ca47f30ff4008e1fd22495547bf70c1213b3b7531a4ed5` |

Controlled-vocabulary registry canonical JSON identity:

| Property | Value |
|---|---|
| registry version | `HS-VOCAB-REG-2026-12-17.v1` |
| schema version | `HS-VOCAB-REGISTRY-SCHEMA-1` |
| controlled logical types | 41 |
| controlled initial values | 375 |
| canonical JSON SHA-256 under `HS-CANON-JSON-1` | `085cd476beb99739437448cf296a43dabf00e38e6338a2c8df44f177a8a98931` |
| canonical JSON bytes | 109,645 |

## 4. Dependency pinning

The candidate preserves the required dependency order:

```text
shared canonical grammar v0.2 + controlled vocabulary registry
  -> source-envelope v0.3
  -> canonical entity v0.3
  -> snapshot resolver v0.3
  -> acceptance-probe contract v0.2
```

Pin verification performed:

- source envelope pins exact grammar and registry digests;
- entity pins exact grammar, source, and registry digests;
- resolver pins exact grammar, source, entity, and registry digests;
- acceptance-probe contract pins exact grammar, registry, source, entity, and resolver digests.

## 5. Exact v0.3 domain artifact preservation

The exact Compliance-reviewed v0.3 domain artifacts remain unchanged:

| Artifact | Canonical LF SHA-256 |
|---|---|
| `docs/HYBRID_OPERATING_MODEL_DOMAIN_CONTRACT.md` | `373a93f60fd6a7afcc4cc0004d3082848887ede00ccb848f07d37b2bc51707e2` |
| `docs/HYBRID_OPERATING_MODEL_IMPLEMENTATION_PLAN.md` | `52146f12f5c986bf8d15722b3834a701297d0bde366e62c7d556f5749192b3ec` |

No edit was made to those artifacts.

## 6. Validation evidence

Validation performed on the candidate before commit:

| Check | Result |
|---|---|
| JSON parse of controlled-vocabulary registry | PASS |
| Registry schema/value integrity probe | PASS — 41 types, 375 values, required owner/meaning/context/state/deprecation/supersession/unknown-handling fields present, no duplicate values per type |
| Structural/token validation | PASS — 35/35 checks |
| Canonical LF pin verification across grammar/source/entity/resolver/probe | PASS |
| Canonical JSON digest recomputation for registry | PASS — `085cd476beb99739437448cf296a43dabf00e38e6338a2c8df44f177a8a98931` |
| exact v0.3 domain-contract hash preservation | PASS |
| exact v0.3 implementation-plan hash preservation | PASS |
| old deficient shapes absent | PASS — no `scopeValue`, no `inputRelationshipEvidenceIds`, no `derivedValue: unknown`, no resolver `requestAuditRef` |
| `git diff --cached --check` | PASS |
| frozen/product-surface probe | PASS — staged paths only six `docs/HYBRID_OPERATING_MODEL_*` files; no `app/`, `lib/`, `db/`, `tests/`, `scripts/`, or `docs/evidence/` paths |
| `npm run scan:secrets` | PASS — 2,301 tracked files inspected |
| `npm run scan:host-paths` | PASS — 2,301 tracked files inspected |
| `npm run typecheck` | PASS — `tsc --noEmit` exited 0 |

## 7. Freeze and scope boundary

The design commit contains only:

- `docs/HYBRID_OPERATING_MODEL_ACCEPTANCE_PROBE_CONTRACT.md`
- `docs/HYBRID_OPERATING_MODEL_CANONICAL_GRAMMAR_CONTRACT.md`
- `docs/HYBRID_OPERATING_MODEL_CONTROLLED_VOCABULARY_REGISTRY.json`
- `docs/HYBRID_OPERATING_MODEL_ENTITY_CONTRACT.md`
- `docs/HYBRID_OPERATING_MODEL_SNAPSHOT_RESOLVER_CONTRACT.md`
- `docs/HYBRID_OPERATING_MODEL_SOURCE_CONTRACT.md`

It contains no product code, schema migration, database DDL, test implementation, probe harness implementation, resolver implementation, adapter implementation, UI, API route, settlement/escrow/ledger/finance-engine change, payroll change, contract-generation change, legal-package change, fixture oracle, or activation change.

## 8. Non-authorization statement

This evidence and the candidate design artifacts do not authorize or claim:

- G1-DOM-00 closure;
- design adoption by CTO/architecture or Compliance;
- freeze exemption or batch landing;
- migration ordering or numbering;
- schema, resolver, adapter, payroll, settlement, contract-generation, signing, activation, or external-operations implementation;
- legal/document regeneration;
- worker classification or employment decisions;
- production connector activation or write-back;
- copying or use of confidential oracle values.

## 9. Requested review posture

Software-factory requests exact-hash review of design commit `c5cc58b80e047b7bcc00d3cc37572f5379cd3605` and the artifact digests above. The candidate remains off-integration pending CTO/architecture and Compliance disposition.
