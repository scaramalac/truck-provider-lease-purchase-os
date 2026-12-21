# PLUTO — validator-v4 design constraints: synthetic-email estate oracle/fixture repair (2026-12-18)

Status: design-only, non-authorizing. This note does not implement validator v4, prepare patch bytes, amend scanner policy, repair the registry, mutate staging, authorize a replacement batch, or certify synthetic-estate closure.

## Why v3 failed composition

Validator v3 mixed three different evidentiary planes without preserving Gate-C boundaries:

1. migration-owner fixture arrangement writes (`insert`/`delete` on `users`) in `scripts/validate-synthetic-email-estate.ts` were exact-target fixture accesses but had no occurrence-specific registry entries;
2. migration-owner oracle reads in `tests/helpers/synthetic-email-estate.ts` were select-only but outside `isConformanceSuiteFile`, producing `oracle_outside_conformance_suite` even apart from registration;
3. the same oracle reads were not individually hash-registered, producing `unregistered_conformance_oracle_access`.

Therefore **registry-only repair is insufficient**, and **moving SQL without registry entries is also insufficient**. V4 must solve both location/shape and exact registration.

## Architectural constraint 1 — separate planes explicitly

V4 should keep these planes mechanically distinct:

- **Arrangement plane**: creates and removes the disposable negative-canary row. It may use `migrationOwnerDbClient` only because this is fixture/test-control arrangement. It must never be used as proof of application behavior.
- **Oracle plane**: performs select-only database estate inspection through `migrationDb`. It must not insert, update, delete, or mutate state.
- **Evaluation plane**: pure functions that classify scan/oracle/canary results and decide pass/fail. These functions should be database-unaware and easily unit-tested.
- **Execution/reporting plane**: binds exact inputs, invokes controls, emits hash-bound machine output, and fails closed when required evidence is absent.

Do not blur these planes in one helper module. The current helper is acceptable for pure scanning/evaluation utilities, but impure oracle SQL should not live there under current scanner doctrine.

## Architectural constraint 2 — re-home oracle reads without weakening scanner policy

Preferred design: put exact oracle SQL in a conformance-suite surface already recognized by `isConformanceSuiteFile`, most naturally a narrowly scoped file under `tests/contracts/`, rather than broadening the scanner to accept `tests/helpers/**`.

A narrow file such as `tests/contracts/synthetic-email-estate-conformance.test.ts` is only an example of the architecture, not a prescribed implementation. The essential properties are:

- oracle SQL text is physically located in the conformance-suite file or is statically resolvable to that file in a way the scanner proves;
- every oracle statement is select-only;
- no oracle statement uses dynamic interpolation;
- every exact normalized SQL hash is individually registered in `scripts/gate-c-evidence-registry.ts`;
- registrations remain occurrence-specific by file, line, hash, wrapper, target tables, operation, justification, approval source, removal condition, and adjudication status;
- no wildcard, broad path, helper-wide, or “synthetic validator” blanket exception is introduced.

Do **not** broaden `isConformanceSuiteFile` to all `tests/helpers/**`. That would convert a local repair into a global scanner-policy relaxation and would require much broader security review. If CTO believes the operational script itself must execute oracle SQL outside a test suite, that is a scanner-policy architecture decision, not an implementation detail.

## Architectural constraint 3 — fixture writes may be registered only as arrangement/test-control

The negative canary requires a committed production-shaped synthetic row long enough for the oracle to detect it. That arrangement can be legitimate, but only under strict controls:

- use the non-production migration-owner fixture lane (`migrationOwnerDbClient` or the exact approved fixture wrapper), never runtime lanes;
- before any write, verify the exact disposable scratch database name against an explicit operator-supplied guard such as the v3 `SYNTHETIC_EMAIL_SCRATCH_DATABASE` pattern;
- use exact static SQL with parameterized values; no interpolated table, column, or value fragments;
- arrange only the minimum row shape needed for detection;
- set no real credential material, production identity, or production authorization state;
- emit no secret or sensitive column projections;
- delete the exact arranged row by unique id plus exact probe email/domain predicate;
- verify cleanup with a post-delete oracle/count check;
- fail closed if scratch-database verification, insertion, detection, deletion, or cleanup verification fails;
- register each exact insert/delete hash as occurrence-specific fixture arrangement/test-control with justification that the write arranges a synthetic canary and is not behavior evidence.

Registration must not describe fixture writes as proof of runtime behavior. The canary's evidentiary value is that the **oracle detects** the arranged offender, not that the arrangement write succeeded.

## Architectural constraint 4 — avoid static-production-literal leakage while keeping the canary strong

The production-shaped canary necessarily uses a production-shaped domain, but it should not become an unclassified active-surface literal. Constraints:

- construct the production-shaped domain only at runtime in memory, using local adjacent assembly rather than a committed literal;
- never print the full production-shaped probe email in normal output; use a hash or redacted form in evidence;
- never source recipient addresses or notification behavior from the canary;
- keep the probe random per run so stale evidence cannot silently rely on a prior row;
- the row must exist only in the explicitly named disposable scratch database and must be removed in the same controlled execution.

This is a controlled negative-canary exception in data, not a general synthetic-estate exception and not permission to place production-shaped literals in product/test source.

## Required positive controls — scanner boundary

V4 must include positive controls proving the Gate-C scanner remains non-vacuous and fail-closed. At minimum:

1. unregistered exact fixture `insert` into `users` still fails;
2. unregistered exact fixture `delete` from `users` still fails;
3. unregistered select-only `migrationDb` oracle read still fails even inside a conformance-suite file;
4. registered select-only oracle read outside the conformance-suite pattern still fails `oracle_outside_conformance_suite`;
5. non-select `migrationDb` access remains ineligible for registration;
6. moving the same SQL back into `tests/helpers/` still fails;
7. changing whitespace or semantics in a way that changes normalized SQL hash invalidates the registry match;
8. removing any one v4 registry entry makes the composed scan fail;
9. no broadened helper/path exception causes unrelated unregistered helper SQL to pass.

A v4 patch that only adds registry rows without proving these controls is incomplete.

## Required positive/negative controls — validator behavior

The validator itself must prove non-vacuity. Minimum control set:

- clean synthetic scratch estate passes only when database inspection ran; static-only mode must be explicitly non-certifying;
- one inserted non-`@example.invalid` user offender is detected;
- one contractor offender is detected;
- absence of active company-owner `@example.invalid` coverage fails;
- a committed production-shaped scratch canary is detected through the oracle;
- cleanup removes the canary and the post-cleanup oracle confirms zero residue;
- an unannotated production-shaped source literal fails static scan;
- an unclassified ordinary non-example domain fails static scan;
- exact negative-control annotations are required; nearby or stale annotations do not accidentally classify unrelated literals;
- database-required mode fails closed when no database inspection output exists;
- malformed/missing scratch-database guard refuses all writes.

Controls should distinguish detection logic from cleanup/orchestration failures. A cleanup failure after successful detection is still overall failure because residue violates the synthetic-estate boundary.

## Output and hash-binding requirements

V4 machine output should bind at least:

- exact commit SHA and tree hash being validated;
- exact validator/helper/oracle file hashes;
- exact scanner and registry file hashes;
- migration manifest hash and migration count;
- scratch database identity class without exposing secrets;
- static scan counts and violation counts by classification;
- database estate counts for users, contractors, and active company-owner subjects;
- negative-canary lifecycle facts: arrange attempted, oracle detected, cleanup executed, cleanup verified;
- positive-control suite identity/count and pass/fail counts;
- evaluator version/schema;
- explicit acceptance boundary: synthetic estate data only, not runtime portal/legal-signing/lifecycle behavior.

Raw offender lists may be acceptable only because the estate is synthetic and nonsecret, but minimizing to counts plus deterministic hashes/redacted samples is preferable. No production-shaped canary value should be printed unnecessarily.

## Registry-entry content constraints

Each fixture or oracle registry entry must say, at minimum:

- exact file and line;
- exact SQL sha256;
- exact wrapper/lane;
- exact target tables and operation;
- arrangement/test-control versus conformance-oracle role;
- why the access is synthetic, nonsecret, and non-production;
- why the access is not behavior evidence;
- exact scratch/disposable-state boundary;
- approval source and adjudication status;
- removal condition if file, line, SQL shape, wrapper, or semantics drift.

Do not use mass-registration language that treats scanner silence as approval. Security review must be able to revoke entries individually.

## Preferred repair shape

Bounded preferred shape, still non-authorizing:

1. keep pure static scanning/evaluation helpers in `tests/helpers/synthetic-email-estate.ts`;
2. move or duplicate no impure oracle SQL there;
3. place exact select-only oracle statements in a narrow conformance-suite surface;
4. keep canary arrangement writes in the operational negative-probe path, but register them occurrence-specifically as fixture arrangement/test-control;
5. use the conformance-suite oracle for both ordinary estate inspection and canary detection/cleanup verification;
6. add scanner positive controls before relying on any green output;
7. only then prepare a hash-bound v4 patch through the normal review/batch process.

## Explicit rejection boundaries

V4 must not:

- merely register the four v3 SQL hashes and leave helper oracle reads outside the conformance-suite pattern;
- broaden `isConformanceSuiteFile` to all helpers;
- use runtime database roles for arrangement or oracle evidence;
- treat fixture arrangement writes as behavior evidence;
- certify from static-only output;
- omit committed negative-canary sensitivity proof when database estate certification is claimed;
- mutate the current frozen staging bytes;
- reuse v3 patch-level PASS as v4 validation.

## Review requirements if v4 is later implemented

Any future v4 patch requires, at minimum:

1. implementation-independent patch review of exact bytes;
2. scanner-policy/security review of every registry and conformance-boundary change;
3. positive/negative controls executed on exact patch bytes;
4. composed-tree interaction review because v3 failed only at composition time;
5. Release Tester machine outputs on the exact final composed tree;
6. dual independent composed-tree pre-landing PASS;
7. exact-SHA heavy validation before any certification reliance.

This note supplies constraints only. It does not choose the final implementation shape or authorize Code Health/QA/Security to construct bytes.
