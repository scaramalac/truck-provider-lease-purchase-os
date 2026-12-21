# V5 golden-fixture infrastructure validation

Timestamp: 2026-12-17T03:15:00Z
Validation integration base: `b2e6fb47c3657c31ad05dbcd87cf6ebe72c8daac`
Scope: CTO/V5 G1 assignment — executable golden-fixture harness and fixture loaders prepared before domain-contract implementation.

## Implemented infrastructure

`tests/helpers/v5-golden-fixtures.ts` now provides the reusable golden-fixture bed:

- exact pinned `V5-F01` through `V5-F12` coverage with missing, duplicate, and extra case rejection;
- environment-first and repository-candidate source resolution for the reference fixture JSON and golden-fixture markdown specification;
- synthetic-only source guardrails, SHA-256/source-size integrity identity, and error messages that avoid confidential oracle values;
- heterogeneous input support, including object, scalar, and array inputs;
- canonical expectation extraction for both nested `expected` objects and top-level `expected_*` keys, with ambiguous duplicate normalized keys rejected;
- generic ordered golden-spec markdown parsing into exactly twelve synthetic `V4-G01` through `V4-G12` doctrine items, including wrapped-line preservation and ordered-coverage validation;
- async golden-case execution with deep-strict exact comparison, no numeric tolerance, and missing-handler/handler-error outcomes counted as failures rather than skipped coverage;
- adapter helpers for expected-field projection and exact integer-cent comparisons that reject fractional, non-finite, and unsafe-integer amounts; and
- `executeV5GoldenFixtures` as the drop-in load-and-execute seam for future G1 domain adapters.

`scripts/validate-v5-reference-fixtures.ts` plus `npm run validate:v5-reference-fixtures` validate both source documents without copying confidential planning content into the public repository.

## Validation

Validation integration tip was exact before commit: `b2e6fb47c3657c31ad05dbcd87cf6ebe72c8daac`.

- Focused harness control: `npx vitest run tests/unit/v5-golden-fixture-harness.test.ts` — exit 0; execution witness: 1 test file passed, 15/15 tests passed.
- Real-source validation: `npm run validate:v5-reference-fixtures` with both approved local source-path environment variables set — exit 0.
  - Reference fixture identity: `08_Reference_Test_Fixtures.json`, sha256 `706187379dda34ea5db1a153099185916551b2888a07a8ab0a4eb208b5dfec8c`, 3,024 bytes, 12/12 exact `V5-F01`..`V5-F12` cases, synthetic-only guard true.
  - Golden specification identity: `07_Golden_Fixtures.md`, sha256 `535b9802c959615096d07c0fc628f7bfb6c3808b72bd357c7e7927a9afa4e1d3`, 3,451 bytes, 12/12 exact ordered `V4-G01`..`V4-G12` items, synthetic-only guard true.
- `npm run typecheck` — exit 0.
- Focused eslint over the changed harness, validation script, unit control, and seed control — exit 0.

## Confidential-source and synthetic-input boundary

The source fixture JSON and golden specification remain confidential planning material outside the repository. They are not copied into repository fixtures or lane evidence; only file names, byte lengths, hashes, case counts, and non-confidential case identifiers are recorded here. The unit control uses independently invented synthetic fixture and doctrine text rather than copying oracle values. No production identifiers, real financial results, real contractor data, credentials, vendor-specific identifiers, or customer rows are used.

## G1 drop-in posture

The harness intentionally ships without domain handlers. Missing handlers currently fail closed as unexecuted coverage. G1 domain-contract implementation can register adapters by exact `V5-F` case id and use `executeV5GoldenFixtures` without weakening oracle comparisons, introducing tolerance, or exposing confidential expectations in test output.
