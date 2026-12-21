# Software Factory — G1 design-suite v0.2 hardening candidate

Date: 2026-12-17 UTC | Lane: software-factory | Scope: evidence-only design coordination notice; no implementation authorization

## Status and binding posture

This addendum queues a coordinated off-integration hardening candidate for the additive G1 design suite:

- `docs/HYBRID_OPERATING_MODEL_CANONICAL_GRAMMAR_CONTRACT.md` — new shared canonical grammar contract, v0.1;
- `docs/HYBRID_OPERATING_MODEL_SOURCE_CONTRACT.md` — source-envelope/import contract revised to v0.2 against GSE-R1 through GSE-R5;
- `docs/HYBRID_OPERATING_MODEL_ENTITY_CONTRACT.md` — canonical entity topology revised to v0.2 against ENT-R1 through ENT-R6;
- `docs/HYBRID_OPERATING_MODEL_SNAPSHOT_RESOLVER_CONTRACT.md` — dimension snapshot resolver revised to v0.2 against SSR-R1 through SSR-R6;
- this lane-evidence addendum.

The off-integration design commit is:

`05255884a88cc541913fde53d8531a123f42e6d0`
`docs(software-factory): harden G1 design suite grammar`

It is on the detached-head candidate line intended for branch `devin/g1-domain-contract-v02-hardening`. Despite the stale branch name, that branch carries the exact v0.3 hybrid-domain candidate, prior v0.1 additive companions, and now this v0.2 hardened design suite. Only this lane-evidence file is intended for integration publication.

No product code, schema, migration, database DDL, test, script, resolver implementation, adapter implementation, settlement/escrow/finance internals, payroll behavior, contract-generation behavior, activation behavior, generated document, live connector, fixture oracle, or production write-back path is changed or authorized in any branch by this work.

## Canon inputs refreshed before this pass

1. `lane-evidence/cto/hard-freeze-treadmill-ruling-2026-12-17.md` — in-flight hardening queues off-branch/off-integration; lane evidence remains unrestricted.
2. `lane-evidence/cto/migration-lf-doctrine-ruling-2026-12-17.md` — canonical LF/git-blob bytes are the certification byte form where byte identity matters. This evidence therefore reports canonical LF/git-blob digests explicitly.
3. `lane-evidence/compliance/hybrid-g1-design-suite-compliance-matrix-2026-12-17.md` — controlling dependency order: hardened source envelope first, canonical entity topology second, snapshot resolver third, then CTO/architecture disposition and exact-artifact re-review. The shared grammar contract is additive upstream infrastructure for the cross-cutting residuals and does not bypass that order.
4. `lane-evidence/compliance/g1-source-envelope-canon-review-2026-12-17.md` — GSE-R1 through GSE-R5 and required `G1-SRC-*` probes.
5. `lane-evidence/compliance/g1-entity-contract-canon-review-2026-12-17.md` — ENT-R1 through ENT-R6 and required `ENT-*` probes.
6. `lane-evidence/compliance/g1-snapshot-resolver-canon-review-2026-12-17.md` — SSR-R1 through SSR-R6 and required `SNAP-*` probes.
7. `lane-evidence/compliance/g1-dom00-oracle-hardening-canon-review-2026-12-17.md` — narrow design-canon PASS for the exact v0.3 hybrid-domain candidate as a response to HDC-R1 through HDC-R4, while expressly leaving adoption, CTO/architect disposition, freeze/batch landing, reason-code ownership, and implementation open.
8. Latest CTO canon visible at integration tip `897cb2bd3aa0f191f3ff50162283952d098be57b`, including the RT-G24V-01 repair ruling and settlement-test-isolation batch disposition. Those rulings do not authorize G1 implementation or alter the freeze posture for this lane.

## Exact-reviewed-artifact preservation

This candidate is additive/companion hardening only. It does not amend:

- `docs/HYBRID_OPERATING_MODEL_DOMAIN_CONTRACT.md` v0.3;
- `docs/HYBRID_OPERATING_MODEL_IMPLEMENTATION_PLAN.md` v0.3.

Validation confirmed their canonical LF SHA-256 values remain:

| Exact v0.3 artifact | Canonical LF SHA-256 |
|---|---|
| `docs/HYBRID_OPERATING_MODEL_DOMAIN_CONTRACT.md` | `373a93f60fd6a7afcc4cc0004d3082848887ede00ccb848f07d37b2bc51707e2` |
| `docs/HYBRID_OPERATING_MODEL_IMPLEMENTATION_PLAN.md` | `52146f12f5c986bf8d15722b3834a701297d0bde366e62c7d556f5749192b3ec` |

The v0.2 companions mutate the previously reviewed v0.1 companion artifacts and therefore require exact-artifact Compliance re-review. No PASS/HOLD position inherits across mutation.

## Hardened dependency chain

The final candidate uses the dependency direction required by the Compliance matrix, with the new shared grammar as upstream cross-cutting infrastructure:

```text
shared canonical grammar
        ↓ pinned exact canonical LF SHA-256
source-envelope v0.2
        ↓ pinned exact canonical LF SHA-256
canonical entity v0.2
        ↓ pinned exact canonical LF SHA-256
snapshot resolver v0.2
```

The documents contain explicit canonical LF SHA-256 pins for their upstream companions. The resolver does not pin the entity contract indirectly or approximately; it pins the exact entity v0.2 canonical LF hash. The entity contract does not pin the resolver, avoiding a dependency inversion.

## Shared canonical grammar content summary

The new grammar contract defines versioned logical grammars for:

1. `HS-CANON-JSON-1` — schema-first canonical JSON bytes, lowercase SHA-256, deterministic control-total tuple ordering, metadata inclusion, and independent recomputation;
2. `HS-TIME-1` — canonical UTC timestamps, microsecond form, inclusive-start/exclusive-end intervals, equal-boundary behavior, null-bound registry, observation/source-event separation, and no implicit newest/most-specific selection;
3. `HS-ID-1` — opaque immutable canonical UUID identity, canonical subject references, and actor references distinct from source objects;
4. `HS-SRCKEY-NORM-1` — source-key normalization profiles/versions, revision semantics, provider key rotation/reuse/retirement, and separation of exact key idempotency from cross-key real-world identity resolution;
5. `HS-VOCAB-1` — controlled logical vocabularies for dimensions, facts, actors, purposes, providers, environments, source object types, party capacities, overlap roles, scopes, reason codes, currencies, evidence source classes, and related values;
6. `HS-PROVENANCE-1` — provenance, sensitivity classes, purpose limitation, minimum-necessary access, audit, retention, legal hold, privacy pressure, backup/restore, export, and synthetic-evidence handling;
7. `HS-UNITS-1` — integer-minor-unit money with explicit controlled ISO-4217 currency, exact decimal measurements, controlled units/scale, and null-as-unknown;
8. `HS-ARTIFACT-MATRIX-1` — versioned artifact/review requirement matrix distinguishing raw evidence, qualified review artifacts, approvals, gates, and readiness projections;
9. `HS-REL-DERIVE-1` — asserted-vs-derived relationship fact separation, derivation policy/version/input lineage/digest, chain handling, and no collapse into legal readiness.

## Source-envelope v0.2 hardening summary

The source-envelope revision is responsive to GSE-R1 through GSE-R5:

1. **GSE-R1:** `reviewArtifactRef` is typed as `ReviewArtifactRef | null`; artifact kind, relationship type/direction, ownership type, overlap roles, reviewer authority, provider/environment/source system/object type, compensation methods, jurisdictions, currencies, evidence classes, and mapping reason codes use controlled logical vocabularies. External IDs/display names remain raw evidence strings only.
2. **GSE-R2:** payload hashes and batch control totals use `HS-CANON-JSON-1`, exact tuple objects, deterministic ordering, metadata inclusion, lowercase SHA-256, independent recomputation, and fail-closed mismatch behavior.
3. **GSE-R3:** temporal scope enforcement uses `HS-TIME-1`; stale, expired, out-of-range, wrong-scope, source-event/ingestion mismatch, null/open-ended, and unknown validity cases are independently probeable and never satisfy dependent facts/gates by default.
4. **GSE-R4:** money uses integer minor units plus explicit controlled currency; unitless/floating/ambiguous money fails closed. Hours/miles use exact decimal strings with controlled units/scale; missing measurements remain unknown.
5. **GSE-R5:** envelope-level `correctionOf` and payload-specific correction references must be congruent, resolve exactly once, preserve tenant/entity scope, and fail closed/quarantine on dangling, cross-tenant, wrong-entity, cyclic, duplicate, or conflicting lineage.

The validation contract now names the required `G1-SRC-REVIEW-ARTIFACT-TYPE-SEPARATION`, `G1-SRC-CANONICAL-HASH-GRAMMAR`, `G1-SRC-VALID-TIME-SCOPE`, `G1-SRC-EXACT-UNITS`, and `G1-SRC-CORRECTION-CONGRUENCE` probes while preserving the original v0.1 requirements.

## Canonical entity v0.2 hardening summary

The entity revision is responsive to ENT-R1 through ENT-R6 and explicitly composes the pinned source-envelope v0.2 plus shared grammar:

1. **ENT-R1:** intrinsic party kind is separated from governed `PartyCapacityAssignment` and `PartyRoleOccupancy` records. Multi-capacity parties, overlap actors, common principals, self-dealing, contractor-business/worker-person distinction, and merge/split lineage are represented without duplicate pseudo-parties or party-type-only inference.
2. **ENT-R2:** source mapping keys include normalization profile/version and revision semantics. Provider key rotation/reuse/retirement, exact key idempotency, cross-key identity resolution, correction, and merge/split evidence are governed by `HS-SRCKEY-NORM-1` and the hardened source envelope.
3. **ENT-R3:** temporal/overlap behavior uses controlled layer/scope keys, structured scope references, canonical UTC inclusive-start/exclusive-end intervals, exact null-bound semantics, correction interaction, and reproducible conflict rules under `HS-TIME-1`.
4. **ENT-R4:** source-asserted relationship evidence is explicitly separated from `DerivedRelationshipFact` projections under `HS-REL-DERIVE-1`; derivation policy/version/input lineage/digest are visible and derived facts cannot masquerade as evidence or legal readiness.
5. **ENT-R5:** the entity artifact requirement matrix states exact artifact/review necessity by row/fact class. Vague “where applicable” discretion is removed; unknown applicability fails closed.
6. **ENT-R6:** sensitive party/relationship/classification evidence has purpose-limited access, minimum-necessary handling, audit, retention/legal-hold/privacy, export, backup/restore, synthetic provenance, and immutable lineage requirements.

The validation contract names the required `ENT-PARTY-ROLE-CAPACITY`, `ENT-IDENTITY-SOURCEKEY-GRAMMAR`, `ENT-TEMPORAL-OVERLAP-GRAMMAR`, `ENT-RELATIONSHIP-DERIVATION-LINEAGE`, `ENT-ARTIFACT-REQUIREMENT-MATRIX`, and `ENT-EVIDENCE-ACCESS-RETENTION` probes.

## Snapshot resolver v0.2 hardening summary

The resolver revision is responsive to SSR-R1 through SSR-R6 and explicitly composes pinned grammar, source-envelope v0.2, and entity v0.2:

1. **SSR-R1:** resolver composition is pinned to exact upstream canonical LF hashes. Raw rows, v0.1 semantics, convenience projections, and unversioned correction/hash/time behavior are prohibited.
2. **SSR-R2:** `VersionedFact.subjectRef` is a `CanonicalSubjectRef`; requester identity is an `ActorRef`; dimensions, fact kinds, assertion keys, scopes, purposes, reason codes, provenance, sensitivity, and digest identity use controlled/versioned grammar.
3. **SSR-R3:** `not_applicable` is a scoped/authorized/evidenced governed fact where the fact-kind contract permits it. Unsupported NA cannot produce `domain_complete` or downstream readiness.
4. **SSR-R4:** `HS-SNAPSHOT-DIGEST-1` defines exact digest input composition under `HS-CANON-JSON-1` and `HS-TIME-1`, including grammar/vocabulary/policy versions, fact identity/correction lineage, artifact lineage, gate lineage, NA lineage, access-projection policy, and deterministic ordering/null/decimal/timestamp treatment.
5. **SSR-R5:** live/sandbox/manual/imported/synthetic/shadow/derived/restatement provenance is machine-visible. Actor/purpose/tenant/scope authorization, minimum-necessary projection/redaction/suppression, sensitive-data restrictions, and read/replay audit lineage are required.
6. **SSR-R6:** persisted snapshots are immutable/versioned projections with stale-use prohibitions, restatement lineage, retention/legal-hold/privacy treatment, backup/restore consistency, and replay-equivalent treatment even if computed on demand.

The validation contract names the required `SNAP-SOURCE-ENVELOPE-COMPOSE`, `SNAP-FACT-ACTOR-IDENTITY`, `SNAP-NA-EVIDENCE-GATE`, `SNAP-DIGEST-TIME-GRAMMAR`, `SNAP-PROVENANCE-ACCESS-AUDIT`, and `SNAP-PERSISTENCE-RETENTION` probes.

## File-shape evidence

Canonical LF/git-blob digests are reported because Windows working copies may materialize CRLF bytes. These are content-shape evidence only, not certification evidence.

| File | Lines | Canonical LF SHA-256 | Canonical LF bytes | Working-tree SHA-256 at validation |
|---|---:|---|---:|---|
| `docs/HYBRID_OPERATING_MODEL_CANONICAL_GRAMMAR_CONTRACT.md` | 555 | `46104081ed3ddf7dbe36182c680bd19543f9f23ae5453f2d2476008592423a6e` | 33312 | `dac49c62bd92c91ac214095e171db8bb3059182371015573fa289416c0b48b31` |
| `docs/HYBRID_OPERATING_MODEL_SOURCE_CONTRACT.md` | 542 | `b1b94ebee37bdda25e7fb9d0eceb2093b36ab31d6812a36a94ef5780c0a7af7d` | 34390 | `ccaf189cba2a443dde064d4705146d83ace7810cd91d6529ae0c5d439652bff0` |
| `docs/HYBRID_OPERATING_MODEL_ENTITY_CONTRACT.md` | 432 | `bc67cc65bdf39ca115ff1f5c7dd5ae99c923777c7cee156feab3da7d79f69b72` | 37622 | `702f8afd95294de0a5680ef769ccfedf217f4ab724b1290239c22c986acbd0b5` |
| `docs/HYBRID_OPERATING_MODEL_SNAPSHOT_RESOLVER_CONTRACT.md` | 456 | `a487f55413124a2a6613cef980410bd559b757f634c080277c4ac8d60de11a5c` | 35615 | `e90f0621ad29827be006df2af8f9454be59a2ea1bd1f2c809eb87b2b99595dfc` |
| `docs/HYBRID_OPERATING_MODEL_DOMAIN_CONTRACT.md` | 734 | `373a93f60fd6a7afcc4cc0004d3082848887ede00ccb848f07d37b2bc51707e2` | 45726 | `9b2ba39e1d6cee9174147fa77fc292e4800cbf386d7cdbb7a894c1b22660de86` |
| `docs/HYBRID_OPERATING_MODEL_IMPLEMENTATION_PLAN.md` | 301 | `52146f12f5c986bf8d15722b3834a701297d0bde366e62c7d556f5749192b3ec` | 25209 | `3052d36df7a2788f1ab8e050d9b6d7d42ac25e16df81108f745fb35105b2aee2` |

The latter two rows demonstrate that the exact v0.3-reviewed files remain unchanged. They are context rows, not changed files.

## Validation evidence

Validation was run against the off-integration candidate after the four design files were staged/committed:

```text
structural/token validation: PASS — grammar 19/19, source 14/14,
  entity 13/13, resolver 14/14 required hardening/probe/dependency tokens present
pinned hash verification: PASS — source pins grammar; entity pins grammar+source;
  resolver pins grammar+source+entity using exact canonical LF SHA-256 values
git diff --check: PASS
changed-path probe before this evidence addendum: PASS — only the four design docs
frozen/product-surface probe: PASS — no app/, lib/, db/, tests/, scripts/, or
  docs/evidence/ path is changed
npm run scan:secrets: PASS — secret scan passed: 2297 tracked files inspected
npm run scan:host-paths: PASS — host-absolute path scan passed: 2297 tracked files inspected
npm run typecheck: PASS — tsc --noEmit exited 0
```

This validation is documentation/evidence hygiene only. It is not product-code certification, not batch adjudication, not Compliance acceptance, not CTO/architect disposition, and does not lift or bypass the freeze.

## Explicit non-claims

This addendum does not claim:

- Compliance acceptance of the shared grammar, source-envelope v0.2, entity v0.2, or resolver v0.2;
- closure of GSE-R1 through GSE-R5, ENT-R1 through ENT-R6, SSR-R1 through SSR-R6, HDC-R1 through HDC-R4, or any Compliance probe;
- CTO/architect approval of G1-DOM-00, G1-DOM-01, G1-DOM-02, G1-DOM-05, or any migration ordering;
- permission to begin product implementation, schema migration, resolver implementation, adapter implementation, payroll integration, settlement integration, or activation work;
- a freeze exemption, batch-adjudication disposition, or authorization to land the design `docs/` candidate on integration;
- live external connectivity, production write-back, payroll execution, contract generation, worker classification, legal readiness, or operational readiness;
- authority to regenerate legal documents or mutate confidential oracle/fixture material.

It is a queued off-integration additive hardening candidate plus lane-evidence coordination notice only. Exact revised artifact hashes require fresh CTO/architecture and Compliance review before adoption.
