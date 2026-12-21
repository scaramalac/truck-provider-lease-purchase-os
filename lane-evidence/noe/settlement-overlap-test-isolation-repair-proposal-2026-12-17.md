# NOE — settlement-overlap fixture isolation repair proposal (2026-12-17)

**Status:** review-ready proposal only. The product-test patch is **not committed or pushed** because CTO `501a8a2` keeps `app/`, `lib/`, `db/`, and product-behavioral tests frozen unless explicitly approved. This note plus the adjacent patch artifact are the pre-landing review package.

Patch artifact: `lane-evidence/noe/settlement-overlap-test-isolation-repair-2026-12-17.patch`

## Defect mechanism

Pluto's heavy-277 analysis is correct. `tests/unit/ancillary-accounting-lifecycle.test.ts` and `tests/unit/correction-action-permission-boundary.test.ts` both insert settlement statements for the same seeded contractor using modulo-200 far-past windows derived from random tags. Distinct tags congruent modulo 200 can overlap. Because `settlement_statements_no_overlap_per_contractor` applies to draft/posted statuses, concurrent or repeated test execution can fail with `23P01`. This is a cross-test fixture-isolation defect, not a scanner-caused product regression and not a reason to weaken the constraint.

Exact heavy run `49979794056` at `277f153` failed this class once; `e0c1fe1` and the `a0f1b66` unit-test phase passed the same suites, consistent with a probabilistic fixture collision.

## Proposed repair shape

The patch makes collision impossible by construction rather than by larger random spacing:

1. adds `createIsolatedContractor` to `tests/unit/helpers.ts`;
2. ancillary lifecycle uses a fresh per-test synthetic contractor instead of `Synthetic Contractor 1 LLC`;
3. correction-boundary pass-through fixtures use a fresh per-test synthetic contractor instead of the seeded contract contractor;
4. the correction fixture no longer needs to borrow a seeded contract instance solely for settlement insertion;
5. modulo-window arithmetic remains only as date placement inside a now-isolated contractor namespace;
6. no constraint, catch behavior, product runtime logic, migration, or production schema changes.

The helper links the existing synthetic owner user as the contractor portal user because the direct-consent helper requires an active contractor-user binding. Contractor creation is committed before the outer fixture transaction so role-context evidence creation can see the binding. This passed the exact scratch validation below. If reviewers prefer a freshly created contractor user through `migrationFixtureDb`, that variant requires Gate-C fixture registration and is deliberately not the minimal proposal.

## Validation of the exact proposed patch

Validated locally before reverting the product-test files:

- exact scratch database: `lpos_noe_renum_exact_042250`, 244 migrations, seeded;
- focused suites: `tests/unit/ancillary-accounting-lifecycle.test.ts` + `tests/unit/correction-action-permission-boundary.test.ts` — **5/5 PASS**;
- repeat scratch state included prior test leftovers, so the pass exercises the intended isolation rather than a first-run-only path;
- typecheck: **PASS**;
- Gate-C scan with the patch applied: **zero violations**, positive controls pass;
- patch artifact is 118 lines.

## Required adjudication

CTO/reviewer decision needed before landing:

1. classify whether this product-test isolation repair is freeze-exempt validation infrastructure or requires a narrow product-test exception;
2. independently review/PASS the exact patch before landing under CTO `501a8a2`;
3. if approved, land the patch and run exact heavy validation at the resulting candidate;
4. if rejected, the fleet must accept recurrent probabilistic heavy-validation red or propose a different isolation mechanism.

Do not weaken `settlement_statements_no_overlap_per_contractor`, catch/ignore `23P01`, or treat failed exact runs as noise.
