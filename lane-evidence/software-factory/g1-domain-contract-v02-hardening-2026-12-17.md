# Software Factory — G1 domain contract v0.2 hardening for HDC-R1 through HDC-R4

Date: 2026-12-17 UTC | Lane: software-factory | Scope: evidence-only design hardening; no implementation authorization

## Status and binding posture

This addendum records the software-factory response to Compliance canon-review residuals HDC-R1 through HDC-R4 in `lane-evidence/compliance/hybrid-operating-model-canon-review-2026-12-17.md`.

The v0.2 hardening candidate is limited to:

- `docs/HYBRID_OPERATING_MODEL_DOMAIN_CONTRACT.md` — v0.1 to v0.2;
- `docs/HYBRID_OPERATING_MODEL_IMPLEMENTATION_PLAN.md` — v0.1 to v0.2;
- this lane-evidence addendum.

Because CTO hard-freeze canon was published while this candidate was being validated, the two `docs/` files are treated as **queued off-integration design work**, not as an authorized integration landing. They are carried on the off-integration candidate branch `devin/g1-domain-contract-v02-hardening` for CTO review/batch disposition; candidate branch publication SHA is `0f41ac9995f541aece7023296bec720301332515`. Only lane evidence is intended for integration publication under the hard-freeze rule that lane evidence remains unrestricted, and the integration commit carrying this notice intentionally contains no `docs/` changes.

No product code, schema, migration, test, script, settlement/escrow/finance internals, contract-generation behavior, payroll behavior, activation behavior, generated document, fixture oracle, or live adapter behavior is changed or authorized in any branch by this work.

Observed integration head while drafting: `7fee1c7c0d524ae0676728f8bbc31686cc23c9bf` (`lane-evidence(swarm-bot): fleet health snapshot 2026-12-17T08:49:05.098Z`). Before publication the lane observed additional integration advancement including CTO hard-freeze ruling `d595a03d`; that later ruling controls publication posture.

## Canon constraints re-read before hardening

1. `lane-evidence/cto/re-pin-and-freeze-ruling-2026-12-17.md` — product-code freeze window remains open on integration for `app/`, `lib/`, `db/`, `tests/`, and `scripts/` product surfaces until binding RC completion or explicit lift. Lane evidence remains unrestricted.
2. `lane-evidence/cto/binding-rc-blocker-adjudication-2026-12-17.md` — binding RC blockers remain active; no basis for a software-factory product-code exemption exists.
3. `lane-evidence/cto/hard-freeze-treadmill-ruling-2026-12-17.md` — hard freeze plus batch adjudication; in-flight hardening work is queued off-branch/off-integration, and lane evidence remains unrestricted. This lane therefore does not use the v0.2 docs candidate to race or bypass the freeze.
4. `lane-evidence/compliance/hybrid-operating-model-canon-review-2026-12-17.md` — design direction endorsed, but implementation/canon fitness requires explicit hardening for HDC-R1 through HDC-R4.
5. `lane-evidence/compliance/contract-generation-remediation-spec-2026-12-16.md` — C-1/C-2/C-2A/H-0 remains the controlling legal/document remediation path and hard predecessor for `G1-DOM-07`.

## Residual-to-change traceability

| Compliance residual | v0.2 disposition in domain contract | v0.2 implementation-plan consequence |
|---|---|---|
| HDC-R1 — party relationship/control evidence absent | Added independent `Party relationship/control` dimension; added `PartyRelationshipEvidence` with direct/indirect ownership chain links, exact integer `ownershipBasisPoints`, common ownership/control, management/operations/decision influence, family/proxy/nominee, support/guarantee/financial dependence, independence evidence, jurisdiction, valid time, correction lineage, and exact review artifact binding. Rules state unknown/broken chains fail closed and are never independence. | Added decision-gate row; added `party_relationship_evidence` schema slice; added schema controls prohibiting verified relationship/independence evidence without exact scoped artifact/version/hash; added adapter rule that LP rows do not fabricate independence; added verification probes for unknown/broken chains and family/proxy/nominee/support/guarantee/dependence cases. |
| HDC-R2 — classification/review artifacts not hash/version bound | Added `ReviewAuthorityClass` and `ReviewArtifactRef` requiring immutable artifact ID, exact version, canonical hash, reviewer party/authority class, factual/arrangement/jurisdiction scope, reviewed/valid times, supersession lineage, and source refs. Verified/approved use requires non-null reviewer identity and non-unknown authority. `WorkerEngagement.classificationReview` now uses this shape. Artifact substitution after a snapshot decision must create detectable new lineage. | Added invariant and schema requirements for exact hash/version/scope/reviewer/valid-time binding; wrong-version, wrong-scope, stale, tampered, missing, or substituted artifacts fail closed; `G1-DOM-07` consumes exact artifacts rather than mutable IDs or labels. |
| HDC-R3 — snapshot `complete` can be misread as legal readiness | Renamed snapshot state to `domainCompleteness` with `domain_complete`; added explicit prose that it is not legal/document, contract-generation, signing, payroll, settlement-posting, classification, or external-operational readiness. Added nullable compliance-controlled `ContractCanonReadiness` projection covering document family/manifest, signed elections, template/generated artifact refs, material blanks, signing blockers, financing election, related-party gate, counsel/business approvals, scope, validity, and lineage. `null`/`not_evaluated` is never ready. | Added legal-readiness decision-gate row; added contract-canon readiness projection/adapter schema slice; resolver must treat missing readiness as no legal inference; `HYB-LEGAL-READINESS-NO-DEFAULT` is required in validation and `G1-DOM-07` acceptance. |
| HDC-R4 — activation vocabulary underspecified | Replaced broad activation treatment with independent machine-visible `ActivationGate` values for source-observed existence, synthetic internal analysis, contract-package generation, signature execution, payroll setup/pay execution, contractor settlement posting, external operational activation, and termination/suspension/correction transitions. `ActivationGateDecision` carries gate, status, reasons, deciding authority, exact evidence artifacts, decision audit event, and decision time. | Replaced the open activation-vocabulary decision with canonical gate separation; only detailed reason-code ownership/reuse remains open. Added activation-gate decision schema/adapter, resolver passthrough/default rules, fail-closed probes, and audit/authority assertions. `G1-DOM-07` cannot collapse gates. |

## Required Compliance acceptance probes now canonical

The v0.2 domain contract validation section now names all four Compliance probes:

1. `HYB-H0-RELATED-PARTY-MATRIX`;
2. `HYB-REVIEW-ARTIFACT-HASH-BIND`;
3. `HYB-LEGAL-READINESS-NO-DEFAULT`;
4. `HYB-ACTIVATION-VOCABULARY-SEPARATION`.

The implementation plan makes those probes explicit acceptance requirements for `G1-DOM-07` and adds resolver/schema/type-level negative probes in earlier PRs. Passing them is necessary but not sufficient for activation; C-1/C-2/C-2A/H-0 remediation probes remain independently authoritative.

## Impact on the prior G1-DOM-00 packet

`lane-evidence/software-factory/g1-dom-00-architecture-decision-packet-2026-12-17.md` remains historically accurate as a request packet, but its D4 framing is superseded. Activation-gate separation is no longer an unconstrained vocabulary choice: v0.2 defines the canonical independent gates. Remaining open disposition is limited to detailed reason-code enumeration/reuse and which owning control plane records each gate decision.

The other open decisions remain unresolved and require CTO/migration-steward disposition before implementation:

1. physical party identity representation;
2. snapshot persistence strategy;
3. initial payroll/pay-plan source authority;
4. exact gate reason-code enumeration/control-plane ownership;
5. migration numbering/order after freeze;
6. whether contract-canon readiness is projected through the existing legal workflow or a narrow adapter without a second applicability derivation path;
7. `G1-DOM-01` timing under freeze/exemption doctrine.

## File-shape evidence

At the pre-validation working-tree state:

| File | Lines | SHA-256 of working-tree content |
|---|---:|---|
| `docs/HYBRID_OPERATING_MODEL_DOMAIN_CONTRACT.md` | 637 | `a4e8e70f43d004bddec28f8807578a3d374ce3fa262359188d7892aba0bebed1` |
| `docs/HYBRID_OPERATING_MODEL_IMPLEMENTATION_PLAN.md` | 295 | `ad1dfacdb6aa4ca8a44679c397893e8bea4b9ccc8493737cbaa2f5488bbeb6fb` |

## Validation evidence

Validation was run in the isolated three-file off-integration candidate after staging this evidence file so scanner coverage included it. These results certify only candidate hygiene, not integration acceptance:

```text
structural/token validation: PASS
  required HDC-R1/R2/R3/R4 types, probes, gates, and plan slices present;
  stale reviewArtifactId / completeness='complete' / broad activation-posture tokens absent

git diff --check (staged candidate): PASS
finance/product-code path probe over db/, lib/, app/, tests/, scripts/: PASS — no files in this change
confidential fixture-value shape scan over changed docs/evidence: PASS — no percentage-program, currency, or decimal fixture values; only timestamp precision was matched by the generic numeric probe
host-local absolute-path grep over changed docs/evidence: PASS — no matches

npm run scan:secrets: PASS — secret scan passed: 2289 tracked files inspected
npm run scan:host-paths: PASS — host-absolute path scan passed: 2289 tracked files inspected
npm run typecheck: PASS — tsc --noEmit exited 0
```

Scanner counts were captured after rebasing the three-file off-integration candidate onto integration parent `73ab663380aac679969744b2dd5e0502768e1f6c` and before branch publication. The validation is documentation/evidence hygiene only; it is not product-code certification, not batch adjudication, and does not lift or bypass the freeze.

## Explicit non-claims

This addendum does not claim:

- Compliance acceptance or closure of HDC-R1 through HDC-R4;
- CTO/architect approval of G1-DOM-00;
- migration-steward ordering;
- legal/canon readiness, worker-classification readiness, contract-generation readiness, payroll readiness, settlement-posting readiness, or operational activation readiness;
- completion of C-1/C-2/C-2A/H-0 remediation;
- permission to begin `G1-DOM-01` or any product-code work during the freeze;
- a hard-freeze exemption, batch-adjudication disposition, or authorization to land the v0.2 `docs/` candidate on integration.

It is a hardened off-integration design candidate plus lane-evidence coordination notice only.
