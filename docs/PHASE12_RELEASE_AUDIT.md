# Phase 12 release audit and requirements reconciliation

Status: consolidated audit architecture. This document does not certify production readiness, legal validity, accounting accuracy, live integration functionality or management acceptance.

## Purpose

Phase 12 is a stabilization and evidence phase, not a feature-expansion phase. The release audit establishes repeatable, synthetic-only evidence for whether the existing application works as one integrated system before production infrastructure or controlled-pilot authorization.

## Evidence architecture

Committed generated evidence files are not authoritative release evidence. They can become stale as the stacked pull requests move, and they cannot prove which exact checkout, workflow run, job outcome or test outcome produced them.

Authoritative Phase 12 evidence is generated in CI and uploaded as a tamper-evident GitHub Actions artifact named with the exact run, attempt and checkout SHA:

`phase12-release-candidate-audit-<github.run_id>-<github.run_attempt>-<github.sha>`

The uploaded `.release-evidence` artifact contains:

- `phase12-release-candidate-audit.json` — machine-readable audit result.
- `phase12-release-candidate-audit.md` — reviewable audit result.
- `migration-manifest.json` — ordered migration filenames, numeric prefixes, per-file SHA-256 hashes, numbering hazards and a canonical manifest hash bound to the exact audited commit.
- `functional-route-coverage.json` — application route inventory and functional coverage matrix for direct E2E, responsive, mobile, accessibility and error-path references.
- `workflow-step-outcomes.json` — raw serialized GitHub Actions `steps` context captured before the audit, preserving failure evidence even when a validation step fails.
- `artifact-manifest.json` — artifact paths, byte sizes, per-artifact SHA-256 hashes and an artifact-set hash.
- fresh lifecycle and performance evidence copied from the same CI workspace when those validations ran.

The audit binds evidence to:

- `git rev-parse HEAD` in the checked-out workspace.
- the GitHub checkout SHA, workflow name, job, run ID, run number, run attempt, ref, actor and run URL.
- the outcome of required workflow validation steps in the same job, captured through the GitHub Actions `steps` context, including separated runtime actor-role provisioning, migration execution, registry-backed privilege alignment and per-actor privilege verification.
- the ordered migration manifest and the database's `schema_migrations` filename/hash state.

Because the repository and workflow artifacts are public, the audit also scans artifact inputs and generated audit content for credential-shaped material and real-looking non-localhost/non-synthetic external host references. Confirmed credential-shaped material is a hard failure; local, reserved-example, `.invalid` and GitHub workflow-metadata hosts are the only narrow allowances.

A local audit run is useful for development but remains non-authoritative because it lacks the tamper-evident CI run binding.

## Migration governance controls represented in the audit

The migration-governance/security review is incorporated as explicit evidence checks and unresolved release blockers:

1. Migration filename analysis detects duplicate numeric prefixes, nonstandard suffixes and missing sequence numbers.
2. The tamper-evident migration manifest binds exact commit SHA, ordered filenames, numeric prefixes and content hashes.
3. The audit compares manifest filenames and hashes against `schema_migrations` and fails if applied migrations are missing, unexpected or hash-mismatched.
4. The audit checks whether migration execution uses a database identity separate from the runtime identity; production runtime-credential fallback is a hard failure.
5. Approval-event binding, destructive/long-lock/data-backfill risk classification and externally anchored append-only migration history remain explicit warnings until implemented.
6. Nonstandard `z` migration suffixes are deterministic under the current lexicographic runner, but they violate strict numeric-only governance and make duplicate-prefix ordering ambiguous; they must be normalized through coordinated lower-stack migration governance rather than renamed unilaterally in this audit branch.

Negative-test requirements for duplicate prefixes, missing numbers, hash mismatches, unexpected files and runtime-credential fallback are represented in unit coverage where they can be tested without mutating the shared database.

## Functional assurance inventory and coverage matrix

`lib/route-inventory.ts` discovers App Router page and API routes, classifies management, contractor-portal, public, authenticated and API surfaces, and compares each route with the existing Playwright regression suite. The CI evidence artifact records direct E2E references plus responsive viewport, mobile viewport, accessibility-scan and error-path references.

The matrix is a coverage inventory, not proof of behavior. Static route references can miss coverage created through navigation, redirects or dynamically constructed URLs, and they can overstate coverage when a spec only smoke-tests a page. Routes with gaps must be prioritized for behavior-level regression tests before release-candidate completion, especially high-risk financial, legal, contractor portal and API-contract surfaces.

The current regression/E2E framework already includes broad lifecycle, authentication shell, legal workflow/signature, settlement/escrow, performance, profitability, UAT, responsive viewport matrix, mobile accessibility and error-path specs. Phase 12 assurance should extend that framework in small slices rather than creating a parallel test system.

## Synthetic/production and privacy boundary

The audit is synthetic-development evidence only. It is not production authorization, legal approval, accounting approval, live-provider evidence or management acceptance.

The parallel synthetic/production boundary design is treated as a Phase 12 design dependency, not implemented here. Before any controlled pilot, the release candidate still needs environment separation, immutable typed data classification, cross-environment reference validation, controlled cutover, fail-closed contamination checks, raw JSONB minimization, retention/rectification rules and export minimization/recipient controls. Those implementation items remain blocked until Phase 11 closure and should not be started in this audit-architecture PR.

## Committed artifacts

- `docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv` — consolidated requirements traceability matrix covering the core matrix, Phase 10, Phase 11 and the Phase 12 directive.
- `lib/phase12-traceability.ts` — parser and structural validator for the consolidated matrix.
- `lib/migration-hazards.ts` — migration filename hazard analysis.
- `lib/migration-manifest.ts` — deterministic SHA-bound migration manifest generation.
- `lib/route-inventory.ts` — application route inventory and functional coverage assessment.
- `lib/release-workflow-outcomes.ts` — required CI step ids and fail-closed workflow-outcome evaluation.
- `scripts/validate-phase12-traceability.ts` — fast validation command for the matrix.
- `scripts/release-candidate-audit.ts` — integrated release-candidate audit runner.
- `tests/unit/phase12-traceability.test.ts` — regression coverage for matrix, workflow binding and migration-manifest behavior.
- `.github/workflows/ci.yml` — CI generation and tamper-evident artifact upload.

## Commands

```bash
npm run validate:phase12
npm run audit:release-candidate
```

`validate:phase12` checks matrix structure, required columns, duplicate identifiers, classification values and evidence consistency.

`audit:release-candidate` validates the matrix, runs legal/security validation commands, checks module route/database integration coverage, verifies critical RLS presence, checks selected financial invariants, validates migration-manifest/database correspondence, records workflow outcomes and writes evidence only to the ignored `.release-evidence` directory.

## Required status classifications

Every requirement in the consolidated matrix must use exactly one of the Phase 12 classifications:

1. Fully implemented and verified.
2. Implemented but not independently verified.
3. Partially implemented.
4. Missing.
5. Blocked by an external dependency.
6. Awaiting management approval.
7. Awaiting legal or professional approval.

The matrix is intentionally conservative. A row is not marked fully verified merely because a unit test exists or because an earlier phase reported completion; Phase 12 requires independent integrated evidence on the exact final release-candidate commit.

## Current architectural blockers

- The exact final integrated commit is not yet known because lower-stack correction propagation remains open.
- Migration numbering still has duplicate numeric prefixes, nonstandard z-suffixed migrations and missing sequence values.
- Migration approval binding, lock-risk classification and externally anchored append-only history are not yet implemented.
- Synthetic/production environment separation and privacy/data-protection implementation are blocked on Phase 11 closure.
- Performance evidence remains smoke-test evidence until the required 15/50/100/250/500/1,000-truck matrix runs.
- Legal signature evidence is not real provider sandbox evidence.

These are audit findings and validation targets, not authorization to rewrite working modules.

## Operating rules

1. Treat only the tamper-evident CI artifact for the exact final checkout as candidate release evidence.
2. Refresh matrix status only with concrete evidence and exact implementation/test locations.
3. Do not mark mock, CSV or synthetic adapters as live integrations.
4. Do not mark simulated management, legal, accounting, insurance or security approvals as genuine approvals.
5. Do not commit generated audit, lifecycle or performance evidence as a substitute for CI artifacts.
6. Re-run CI after each material merge in the Phase 9–11 stack and use only the artifact for the exact final release-candidate commit.
7. Preserve restrictions on real contractor enrollment, binding contracts, actual financing, production credentials, paid infrastructure and deployment without management authorization.
