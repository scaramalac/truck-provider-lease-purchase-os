# Software Factory — G1 hybrid operating-model domain contract and implementation plan

Date: 2026-12-17 UTC | Lane: software-factory | Scope: G1 design-first canonical domain contracts for hybrid operating models

## Mission and boundary

CTO/user mission: produce a design-first G1 deliverable for HaulStrata V5 hybrid operating models — lease purchase, managed owner-operator, company/carrier fleet, W-2 worker engagements, and observed-1099 worker engagements — while preserving the existing LP finance/settlement/escrow implementation.

This lane completed the design deliverable only. It did **not** implement schema, runtime services, UI, payroll, settlement, escrow, contract execution, activation, live adapters, money movement, worker classification, or employment decisions.

Validation/rebase baseline observed for the clean candidate worktree: `ff6570896575c076e1953862a9524cd9a58af635` (`lane-evidence(alva): disbursement-catch deterministic collision probe spec — binding-UAT preparation, parameters code-verified`). The documents were initially drafted on `f6ac479e98ef07e9e63d34a458214432d0a3f568`. The integration branch is fast-moving; final rebase/push uses the then-current remote tip, and each observed upstream advancement has been evidence-only or outside the added paths. No overlapping upstream changes touched the added paths.

## Files added

| File | Lines | SHA-256 of pre-commit file content | Purpose |
|---|---:|---|---|
| `docs/HYBRID_OPERATING_MODEL_DOMAIN_CONTRACT.md` | 467 | `8c02fd3a9111f659699dabbb2734e47ed76103ec7f74b927d0e3758026a5d69f` | Canonical logical entities, independent dimensions, source-authority matrix, correction/identity/time contract, service catalog, engine-facing interfaces, validation contract, non-goals, and open architecture decisions |
| `docs/HYBRID_OPERATING_MODEL_IMPLEMENTATION_PLAN.md` | 267 | `5f0805e5f499bce05e965966aed1b096b812d7e07fd0c650d29bfd27ba24ae05` | CTO/migration-steward decision gate, PR sequence G1-DOM-00 through G1-DOM-09, additive migration strategy, verification matrix, validation commands, exclusions, and lane coordination notes |
| `lane-evidence/software-factory/g1-hybrid-operating-model-domain-contract-2026-12-17.md` | this file | — | Lane evidence and validation record |

## Source material consulted

Confidential host-local V5/V4 planning material was used only as an architecture oracle; it was not copied into the repository. Consulted source classes/files included the V5 controlling directive, the 30-agent gameplan, reference-fixture harness material, legal automation/marketplace addenda, V4 coordinator/golden-fixture doctrine, hybrid-operating-model change-order material, and the three-operating-model addendum repeated in phase prompts. Exact confidential fixture values and oracle content remain host-local.

Repository/lane material consulted included:

- `docs/ARCHITECTURE.md`, `docs/SETTLEMENT_ESCROW.md`, `docs/LIFECYCLE_MODULES.md`, and `docs/future-strata-core-readiness-register.md` for existing architecture controls;
- `lane-evidence/cto/v5-execution-commencement-2026-12-16.md` and related CTO freeze/lane canon for execution posture;
- `lane-evidence/compliance/contract-generation-remediation-spec-2026-12-16.md` for legal/document canon dependencies;
- `lane-evidence/avatar/portal-surface-verification-and-g1-inventory.md` for portal coupling inventory;
- current product code around program options, contractor/legal fact derivation, settlement creation, finance input calculation, performance-driver labels, tenant-aware schema, and integration contracts. These files were read for interface inventory only and are not modified by this deliverable.

## Canonical design decisions captured

1. Operating model, observed worker relationship, classification review, compensation method/channel, asset ownership/control, operating authority, payer/engaging entity, jurisdiction, and time are independent dimensions. None may be inferred solely from another.
2. Machine operating-model values are `lease_purchase`, `managed_owner_operator`, and `company_fleet`; `w2`, `observed_1099`, and `unknown` are observed evidence states, not legal classification conclusions.
3. Existing LP program configurations, signed terms, settlement/escrow/title controls, and historical fixture semantics are preserved. No blanket 1099 or contractor-classification backfill is permitted.
4. W-2 percentage compensation is wage/payroll compensation and must never post through contractor settlement machinery.
5. Company-truck observed-1099 arrangements may be analyzed read-only but new activation is blocked pending qualified review.
6. Managed owner-operator commercial terms remain configurable proposal data until separately approved; unapproved rates are not canon.
7. Canonical identity is tenant-scoped; external source objects are keyed by tenant/source/object type/external ID/source revision. Ambiguous identities remain unresolved rather than silently joined.
8. Money uses integer minor units or exact rational arithmetic with explicit rounding boundaries. Missing data is unknown/materially incomplete, never zero-filled.
9. Effective-dated corrections are forward-only with valid-time, observation-time, and supersession lineage. Signed/posted history is not rewritten.
10. G1 introduces logical domain service interfaces inside the modular monolith; it does not create a second finance engine, execution engine, payroll system, or automation runtime.
11. W-2/payroll and contractor-settlement economics reconcile analytically but never post through one another.
12. Physical party representation, snapshot persistence, initial payroll/pay-plan authority, activation-block vocabulary, and migration numbering remain explicit CTO/migration-steward decisions before implementation.

## Implementation-plan shape

The plan sequences implementation as small reviewable PRs:

1. `G1-DOM-00` — architecture signoff evidence only;
2. `G1-DOM-01` — pure domain types, service-catalog interfaces, and invariant evaluator;
3. `G1-DOM-02` — additive dimension schema after migration-steward assignment;
4. `G1-DOM-03` — deterministic dimension snapshot resolver;
5. `G1-DOM-04` — legacy LP compatibility adapter with no hidden reclassification;
6. `G1-DOM-05` — read-only hybrid import source contracts;
7. `G1-DOM-06` — financial truth interface integration without settlement/escrow behavior changes;
8. `G1-DOM-07` — legal/workflow fact bridge only after compliance contract-canon remediation;
9. `G1-DOM-08` — portal/management branching;
10. `G1-DOM-09` — G1 exit evidence pack.

The plan does not authorize implementation by itself. It explicitly requires CTO architecture disposition, migration-steward ordering, and gate/freeze coordination before product code.

## Finance-engine boundary proof

Intended diff is limited to the two `docs/` design files plus this lane-evidence file. No changes were made under settlement/escrow/ledger/purchase/finance internals, migrations, application routes, server actions, UI, tests, or scripts.

A targeted diff-path probe over finance-sensitive paths produced no files:

```bash
git diff --name-only -- db/migrations lib/finance app/api/settlements lib/actions/settlements.ts
# no output
```

## Validation performed

This is documentation/evidence-only work, so no product-code unit/e2e test was applicable. The following focused validation was run in the clean candidate worktree:

1. Heading-structure scan for both documents: PASS — canonical contract sections 0–11 and implementation sections 1–8 are ordered and unique; contract subsection 7.1–7.7 sequence verified after adding the service catalog.
2. Confidential exact fixture-value scan over both docs: PASS — no matches for exact legacy/managed-program percentage forms or decimal equivalents after replacing shorthand percentage-program wording with non-confidential descriptive wording.
3. `npm run scan:host-paths`: PASS — initial pre-staging result `host-absolute path scan passed: 2140 tracked files inspected`; final post-staging result is recorded below.
4. `npm run scan:secrets`: PASS — initial pre-staging result `secret scan passed: 2140 tracked files inspected`; final post-staging result is recorded below.
5. Manual source/canon consistency review: PASS — contract preserves LP behavior, no global 1099 default, W-2/payroll separation, blocked company-truck observed-1099 activation, configurable managed-OO proposal posture, no finance-engine fork, read-only adapter posture, and no live write-back.
6. `npm run typecheck`: PASS — `tsc --noEmit` exited 0 in the clean worktree before rebasing onto the latest integration tip. This is environmental confirmation only; the deliverable does not change TypeScript code.

Final scan results:

```text
# Pre-rebase post-staging scans at base f6ac479e:
npm run scan:secrets
secret scan passed: 2143 tracked files inspected
npm run scan:host-paths
host-absolute path scan passed: 2143 tracked files inspected

# Post-rebase scans at base ff657089:
npm run scan:secrets
secret scan passed: 2175 tracked files inspected
npm run scan:host-paths
host-absolute path scan failed:
scripts/validation-witness.mjs:27:39: windows-user-profile: C:/Users/<user> [redacted]
```

The post-rebase host-path failure is a pre-existing integration-baseline defect in `scripts/validation-witness.mjs`, outside this commit's diff and currently protected by the CTO product-code freeze on `scripts/` surfaces; `git diff --name-only HEAD^ HEAD` contains only the two design docs plus this evidence file. This lane did not edit that unrelated metric-lane file.

Additional final-diff probes: PASS — commit paths are only the two design docs plus this evidence file; the finance-sensitive commit-path probe produced no output; the confidential exact fixture-value scan over both docs produced no output; `git diff --check HEAD^ HEAD` passed.

## Repository hygiene / lane coordination notes

- The shared lane clone contained unrelated dirty Gate-C/test files and temporary verification files owned by other lanes. To avoid contaminating them or this deliverable, this lane used an isolated detached worktree based on the current integration tip and copied only the two intended design documents into it.
- The earlier local-ahead PR-shepherd evidence commit is already present in the integration-tip history used here; no reset, rebase of another lane's work, or destructive operation was performed.
- Product implementation remains frozen/gated. This evidence is a design artifact and coordination input, not a claim of G1 implementation completion.
- Compliance remediation remains a hard predecessor for the legal/document bridge. Portal work should consume the avatar inventory only after snapshot resolution is stable.
- Data Analyst's CO11/CO15 baseline identifies hybrid domain contracts as a blocker; this deliverable supplies the missing canonical contract and implementation sequence for CTO review, but does not itself satisfy implementation, migration, independent verification, or activation acceptance.

## Remaining open decisions for CTO / migration steward

1. Physical representation of canonical parties and links to existing legal entities, contractors, and performance drivers.
2. Whether dimension snapshots are always derived on demand or also persisted as immutable regenerable projections.
3. Initial authoritative source class for payroll/pay-plan synthetic imports.
4. Exact activation-block vocabulary shared with the future execution/runtime contract.
5. Exact migration number and ordering after freeze/migration-steward assignment.
6. Approval path for any future configurable managed owner-operator terms; no commercial term is approved by this design.
