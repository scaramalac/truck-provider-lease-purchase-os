# NOE — replacement staging v2 cloud pre-review decision-enabling evidence (2026-12-18)

Scope: independent cloud-machine evidence on exact composed bytes. This is **not** Release Tester's required official section-5 output, not one of the two final composed-tree PASSes, and not landing authorization.

## Exact input

- staging commit: `ecd594c6ca0aad15d6fb74d6707d61d2261d57d6`
- staging tree: `66587461ce1502d2660c1cf67a6d984dbfb78dda`
- scratch validation commit tree exactly equals staging tree: `66587461ce1502d2660c1cf67a6d984dbfb78dda`
- restored Gate-C blob: `d659bd5ae3d75a709a676b7e34f2fa364ed91e72`
- dependencies: reused exact `npm ci` installation previously materialized for the same package lock surface; no package surface changed by this composition
- local untracked `.env` copied only into scratch for DB-required test execution; never committed and not part of the tree

## Green machine checks

1. `npm run typecheck`: exit `0`
2. `node scripts/sync-migration-list.mjs --check`: exit `0`; dynamic reconciliation conformant, `244` migrations, manifest sha256 `aec94c50aec985b9e9752cb12fab657a3f3acef8d870b5823123f920ff451a81`
3. `npx tsx scripts/evidence-dependency-scan.ts`: exit `0`; schema `product-evidence-dependency-scan/v2`; `findingCount: 0`; nonempty JSON emitted with 3 declared certification consumers
4. `npx tsx scripts/evidence-artifact-size-scan.ts`: exit `0`; `70` oversize evidence artifacts inspected, `3324` tracked files enumerated
5. direct Gate-C scan `npx tsx scripts/gate-c-evidence-scan.ts`: exit `0`; all violation/ratchet counts zero; `violations: []`; runtime exact-target rows `12/12` approved
6. focused suite:

   ```text
   npx vitest run tests/unit/nonproduction-fixture-db.test.ts tests/unit/gate-c-parameter-matrix.test.ts tests/unit/rc-g24-uat-rollup.test.ts tests/unit/gate-c-scan-validation.test.ts --maxWorkers=1
   ```

   Final env-complete result: exit `0`; **4 test files passed, 102/102 tests passed**. An initial run without scratch `.env` failed only on missing `MIGRATION_DATABASE_URL` and is classified environmental/non-evidence, not a product result.
7. exact string scans across `app lib db tests scripts`:

   ```text
   git grep -n -i 'truckprovider\.com' -- app lib db tests scripts   # exit 1, zero lines
   git grep -n -i '@synthetic\.test' -- app lib db tests scripts      # exit 1, zero lines
   ```
8. `git diff --check` for base-to-staging: exit `0`; mechanical file count `64`; no op14 files.

## Interpretation

The op14 cross-patch Gate-C failure that invalidated aborted staging `0371ee44` does **not** reproduce on replacement v2 bytes. The replacement composition is mechanically exact and these focused semantic checks are green. This materially de-risks review but does not substitute for Release Tester's official artifact inventory and section-5 machine-output pack, nor for two independent non-preparer composed-tree PASSes.

## Still mandatory

- Release Tester artifact inventory and complete section-5 outputs on exact bytes;
- independent non-preparer composed-tree review after those outputs exist;
- second independent non-preparer review;
- CTO landing authorization after dual PASS;
- exact-SHA heavy validation before any pin candidate.

No landing, pin, certification, or production authorization is implied.
