# Software Factory — G1 acceptance-probe contract candidate

Date: 2026-12-17 UTC | Lane: software-factory | Scope: evidence-only design coordination notice; no implementation authorization

## Status and binding posture

This addendum queues a new additive G1 design companion:

- `docs/HYBRID_OPERATING_MODEL_ACCEPTANCE_PROBE_CONTRACT.md` — canonical acceptance-probe contract, v0.1 design candidate;
- this lane-evidence addendum.

The off-integration design commit is:

`63b7b511e83d5ea2620bf18ae86c9e25eead9821`
`docs(software-factory): define G1 acceptance probe contract`

It extends the detached-head candidate line intended for `devin/g1-domain-contract-v02-hardening`. Despite the stale branch name, that branch carries the exact v0.3 hybrid-domain candidate, the v0.2 hardened design suite, and now this additive acceptance-probe contract. Only this lane-evidence file is intended for integration publication.

No product code, schema, migration, database DDL, test implementation, probe harness implementation, script, resolver implementation, adapter implementation, settlement/escrow/finance internals, payroll behavior, contract-generation behavior, activation behavior, generated document, live connector, fixture oracle, or production write-back path is changed or authorized in any branch by this work.

## Canon inputs carried forward

1. `lane-evidence/cto/hard-freeze-treadmill-ruling-2026-12-17.md` — in-flight hardening queues off-branch/off-integration; lane evidence remains unrestricted.
2. `lane-evidence/cto/freeze-classifier-semantic-gap-ruling-2026-12-17.md` — docs/evidence assertions are freeze-sensitive; this candidate remains off-integration and makes no certification claim.
3. `lane-evidence/cto/migration-lf-doctrine-ruling-2026-12-17.md` — canonical LF/git-blob bytes are the certification byte form where byte identity matters.
4. `lane-evidence/compliance/hybrid-g1-design-suite-compliance-matrix-2026-12-17.md` — exact revised candidates require fresh Compliance review; CTO/architecture must disposition adoption and implementation sequencing.
5. `lane-evidence/compliance/g1-source-envelope-canon-review-2026-12-17.md` — required `G1-SRC-*` probes.
6. `lane-evidence/compliance/g1-entity-contract-canon-review-2026-12-17.md` — required `ENT-*` probes.
7. `lane-evidence/compliance/g1-snapshot-resolver-canon-review-2026-12-17.md` — required `SNAP-*` probes.
8. `lane-evidence/compliance/contract-generation-remediation-spec-2026-12-16.md` — product contract-canon remediation remains independent and blocking; this probe contract does not close or weaken it.
9. `lane-evidence/product-engineer/heartbeats.md` — product-engineer remains paused after the owner-directed fleet pause; no conflicting hybrid implementation is present.

## Relationship to the v0.2 design suite

The acceptance-probe contract pins these exact canonical LF design objects:

| Upstream design object | Canonical LF SHA-256 |
|---|---|
| shared canonical grammar v0.1 | `46104081ed3ddf7dbe36182c680bd19543f9f23ae5453f2d2476008592423a6e` |
| source-envelope v0.2 | `b1b94ebee37bdda25e7fb9d0eceb2093b36ab31d6812a36a94ef5780c0a7af7d` |
| canonical entity v0.2 | `bc67cc65bdf39ca115ff1f5c7dd5ae99c923777c7cee156feab3da7d79f69b72` |
| snapshot resolver v0.2 | `a487f55413124a2a6613cef980410bd559b757f634c080277c4ac8d60de11a5c` |

It also verifies the exact v0.3 context objects remain unchanged:

| Exact v0.3 artifact | Canonical LF SHA-256 |
|---|---|
| `docs/HYBRID_OPERATING_MODEL_DOMAIN_CONTRACT.md` | `373a93f60fd6a7afcc4cc0004d3082848887ede00ccb848f07d37b2bc51707e2` |
| `docs/HYBRID_OPERATING_MODEL_IMPLEMENTATION_PLAN.md` | `52146f12f5c986bf8d15722b3834a701297d0bde366e62c7d556f5749192b3ec` |

If any pinned object changes, the probe contract requires repinning or explicit review of the newer exact object. Probe evidence against one hash cannot be represented as evidence against another hash.

## Acceptance-probe contract content summary

The new contract defines:

1. a two-tier probe doctrine separating design structural verification from future executable implementation verification;
2. a machine-readable probe evidence envelope with probe/run identity, artifact-under-test identity, exact hashes, grammar versions, fixture IDs, input/output digests, expected/actual outcome classes, failure reason codes, actor/time, audit reference, and confidentiality posture;
3. non-confidential synthetic fixture families for source replay/correction/artifact/time/unit cases, entity capacity/overlap/relationship/sensitive-evidence cases, and resolver NA/access/replay cases;
4. shared grammar probes for canonical bytes, control totals, time/null semantics, source-key normalization, exact units, artifact applicability, relationship derivation, provenance/access/audit, retention, privacy, legal hold, and backup/restore;
5. the Compliance-required source probes `G1-SRC-REVIEW-ARTIFACT-TYPE-SEPARATION`, `G1-SRC-CANONICAL-HASH-GRAMMAR`, `G1-SRC-VALID-TIME-SCOPE`, `G1-SRC-EXACT-UNITS`, and `G1-SRC-CORRECTION-CONGRUENCE`;
6. the Compliance-required entity probes `ENT-PARTY-ROLE-CAPACITY`, `ENT-IDENTITY-SOURCEKEY-GRAMMAR`, `ENT-TEMPORAL-OVERLAP-GRAMMAR`, `ENT-RELATIONSHIP-DERIVATION-LINEAGE`, `ENT-ARTIFACT-REQUIREMENT-MATRIX`, and `ENT-EVIDENCE-ACCESS-RETENTION`;
7. the Compliance-required resolver probes `SNAP-SOURCE-ENVELOPE-COMPOSE`, `SNAP-FACT-ACTOR-IDENTITY`, `SNAP-NA-EVIDENCE-GATE`, `SNAP-DIGEST-TIME-GRAMMAR`, `SNAP-PROVENANCE-ACCESS-AUDIT`, and `SNAP-PERSISTENCE-RETENTION`;
8. cross-suite composition probes for exact hash pinning, frozen-surface boundaries, confidential-oracle boundaries, and no activation inflation;
9. canonical digest array-ordering refinement for future `HS-SNAPSHOT-DIGEST-1` implementations;
10. a minimum logical overlap matrix for implementation probes;
11. probe result lifecycle, retention, and acceptance sequencing;
12. explicit open decisions and non-goals.

## Important boundary

This contract makes the required probes mechanically specifiable. It does **not** implement them and does **not** claim they pass. A future design-tier structural probe can verify the exact documents; implementation-tier probes still require authorized product/schema/resolver/adapter work and independent executable evidence.

The contract also does not close GSE/ENT/SSR residuals by itself. It is additive evidence for how closure must be proven after Compliance and CTO/architecture review the exact v0.2 design artifacts.

## File-shape evidence

Canonical LF/git-blob digests are reported because Windows working copies may materialize CRLF bytes. These are content-shape evidence only, not certification evidence.

| File | Lines | Canonical LF SHA-256 | Canonical LF bytes | Working-tree SHA-256 at validation |
|---|---:|---|---:|---|
| `docs/HYBRID_OPERATING_MODEL_ACCEPTANCE_PROBE_CONTRACT.md` | 535 | `c8f4c1a052bd423694c299c3f4603ccad65e571ced4b02c5b650fdf136fb7567` | 35142 | `763ee619588c303bde0119a6e4eb80e2c996ccf6cac48a08a268c0254bfbd036` |
| `docs/HYBRID_OPERATING_MODEL_CANONICAL_GRAMMAR_CONTRACT.md` | 555 | `46104081ed3ddf7dbe36182c680bd19543f9f23ae5453f2d2476008592423a6e` | 33312 | `dac49c62bd92c91ac214095e171db8bb3059182371015573fa289416c0b48b31` |
| `docs/HYBRID_OPERATING_MODEL_SOURCE_CONTRACT.md` | 542 | `b1b94ebee37bdda25e7fb9d0eceb2093b36ab31d6812a36a94ef5780c0a7af7d` | 34390 | `ccaf189cba2a443dde064d4705146d83ace7810cd91d6529ae0c5d439652bff0` |
| `docs/HYBRID_OPERATING_MODEL_ENTITY_CONTRACT.md` | 432 | `bc67cc65bdf39ca115ff1f5c7dd5ae99c923777c7cee156feab3da7d79f69b72` | 37622 | `702f8afd95294de0a5680ef769ccfedf217f4ab724b1290239c22c986acbd0b5` |
| `docs/HYBRID_OPERATING_MODEL_SNAPSHOT_RESOLVER_CONTRACT.md` | 456 | `a487f55413124a2a6613cef980410bd559b757f634c080277c4ac8d60de11a5c` | 35615 | `e90f0621ad29827be006df2af8f9454be59a2ea1bd1f2c809eb87b2b99595dfc` |
| `docs/HYBRID_OPERATING_MODEL_DOMAIN_CONTRACT.md` | 734 | `373a93f60fd6a7afcc4cc0004d3082848887ede00ccb848f07d37b2bc51707e2` | 45726 | `9b2ba39e1d6cee9174147fa77fc292e4800cbf386d7cdbb7a894c1b22660de86` |
| `docs/HYBRID_OPERATING_MODEL_IMPLEMENTATION_PLAN.md` | 301 | `52146f12f5c986bf8d15722b3834a701297d0bde366e62c7d556f5749192b3ec` | 25209 | `3052d36df7a2788f1ab8e050d9b6d7d42ac25e16df81108f745fb35105b2aee2` |

The latter six rows demonstrate that the v0.2/v0.3 upstream artifacts remain unchanged in this increment. They are context rows, not changed files.

## Validation evidence

Validation was run against the staged off-integration candidate after staging the acceptance-probe contract:

```text
structural/token validation: PASS — 32/32 required probe-family,
  outcome-tier, confidentiality, digest, and pinned-hash tokens present
pinned artifact verification: PASS — grammar/source/entity/resolver and exact
  v0.3 domain/plan canonical LF hashes match the pinned values
git diff --check: PASS
changed-path probe before this evidence addendum: PASS — only
  docs/HYBRID_OPERATING_MODEL_ACCEPTANCE_PROBE_CONTRACT.md
product/frozen-surface probe: PASS — no app/, lib/, db/, tests/, scripts/, or
  docs/evidence/ path is changed
npm run scan:secrets: PASS — secret scan passed: 2299 tracked files inspected
npm run scan:host-paths: PASS — host-absolute path scan passed: 2299 tracked files inspected
npm run typecheck: PASS — tsc --noEmit exited 0
```

This validation is documentation/evidence hygiene only. It is not product-code certification, not probe execution, not batch adjudication, not Compliance acceptance, not CTO/architect disposition, and does not lift or bypass the freeze.

## Explicit non-claims

This addendum does not claim:

- Compliance acceptance of the acceptance-probe contract or the v0.2 design suite;
- closure of GSE-R1 through GSE-R5, ENT-R1 through ENT-R6, SSR-R1 through SSR-R6, HDC-R1 through HDC-R4, or any Compliance probe;
- existence or PASS status of implementation-tier probes;
- CTO/architect approval of G1-DOM-00, G1-DOM-01, G1-DOM-02, G1-DOM-03, G1-DOM-05, G1-DOM-09, or any migration ordering;
- permission to begin product implementation, schema migration, resolver implementation, adapter implementation, test harness implementation, payroll integration, settlement integration, or activation work;
- a freeze exemption, batch-adjudication disposition, or authorization to land the design `docs/` candidate on integration;
- live external connectivity, production write-back, payroll execution, contract generation, worker classification, legal readiness, or operational readiness;
- authority to regenerate legal documents or mutate confidential oracle/fixture material.

It is a queued off-integration additive design candidate plus lane-evidence coordination notice only. Exact artifact hashes require fresh CTO/architecture and Compliance review before adoption.
