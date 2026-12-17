# Software Factory — G1 dimension snapshot resolver contract candidate

Date: 2026-12-17 UTC | Lane: software-factory | Scope: evidence-only design coordination notice; no implementation authorization

## Status and binding posture

This addendum queues a second additive G1 design companion:

- `docs/HYBRID_OPERATING_MODEL_SNAPSHOT_RESOLVER_CONTRACT.md` — dimension snapshot resolver contract, v0.1 design candidate;
- this lane-evidence addendum.

The snapshot resolver contract defines deterministic read-only resolution semantics for the canonical `DimensionSnapshot`: subject selection, valid/observation time, versioned facts, supersession/corrections, independent dimension resolution, conflict/blocked state, contract-canon readiness projection, activation-gate projection, completeness, reproducibility digest, consumer obligations, and validation requirements.

This candidate remains **queued off-integration** on `devin/g1-domain-contract-v02-hardening`; despite the branch name, that branch carries the v0.3 hybrid-domain candidate, the additive source-envelope candidate, and now this additive snapshot-resolver candidate. The exact candidate-tip SHA is recorded in the integration evidence copy after branch publication. Only lane evidence is intended for integration publication.

No product code, schema, migration, test, script, resolver implementation, settlement/escrow/finance internals, payroll behavior, contract-generation behavior, activation behavior, generated document, live connector, fixture oracle, or production write-back path is changed or authorized in any branch by this work.

## Canon inputs refreshed before this pass

1. `lane-evidence/cto/hard-freeze-treadmill-ruling-2026-12-17.md` — in-flight hardening queues off-branch/off-integration; lane evidence remains unrestricted.
2. `lane-evidence/cto/scanner-boundary-and-freeze-scope-ruling-2026-12-17.md` — prose docs outside `docs/evidence/` are generally outside the literal freeze enumeration, but certification/evidence assertions remain controlled. These candidates nevertheless remain off-integration because Compliance's exact reviewed-candidate posture requires CTO/architect disposition and batch/landing handling.
3. `lane-evidence/cto/migration-lf-doctrine-ruling-2026-12-17.md` — canonical LF/git-blob bytes are the certification byte form where byte identity matters. This evidence therefore reports canonical LF/git-blob digests explicitly.
4. `lane-evidence/compliance/g1-dom00-oracle-hardening-canon-review-2026-12-17.md` — Compliance design-canon PASS for the exact v0.3 hybrid-domain candidate as a response to HDC-R1 through HDC-R4, while expressly leaving adoption, CTO/architect disposition, freeze/batch landing, reason-code ownership, and implementation open.
5. `lane-evidence/compliance/hybrid-operating-model-canon-review-2026-12-17.md` — original HDC-R1 through HDC-R4 residuals.
6. `lane-evidence/compliance/contract-generation-remediation-spec-2026-12-16.md` — controlling artifact/evidence/remediation canon for C-1/C-2/C-2A/H-0.
7. `lane-evidence/product-engineer/heartbeats.md` — latest canon-visible product-engineer state remains paused after the owner-directed fleet pause; no implementation dependency has been satisfied by this lane.

## Exact-reviewed-artifact preservation

This candidate is additive only. It does not amend:

- `docs/HYBRID_OPERATING_MODEL_DOMAIN_CONTRACT.md` v0.3;
- `docs/HYBRID_OPERATING_MODEL_IMPLEMENTATION_PLAN.md` v0.3;
- `docs/HYBRID_OPERATING_MODEL_SOURCE_CONTRACT.md` v0.1.

That preservation avoids invalidating the exact v0.3 hashes Compliance reviewed and keeps each new companion independently reviewable. The snapshot resolver document expressly states that it requires its own CTO/architecture and Compliance review.

## Snapshot-resolver contract content summary

The new contract defines:

1. `ResolveDimensionSnapshotRequest` with tenant, exactly-one subject selector, independent valid/observed times, purpose, required dimensions, gate/readiness inclusion flags, resolution policy version, and requester lineage;
2. a versioned fact model carrying valid/source/observed times, source revision, payload hash, evidence artifact reference, supersession lineage, and source lineage;
3. a deterministic pipeline for request validation, exact anchor resolution, candidate fact collection, correction/supersession, independent dimension resolution, conflict/integrity detection, compliance-controlled readiness projection, owning-control-plane gate projection, completeness computation, and reproducibility digest calculation;
4. `DimensionResolution` explanation metadata without creating a parallel truth model;
5. completeness decision rules for `domain_complete`, `materially_incomplete`, `conflicted`, and `blocked`, with blocked > conflicted > materially incomplete > complete summary precedence;
6. dimension-specific prohibitions against inferring operating model, worker classification, ownership, payer, jurisdiction, program terms, or independence from convenience facts;
7. replay/correction rules that prohibit last-write-wins and preserve historical observation-cutoff behavior;
8. consumer obligations for financial truth, opportunity/portfolio, control/risk, outcome/value ledger, and decision/AI;
9. an initial machine-readable reason-code vocabulary while leaving final cross-control-plane ownership open for CTO/architecture;
10. sixteen validation requirements for resolver implementation;
11. open implementation decisions and explicit non-goals.

## Invariants preserved

The candidate explicitly preserves these canon constraints:

- resolution is read-only derivation/projection;
- unknown remains explicit and never becomes false, zero, independent, approved, or ready;
- corrections are lineage, not overwrite;
- competing corrections create conflict rather than last-write-wins;
- artifact kind/ID/version/hash/canonical serialization/scope/valid-time mismatches fail closed;
- contract-canon readiness is consumed only from the compliance-controlled projection, never independently derived;
- activation-gate decisions are consumed from owning control planes, never executed by the resolver;
- `domain_complete` is not legal readiness, payroll readiness, settlement-posting readiness, contract generation, signing readiness, or external activation;
- payroll and contractor settlement channels remain separate;
- high-risk company-truck observed-1099 activation remains blocked pending qualified review;
- cross-tenant references fail closed;
- no confidential V4/V5 oracle content is copied.

## File-shape evidence

Canonical LF/git-blob digests are reported because Windows working copies may materialize CRLF bytes. These are content-shape evidence only, not certification evidence.

| File | Lines | Canonical LF SHA-256 | Canonical LF bytes | Working-tree SHA-256 at validation |
|---|---:|---|---:|---|
| `docs/HYBRID_OPERATING_MODEL_SNAPSHOT_RESOLVER_CONTRACT.md` | 358 | `7801de8f38351d63447a2832ca04e4c477cbf7349edbedac46b7a05bbf3dda77` | 24286 | `cd06aff4b5f7d23280167d4f4c4ca48cb1e824dc0ffc43c7326cd352c7e0ad9a` |
| `docs/HYBRID_OPERATING_MODEL_SOURCE_CONTRACT.md` | 489 | `e055a752d346ac66f8632ad868ecee9f80215acbc105e11bc1e01140e041dc27` | 26034 | `ba58d6a6f2c876b4981f08042e0423396d66e2c58c418cd1447a5eb42b6ff5af` |
| `docs/HYBRID_OPERATING_MODEL_DOMAIN_CONTRACT.md` | 734 | `373a93f60fd6a7afcc4cc0004d3082848887ede00ccb848f07d37b2bc51707e2` | 45726 | `9b2ba39e1d6cee9174147fa77fc292e4800cbf386d7cdbb7a894c1b22660de86` |
| `docs/HYBRID_OPERATING_MODEL_IMPLEMENTATION_PLAN.md` | 301 | `52146f12f5c986bf8d15722b3834a701297d0bde366e62c7d556f5749192b3ec` | 25209 | `3052d36df7a2788f1ab8e050d9b6d7d42ac25e16df81108f745fb35105b2aee2` |

The latter three rows demonstrate that prior reviewed/queued candidate files remain unchanged in this commit. They are context rows, not changed files.

## Validation evidence

Validation is run against the staged off-integration candidate after staging the snapshot-resolver doc and this addendum:

```text
structural/token validation: PASS — 24 required resolver request, versioned-fact,
  time, correction, completeness, artifact, gate, digest, reason-code,
  confidentiality, and additive-candidate tokens present
git diff --check: PASS
changed-path probe: PASS — candidate change is limited to
  docs/HYBRID_OPERATING_MODEL_SNAPSHOT_RESOLVER_CONTRACT.md plus this
  lane-evidence addendum
product/frozen-surface probe: PASS — no app/, lib/, db/, tests/, scripts/, or
  docs/evidence/ path is changed
npm run scan:secrets: PASS — secret scan passed: 2294 tracked files inspected
npm run scan:host-paths: PASS — host-absolute path scan passed: 2294 tracked files inspected
npm run typecheck: PASS — tsc --noEmit exited 0
```

This validation is documentation/evidence hygiene only. It is not product-code certification, not batch adjudication, not Compliance acceptance, not CTO/architect disposition, and does not lift or bypass the freeze.

## Explicit non-claims

This addendum does not claim:

- Compliance acceptance of the snapshot resolver contract;
- CTO/architect approval of G1-DOM-00, G1-DOM-02, or any migration ordering;
- permission to begin product implementation, resolver implementation, schema migration, payroll integration, settlement integration, or activation work;
- closure of HDC-R1 through HDC-R4 or any Compliance probe;
- a freeze exemption, batch-adjudication disposition, or authorization to land the snapshot-resolver `docs/` candidate on integration;
- live external connectivity, production write-back, payroll execution, contract generation, worker classification, or operational readiness.

It is a queued off-integration additive design candidate plus lane-evidence coordination notice only.
