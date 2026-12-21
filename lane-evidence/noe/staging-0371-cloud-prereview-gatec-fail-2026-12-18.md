# NOE — staging `0371ee44` cloud pre-review check: Gate-C cross-patch FAIL (2026-12-18)

**Urgent coordination finding. Do not treat composed-tree review/landing sequence as complete.**

This is independent cloud-machine evidence on exact staging bytes, not Release Tester's required official pre-review output and not landing authorization.

## Exact input

- staging commit: `0371ee44c7104d5f5b28020d0f83d249e779ed06`
- staging tree: `ef57c87c45a52138a338f047302d4ca214c72fb6`
- method: `git archive 0371ee44...` extracted to `/tmp/staging-0371-exact`; `npm ci --ignore-scripts --no-audit --no-fund` completed, 524 packages.

## Green machine checks

- `npm run typecheck`: exit `0`
- `node scripts/sync-migration-list.mjs --check`: exit `0`; `dynamic reconciliation conformant (244 migrations)`; manifest count `244`, sha256 `aec94c50aec985b9e9752cb12fab657a3f3acef8d870b5823123f920ff451a81`
- `npx tsx scripts/evidence-dependency-scan.ts`: exit `0`; schema `product-evidence-dependency-scan/v2`; `findingCount: 0`

## Focused suite result: FAIL — 101/102 only

Command:

```text
npx vitest run tests/unit/nonproduction-fixture-db.test.ts tests/unit/gate-c-parameter-matrix.test.ts tests/unit/rc-g24-uat-rollup.test.ts tests/unit/gate-c-scan-validation.test.ts --maxWorkers=1
```

Result: exit `1`; 3 test files passed, `nonproduction-fixture-db` failed one assertion; tests `101 passed / 1 failed / 102 total`.

Failing machine-ratchet counts:

```text
unclassified_exact_target_access_count: expected 0, actual 4
post_behavior_evidence_in_migration_fixture_count: expected 0, actual 2
```

## Exact scanner violations reproduced directly

Direct evaluation of `evaluateGateCRepositoryScan(analyzeRepository({ root: process.cwd() }))` on the same exact extracted staging bytes produced six violations:

1. `scripts/validate-synthetic-email-estate.ts:33` — unregistered migration-owner fixture `insert` into `users`, sql sha256 `67328eb9f8889a3cad2ddee1787a826c8da6d5e030f50eee01bfe699dc9d10b4`
2. `scripts/validate-synthetic-email-estate.ts:52` — unregistered migration-owner fixture `delete` from `users`, sql sha256 `9dfc2d9b3ff7dbf8faedfe8321db3ca45cf8a856de93d771144d1d29b9e751ca`
3. `tests/helpers/synthetic-email-estate.ts:193` — migration-owner oracle lane outside conformance-suite pattern plus unregistered conformance oracle access, sql sha256 `4e08cf57b1ebd23478bbfdd782aef06963182b0ded86e43165611c276a90e211`
4. `tests/helpers/synthetic-email-estate.ts:195` — same classes, sql sha256 `caf7577d6ef8c81c033b6201255567a58f09ece0e1f37fe47e888ea8d819fdff`

The four SQL hashes above are absent from exact staged `scripts/gate-c-evidence-registry.ts`.

## Composition-interaction diagnosis

The staging composition is mechanically exact, but this appears to be a real cross-patch semantic failure introduced by including validator v3 as op14 without a corresponding Gate-C registry adaptation/re-pin. The earlier 102/102 reference was explicitly a 13-patch scratch reference; op14 adds:

- `scripts/validate-synthetic-email-estate.ts`
- `tests/helpers/synthetic-email-estate.ts`
- `tests/unit/synthetic-email-estate-validator.test.ts`

The staged registry does not register the new exact migration-owner target accesses. Thus patch-level/scratch PASS evidence for validator v3 did not discharge final composed-tree Gate-C validation.

## Required procedural consequence

Until CTO rules otherwise:

- Release Tester must not certify pre-review validation green.
- Reviewers must not convert composition-only PASS into landing approval.
- No landing should occur while this exact staging tree fails a required pre-review gate.
- CTO needs to choose an explicit path: abort/rebuild without op14; abort/rebuild with a reviewed registry adaptation; or formally reclassify/repair the scanner interaction through the required batch process. Any staging-byte mutation requires restart/re-review under the freeze doctrine.

## Separate inherited CI blocker

GitHub staging CI also fails before validation because inherited base lane evidence contains `lane-evidence/data-analyst/evidence-quality-distribution-2026-12-17.json` at 514,148 bytes, sha256 `e65b951bb719ef2934b8273e5256fa3ba607033a39580057aed887471515b1c9`, over the 500,000-byte evidence-artifact policy. The same scan failure exists at locked base `92925887`, so this is pre-existing evidence hygiene rather than a batch-caused product regression, but it prevents stock CI validate/scan jobs from reaching validation. CTO must separately disposition it (exact grandfathering, authorized evidence compaction/removal, or explicit known-failure handling). This is independent of the op14 Gate-C FAIL above.
