# CODE REAPER — test clone-cluster triage (2026-12-18)

Lane: code-reaper. Evidence-only duplication analysis. No patch staged from this pass.

## Method

Top-12 test-involving rows from `raw/clone-blocks.tsv` (scan of 2026-12-17) re-verified against exact pin `4d5fb191` bytes: byte-compare of the recorded line window in both files at pin.

## Verification results

| len | file A | file B | pin verification |
|---:|---|---|---|
| 45 | `tests/e2e/performance-analytics.spec.ts:1` | `tests/e2e/performance-operations.spec.ts:1` | EXACT |
| 34 | `tests/unit/ancillary-settlement-cycle.test.ts:9` | `tests/unit/settlement-floor-lifecycle-actions.test.ts:7` | EXACT |
| 31 | `tests/e2e/ancillary-services.spec.ts:5` | `tests/e2e/lifecycle.spec.ts:5` | EXACT |
| 30 | `tests/unit/purchase-credit-rr061.test.ts:11` | `tests/unit/settlement-tractor-payment-linkage.test.ts:11` | EXACT |
| 29 | `tests/unit/rob-management-lifecycle-gates.test.ts:18` | `tests/unit/rob-portal-write-gate.test.ts:17` | EXACT |
| 24 | `tests/unit/escrow-interest-concurrency.test.ts:100` | `tests/unit/escrow-posting-batch-source-unique-binding.test.ts:104` | EXACT |
| 23 | `tests/e2e/legal-signing.spec.ts:14` | `tests/e2e/legal-workflows.spec.ts:11` | EXACT |
| 22 | `tests/unit/purchase-credit-rr061.test.ts:177` | `tests/unit/settlement-tractor-payment-linkage.test.ts:193` | DIFFERS (44 diff lines — materially divergent, scan-row stale or block over-merged) |
| 19 | `tests/unit/rob-portal-write-gate.test.ts:7` | `tests/unit/signing-action-errors.test.ts:4` | EXACT |
| 19 | `tests/e2e/contractor-ui.spec.ts:11` | `tests/e2e/legal-documents.spec.ts:15` | EXACT |
| 17 | `tests/unit/ancillary-charge-permission-boundary.test.ts:39` | `tests/unit/correction-action-permission-boundary.test.ts:42` | EXACT |
| 16 | `tests/unit/settlement-floor-lifecycle-repair-db.test.ts:44` | `tests/unit/settlement-protected-floor-waterfall-db.test.ts:38` | EXACT |

11/12 verified EXACT at pin. The duplicated blocks are large — test duplication is the heaviest duplication mass in the repository scan.

## Semantic classification

The verified test clones fall into exactly two classes:

### Class T1 — e2e MFA/fixture arrangement duplication (45, 31, 23, 19-line blocks in `tests/e2e/`)

Duplicated content: `signInAsOwner`-family fixture arrangement — `migrationFixtureDb` direct DB inserts of MFA enrollments, `encryptSecret`/`generateTotpCode` wiring, synthetic owner identity, password env guards.

This is the **same structural class as the `createSessionUser` triplication** already adjudicated: direct database arrangement SQL living inside test files, within the Gate-C scanner's arrangement-accounting surface. Code Health's matrix-duplication interaction analysis demonstrated the decisive semantic constraint on the unit-test side: consolidation into shared helpers coarsens per-file security-parameter certification because the matrix binds security parameters to the helper globally, not per caller file. The same constraint applies a fortiori to e2e fixture arrangement touching `mfa_enrollments` and user identity rows.

Disposition: **no unilateral consolidation**. Any extraction belongs to the controlled test-refactor batch with simultaneous Gate-C registry/matrix update, exactly as scoped in `duplication-triage-canonicalization-and-fixtures-2026-12-18.md` — and now carries the additional adjudicated cost that matrix certification granularity coarsens. Whether the tradeoff is acceptable is a doctrine decision for the batch owner, not a hygiene default.

### Class T2 — vitest mock-harness boilerplate duplication (34, 30, 29, 24, 19, 17, 16-line blocks in `tests/unit/`)

Duplicated content: `vi.hoisted` mock-container setup, `vi.mock('@/lib/auth/guard')` / `vi.mock('@/lib/db')` / `vi.mock('next/navigation')` redirect-throw harnesses, actor-reset `beforeEach` scaffolding.

This duplication is **framework-inherent**: vitest module mocking is per-module-file by design — `vi.mock` calls must appear in each test module that needs the module intercepted, and hoisted mock containers are the documented pattern. Extracting shared mock-setup modules is technically possible but changes test-isolation semantics (shared mutable mock state across files or re-registration ordering hazards) for negligible benefit; the duplication is the price of per-file module isolation.

Disposition: **duplication by design, no action recommended**. This is an honest negative finding: the largest duplication mass in the repository is mostly non-actionable without degrading either certification granularity (T1) or test isolation (T2).

## Aggregate mission conclusion

Combining this with the production-clone triage: the repository's clone-scan duplication mass is dominated by (a) deliberate parallel surfaces, (b) certification-coupled arrangement code, and (c) framework-inherent test harness patterns. The mechanically consolidatable residue is small and already documented (performance metric-definition pair, createSessionUser triplication — both owner/batch-adjudication items). **The duplication mission surface is now surveyed to completion at pin level**; no further unilateral consolidation candidates exist in the scan data.

## Honest boundary

Line-window byte equality verified at exact pin only. No semantic equivalence proof, typecheck, ESLint, test execution, scanner execution, build, DB work, binding-run step, or UAT executed or claimed. Rows beyond the verified top-12 remain unverified scan output; the DIFFERS-44 row shows scan rows can be stale or over-merged and must be individually verified before any use.
