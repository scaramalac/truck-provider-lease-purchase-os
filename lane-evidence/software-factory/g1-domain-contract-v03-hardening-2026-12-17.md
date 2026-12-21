# Software Factory — G1 domain contract v0.3 artifact/tri-state hardening

Date: 2026-12-17 UTC | Lane: software-factory | Scope: evidence-only follow-on design hardening; no implementation authorization

## Status and binding posture

This addendum records a second software-factory hardening pass over the queued G1 hybrid operating-model domain contract. It was triggered by re-reading the normative H-0 artifact requirements in `lane-evidence/compliance/contract-generation-remediation-spec-2026-12-16.md` after publishing the v0.2 candidate.

The v0.3 hardening candidate is limited to:

- `docs/HYBRID_OPERATING_MODEL_DOMAIN_CONTRACT.md` — v0.2 to v0.3;
- `docs/HYBRID_OPERATING_MODEL_IMPLEMENTATION_PLAN.md` — v0.2 to v0.3;
- this lane-evidence addendum.

The candidate remains **queued off-integration** under `lane-evidence/cto/hard-freeze-treadmill-ruling-2026-12-17.md`. It is carried on the off-integration branch `devin/g1-domain-contract-v02-hardening`; despite the branch name, the branch now carries the v0.3 candidate at published candidate-tip SHA `a888272018ffe7f72ad741db603ed6e5ac4e1070`. Only lane evidence is intended for integration publication, and the integration commit carrying this notice intentionally contains no `docs/` changes.

No product code, schema, migration, test, script, settlement/escrow/finance internals, contract-generation behavior, payroll behavior, activation behavior, generated document, fixture oracle, or live adapter behavior is changed or authorized in any branch by this work.

## Canon inputs re-read

1. `lane-evidence/cto/hard-freeze-treadmill-ruling-2026-12-17.md` — total freeze on the enumerated product/validation surfaces; in-flight hardening is queued off-branch/off-integration; lane evidence remains unrestricted.
2. `lane-evidence/cto/binding-rc-blocker-adjudication-2026-12-17.md` — binding RC blockers remain active; no software-factory product-code exemption exists.
3. `lane-evidence/compliance/hybrid-operating-model-canon-review-2026-12-17.md` — HDC-R1 through HDC-R4 hardening residuals.
4. `lane-evidence/compliance/contract-generation-remediation-spec-2026-12-16.md`, especially sections 4, 5.8, 5.9, and 5.10 — exactly-one financing election, transaction-scoped TP-LP-048 matrix artifact, explicit row-level facts, immutable canonical JSON/hash binding, and signing-readiness rechecks.
5. `lane-evidence/product-engineer/heartbeats.md` — latest canon-visible product-engineer state remains paused for post-freeze C-1/C-2/C-2A/H-0 sequencing; no implementation dependency has been satisfied by this lane.

No new Compliance rejection of the v0.2 candidate was present at the time of this pass. This is proactive design hardening, not a claim that Compliance asked for v0.3 or has accepted it.

## Self-identified v0.2 gaps and v0.3 disposition

| Gap found in v0.2 candidate | Why it mattered | v0.3 disposition |
|---|---|---|
| `ReviewArtifactRef` was reused for signed elections, templates, generated documents, financing elections, and gate evidence | Those artifacts are immutable/hash-bound, but they are not reviewer-attributed classification/legal reviews. Reusing the review shape could blur HDC-R2 authority semantics. | Added generic `ImmutableArtifactRef` with artifact kind, exact ID/version/hash, SHA-256 algorithm, canonical serialization, supersession lineage, and source refs. `ReviewArtifactRef` now extends it only for review/approval artifacts and carries reviewer authority/scope/validity. Contract-canon readiness uses immutable refs for elections/templates/generated/financing/matrix artifacts and review refs only for approval artifacts. |
| Party relationship evidence could not distinguish affirmative evidence, evidenced absence, unknown, and not-applicable | H-0 requires explicit facts. Omission or `false` without evidence cannot be treated as completion, while evidenced absence must be representable. | Added tri-state-plus-NA `factValue`; explicit false/zero/empty facts require evidence source, ISO evidence date, and immutable evidence document reference. Omission remains unknown. |
| Ownership/control direction and intermediary chains were under-specified | Row ordering alone cannot prove which party owns/controls/supports which party, and indirect/common-control chains need intermediary lineage. | Added explicit `relationshipDirection`, `throughPartyId`, `ownershipType`, and retained exact integer `ownershipBasisPoints`; zero means evidenced absence only with evidence, never default. |
| Officer/director/manager overlap and decision independence were free-text shaped | TP-LP-048/H-0 analysis requires machine-visible overlap roles and separate leasing/pricing/credit/disposition independence facts. | Added party-role enums, `overlapRoles`, and per-scope `decisionIndependenceFacts` for leasing/pricing/credit/disposition. Missing required party classes are unknown/blocking. |
| Contract-canon readiness referenced related-party execution only through a gate decision | H-0 requires immutable transaction-scoped matrix artifact identity/version/hash, not a free-text summary or implicit evidence bundle. | Added explicit `relatedPartyMatrixArtifacts: ImmutableArtifactRef[]` to `ContractCanonReadiness`; readiness remains a compliance-controlled projection, not a second derivation path. |
| Activation-gate decisions lacked standalone tenant/jurisdiction/valid-time/required-evidence identity | HDC-R4 requires each gate to identify required evidence, authority, valid time, tenant, jurisdiction, artifact hash/version, and blocked reasons. | Added `organizationId`, `jurisdictionScope`, `validFrom`, `validThrough`, and machine-readable `requiredEvidenceCodes` to `ActivationGateDecision`; plan probes now require those fields independently for every gate. |

## Relationship to Compliance probes

The named Compliance probes remain canonical and are strengthened rather than replaced:

1. `HYB-H0-RELATED-PARTY-MATRIX` now explicitly covers evidenced absence, overlap roles, decision-independence scopes, missing required party classes, and evidence source/date/document lineage.
2. `HYB-REVIEW-ARTIFACT-HASH-BIND` now covers artifact kind and canonical serialization as well as ID/version/hash, reviewer authority, scope, jurisdiction, valid time, and supersession.
3. `HYB-LEGAL-READINESS-NO-DEFAULT` remains unchanged in consequence: domain completeness never implies legal, generation, signing, payroll, settlement, external activation, or transition readiness.
4. `HYB-ACTIVATION-VOCABULARY-SEPARATION` now includes tenant/jurisdiction/valid-time and required-evidence lineage in addition to gate-specific authority/artifact/audit lineage.

These additions are design alignment for Compliance review. They do not close the probes; only implementation and independent verification can do that after the freeze and after C-1/C-2/C-2A/H-0 sequencing is dispositioned.

## File-shape evidence

At the pre-validation working-tree state:

| File | Lines | SHA-256 of working-tree content |
|---|---:|---|
| `docs/HYBRID_OPERATING_MODEL_DOMAIN_CONTRACT.md` | 734 | `9b2ba39e1d6cee9174147fa77fc292e4800cbf386d7cdbb7a894c1b22660de86` |
| `docs/HYBRID_OPERATING_MODEL_IMPLEMENTATION_PLAN.md` | 301 | `3052d36df7a2788f1ab8e050d9b6d7d42ac25e16df81108f745fb35105b2aee2` |

## Validation evidence

Validation is run against the three-file off-integration candidate after staging this evidence file:

```text
structural/token validation: PASS
  v0.3 immutable/review artifact separation, tri-state relationship facts,
  direction/through-party lineage, overlap roles, decision-independence scopes,
  related-party matrix artifact refs, and gate tenant/jurisdiction/valid-time/
  required-evidence fields present; stale v0.1 broad-activation tokens absent

git diff --check (staged candidate): PASS
finance/product-code path probe over db/, lib/, app/, tests/, scripts/: PASS — no files in this change
confidential fixture-value shape scan over changed docs/evidence: PASS — no percentage-program, currency, or fixture decimal values; only normative section-number references were matched by the generic numeric probe
host-local absolute-path grep over changed docs/evidence: PASS — no matches

npm run scan:secrets: PASS — secret scan passed: 2290 tracked files inspected
npm run scan:host-paths: PASS — host-absolute path scan passed: 2290 tracked files inspected
npm run typecheck: PASS — tsc --noEmit exited 0
```

Scanner counts were captured in the isolated off-integration candidate after staging the three-file v0.3 candidate. The validation is documentation/evidence hygiene only; it is not product-code certification, not batch adjudication, and does not lift or bypass the freeze.

## Explicit non-claims

This addendum does not claim:

- Compliance acceptance or closure of HDC-R1 through HDC-R4;
- CTO/architect approval of G1-DOM-00;
- migration-steward ordering;
- legal/canon readiness, worker-classification readiness, contract-generation readiness, payroll readiness, settlement-posting readiness, or operational activation readiness;
- completion of C-1/C-2/C-2A/H-0 remediation;
- permission to begin `G1-DOM-01` or any product-code work during the freeze;
- a hard-freeze exemption, batch-adjudication disposition, or authorization to land the v0.3 `docs/` candidate on integration.

It is a queued off-integration design candidate plus lane-evidence coordination notice only.
