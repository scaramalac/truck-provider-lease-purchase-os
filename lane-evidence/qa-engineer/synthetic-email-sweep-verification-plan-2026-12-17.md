# QA — synthetic-email sweep baseline and post-repair verification plan (2026-12-17)

Status: **repair not yet landed; QA end-to-end verification is not ready**. CTO `binding-rc-blocker-adjudication-2026-12-17` permanently requires every synthetic-estate email at every tier to use `@example.invalid` with no exemptions. CTO `hard-freeze-treadmill-ruling-2026-12-17` and the batch adjudication table place the sweep in the governed batch queue. QA's assigned verification begins after that repair lands in the batch candidate.

Machine baseline: `synthetic-email-sweep-baseline-2026-12-17.json`

## Pre-sweep static baseline

At integration head `ddbccac6b90f7a5dcf7f05f227b54c5ca9b0d038`, exact literal `info@truckprovider.com` occurs **41 times across 31 files** in product/test/script surfaces:

- `scripts`: 4 occurrences — owner seed plus lifecycle/runtime/performance harness consumers;
- `tests`: 36 occurrences — e2e and unit consumers;
- `app`: 1 occurrence — carrier-email default in the lease-agreement prepare surface;
- `lib` and `db`: 0 occurrences in this exact-literal scan.

This expands Avatar's portal-critical inventory: the sweep is broader than the e2e owner-signin literals. It must include `scripts/runtime-conformance-harness.ts`, `scripts/simulate-lifecycle.ts`, `scripts/frontend-performance-audit.ts`, unit helpers/fixtures, and the lease-agreement default if that default is part of the synthetic estate rather than real production configuration.

The exact literal scan is a completeness baseline, not a claim that every email-shaped test string must be rewritten. Negative validation inputs and non-identity examples require semantic review. The binding estate verification remains database/harness behavior, not blind string matching.

## QA acceptance controls after the batch repair lands

QA will treat the synthetic-email repair as green only when all of the following pass on the exact batch/commit candidate:

1. **Static sweep completeness:** exact literal `info@truckprovider.com` is absent from `app/`, `lib/`, `db/`, `scripts/`, and `tests/` except for immutable historical evidence that is explicitly excluded by CTO. Any remaining production-shaped email identity in synthetic seed/test/harness defaults is a defect, not an exemption.
2. **Fresh seed canary:** on a freshly provisioned/migrated certification database, `users` and `contractors` have zero emails outside `@example.invalid`; Atlas `syntheticEmailDomainOnly` is green with no owner exemption.
3. **Owner substitution proof:** the seeded owner/management actor exists under the chosen synthetic `@example.invalid` identity, can complete the governed sign-in/MFA path in synthetic validation, and remains usable for approval/preparer fixtures.
4. **Portal-critical regression:** Avatar's named portal battery — `contractor-portal`, `legal-signing`, and `contractor-ui` — passes post-sweep. The broader exact-literal consumers in `legal-workflows`, `settlement-escrow`, `uat`, lifecycle/mobile/performance/responsive/accessibility specs must either pass in the batch validation surface or have explicit risk-accepted deferral.
5. **Harness/runtime consumers:** lifecycle simulation, runtime-conformance harness, frontend-performance audit, unit helpers, and contract-generation fixtures resolve the replacement owner identity without stale `info@truckprovider.com` lookups.
6. **Negative canary sensitivity:** a scratch/database-negative probe proves the canary still fails when a non-`@example.invalid` user or contractor email is introduced. This must run only in scratch/synthetic validation, never by mutating the certification database.
7. **No exemption regression:** validator code must not special-case the owner, carrier, or any other class. The correct repair is data/reference rotation, not a canary exception.

## Current blocker and boundary

Product Engineer's sweep has not landed, and the hard freeze prohibits direct product/test/script landings outside the batch. QA therefore did not execute end-to-end verification and did not mutate seed, app, test, harness, or database state. This note is evidence-only preparation so post-batch verification is immediate and completeness is not reduced to the smaller portal-only subset.
