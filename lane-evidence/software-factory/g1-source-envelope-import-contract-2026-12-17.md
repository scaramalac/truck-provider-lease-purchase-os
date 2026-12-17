# Software Factory — G1 source-envelope/import contract candidate

Date: 2026-12-17 UTC | Lane: software-factory | Scope: evidence-only design coordination notice; no implementation authorization

## Status and binding posture

This addendum queues a new additive G1 design companion:

- `docs/HYBRID_OPERATING_MODEL_SOURCE_CONTRACT.md` — source-envelope/import contract, v0.1 design candidate;
- this lane-evidence addendum.

The source-envelope contract defines how payroll, pay-plan, worker-engagement, asset-arrangement, operating-authority, related-party, artifact, and financial-cost-coverage evidence enters the hybrid domain model as immutable tenant-scoped source envelopes. It is the detailed design companion for `docs/HYBRID_OPERATING_MODEL_DOMAIN_CONTRACT.md` section 7.2 and implementation slice `G1-DOM-05`.

This candidate remains **queued off-integration** on `devin/g1-domain-contract-v02-hardening`; despite the branch name, that branch carries the v0.3 hybrid-domain candidate and now this additive source-envelope candidate. The exact candidate-tip SHA is recorded in the integration evidence copy after branch publication. Only lane evidence is intended for integration publication.

No product code, schema, migration, test, script, settlement/escrow/finance internals, payroll behavior, contract-generation behavior, activation behavior, generated document, live connector, fixture oracle, or production write-back path is changed or authorized in any branch by this work.

## Canon inputs refreshed before this pass

1. `lane-evidence/cto/hard-freeze-treadmill-ruling-2026-12-17.md` — in-flight hardening queues off-branch/off-integration; lane evidence remains unrestricted.
2. `lane-evidence/cto/scanner-boundary-and-freeze-scope-ruling-2026-12-17.md` — the freeze enumeration is literal; prose docs outside `docs/evidence/` are generally not frozen, but certification/evidence assertions remain controlled. This candidate nevertheless remains off-integration because Compliance's exact reviewed-candidate posture requires CTO/architect disposition and batch/landing handling.
3. `lane-evidence/compliance/g1-dom00-oracle-hardening-canon-review-2026-12-17.md` — Compliance design-canon PASS for the exact v0.3 hybrid-domain candidate as a response to HDC-R1 through HDC-R4, while expressly leaving adoption, CTO/architect disposition, freeze/batch landing, and implementation open.
4. `lane-evidence/compliance/hybrid-operating-model-canon-review-2026-12-17.md` — original HDC-R1 through HDC-R4 residuals.
5. `lane-evidence/compliance/contract-generation-remediation-spec-2026-12-16.md` — controlling artifact/evidence/remediation canon for C-1/C-2/C-2A/H-0.
6. Existing integration foundation in `lib/integrations/contracts.ts`, `db/migrations/0001_foundation.sql`, and `db/migrations/0060_integration_infrastructure_security_hardening.sql` — provider/environment/entity/external-record/revision identity, payload hashes, correction lineage, control totals, mapping status, and production-writeback prohibition.

## Design-review constraint discovered during this pass

The source-envelope document initially received two small cross-reference edits to the exact v0.3 domain-contract and implementation-plan files. Those edits were deliberately reverted before staging. Reason: Compliance's PASS applies to the exact v0.3 candidate hashes and explicitly leaves adoption/CTO disposition open. Even semantically small references would change those reviewed artifacts and create avoidable review ambiguity.

Accordingly, this candidate is **additive only**:

- the exact v0.3 `docs/HYBRID_OPERATING_MODEL_DOMAIN_CONTRACT.md` and `docs/HYBRID_OPERATING_MODEL_IMPLEMENTATION_PLAN.md` contents are unchanged in this commit;
- `docs/HYBRID_OPERATING_MODEL_SOURCE_CONTRACT.md` expressly states that it does not amend the exact Compliance-reviewed v0.3 artifacts and requires its own CTO/architecture and Compliance review.

## Source-envelope contract content summary

The new contract defines:

1. a canonical `HybridSourceEnvelope` with tenant, provider, environment, source system/object type/object ID/revision, entity kind, capability class, source-event/ingested/valid times, SHA-256 payload hash, canonical serialization, raw/evidence artifact references, correction lineage, mapping disposition, unresolved identity keys, control grouping, and synthetic marking;
2. explicit mapping from existing integration import row/mapping concepts rather than creating a second data fabric;
3. source-class authority boundaries for payroll, pay-plan/terms, worker engagement, asset arrangement, operating authority, related-party evidence, artifact registry, and financial cost coverage;
4. minimum payload contracts for party identity, worker engagement, payroll records, pay-plan terms, asset arrangements, operating authority, party relationship/control, artifact evidence, and financial cost coverage;
5. batch/control-total identity and replay rules;
6. explicit unresolved/proposed/resolved/rejected/conflicted mapping and quarantine semantics;
7. forward-only correction and immutable artifact supersession rules;
8. `unavailable`, `manual_csv`, `synthetic_mock`, `sandbox_read_only`, and `live_read_only` capability classes with no write-back authorization;
9. security/privacy/malware/tenant-isolation constraints;
10. interaction with dimension snapshots and activation gates;
11. fourteen validation requirements for `G1-DOM-05`;
12. open CTO/architecture/migration-steward decisions.

## Invariants preserved

The candidate explicitly preserves these canon constraints:

- source-observed existence is not activation;
- payroll evidence never projects as contractor settlement, and contractor settlement evidence never projects as payroll wages;
- observed 1099 evidence never becomes legal classification or activation permission;
- external IDs are source metadata, not canonical identity;
- unknown/missing evidence remains unknown and fails closed;
- explicit false/zero/empty related-party facts require evidence source/date/document lineage;
- artifact kind/version/hash/canonical serialization mismatches fail closed;
- corrections are forward-only and preserve prior observation lineage;
- synthetic/mock records cannot masquerade as live external evidence;
- no production write-back path is created or enabled;
- confidential V4/V5 oracle material remains host-local and is not copied into repository fixtures or docs.

## File-shape evidence

Canonical LF/git-blob digests are reported because Windows working copies may materialize CRLF bytes. These are content-shape evidence only, not certification evidence.

| File | Lines | Canonical LF SHA-256 | Canonical LF bytes | Working-tree SHA-256 at validation |
|---|---:|---|---:|---|
| `docs/HYBRID_OPERATING_MODEL_SOURCE_CONTRACT.md` | 489 | `e055a752d346ac66f8632ad868ecee9f80215acbc105e11bc1e01140e041dc27` | 26034 | `ba58d6a6f2c876b4981f08042e0423396d66e2c58c418cd1447a5eb42b6ff5af` |
| `docs/HYBRID_OPERATING_MODEL_DOMAIN_CONTRACT.md` | 734 | `373a93f60fd6a7afcc4cc0004d3082848887ede00ccb848f07d37b2bc51707e2` | 45726 | `9b2ba39e1d6cee9174147fa77fc292e4800cbf386d7cdbb7a894c1b22660de86` |
| `docs/HYBRID_OPERATING_MODEL_IMPLEMENTATION_PLAN.md` | 301 | `52146f12f5c986bf8d15722b3834a701297d0bde366e62c7d556f5749192b3ec` | 25209 | `3052d36df7a2788f1ab8e050d9b6d7d42ac25e16df81108f745fb35105b2aee2` |

The latter two rows demonstrate that the exact v0.3-reviewed files remain unchanged in this candidate. They are context rows, not changed files.

## Validation evidence

Validation is run against the staged off-integration candidate after staging the source-envelope doc and this addendum:

```text
structural/token validation: PASS — 31 required source-envelope, entity-payload,
  capability-class, correction, mapping, time, hash, confidentiality, and
  additive-candidate tokens present
git diff --check: PASS
changed-path probe: PASS — candidate change is limited to
  docs/HYBRID_OPERATING_MODEL_SOURCE_CONTRACT.md plus this lane-evidence addendum
product/frozen-surface probe: PASS — no app/, lib/, db/, tests/, scripts/, or
  docs/evidence/ path is changed
npm run scan:secrets: PASS — secret scan passed: 2292 tracked files inspected
npm run scan:host-paths: PASS — host-absolute path scan passed: 2292 tracked files inspected
npm run typecheck: PASS — tsc --noEmit exited 0
```

This validation is documentation/evidence hygiene only. It is not product-code certification, not batch adjudication, not Compliance acceptance, not CTO/architect disposition, and does not lift or bypass the freeze.

## Explicit non-claims

This addendum does not claim:

- Compliance acceptance of the source-envelope contract;
- CTO/architect approval of G1-DOM-00, G1-DOM-05, or any migration ordering;
- permission to begin product implementation, adapter implementation, schema migration, payroll integration, settlement integration, or activation work;
- closure of HDC-R1 through HDC-R4 or any Compliance probe;
- a freeze exemption, batch-adjudication disposition, or authorization to land the source-envelope `docs/` candidate on integration;
- live external connectivity, production write-back, payroll execution, contract generation, worker classification, or operational readiness.

It is a queued off-integration additive design candidate plus lane-evidence coordination notice only.
