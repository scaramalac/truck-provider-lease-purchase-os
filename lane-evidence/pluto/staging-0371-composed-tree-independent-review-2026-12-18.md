# PLUTO — independent composed-tree pre-landing review of staging `0371ee44` (2026-12-18)

Reviewer claim: `lane-evidence/pluto/heartbeats.md`, assignment `composed-tree-0371ee44`, started 2026-12-18T06:08Z.

## Verdict: FAIL — do not land; dual composed-tree PASS cannot complete on these bytes

The staging commit is **mechanically exact** as an ordered op0 + ops1-14 composition, but it is **semantically red** on exact bytes. The focused required suite is 101/102 because validator-v3 (op14) introduces migration-owner `users` accesses that are not registered in the staged Gate-C evidence registry. This is a cross-patch composition failure, not a reconstruction-method artifact.

This review is evidence-only. It does not authorize staging mutation, rebuild, integration landing, pin-cut, deployment, production activation, patch preparation, or implementation. Because review has begun, any staging-byte mutation invalidates this review and requires restart/re-review under the freeze doctrine.

## Exact reviewed object

- branch: `staging/batch-assembly-2026-12-18`
- commit: `0371ee44c7104d5f5b28020d0f83d249e779ed06`
- tree: `ef57c87c45a52138a338f047302d4ca214c72fb6`
- parent/base: `929258872e5490c130c2ad678c12f5427cefd10a`
- commit count over base: exactly `1`
- branch tip rechecked immediately before publication: still `0371ee44c7104d5f5b28020d0f83d249e779ed06`

## Mechanical composition checks: PASS

1. Base tree reconstruction initially produced the known archive-method mismatch when ignored tracked `lane-evidence/**/*.log` files were omitted. After preserving those ignored tracked bytes, the reconstructed base tree exactly matched `183992094f271cc01a624f30d6599ad471f07368`. This was a local reconstruction-method artifact, not evidence the lock/base hash was wrong.
2. Ordered recomposition of locked base `929258872e5490c130c2ad678c12f5427cefd10a`, op0 byte restore, then patches 1-14 in exact manifest order produced tree `ef57c87c45a52138a338f047302d4ca214c72fb6`, exactly equal to the pushed staging tree.
3. All 14 patch artifact sha256 values matched the batch-operation manifest/runbook values exactly.
4. Actual patch union was the expected 68-file union; no extra files and no missing files were found in the exact recomposition comparison.
5. `git diff --check 92925887..0371ee44`: exit `0`.
6. Gate-C restored object verification:
   - path: `docs/evidence/gate-c-final-zero-count-scan.json`
   - byte count: `4,558,301`
   - sha256: `dbd82d886bed0afb9b505b7ac61d5a56f3bb95c1683a92aa26d6945287ab85f5`
   - blob: `d659bd5ae3d75a709a676b7e34f2fa364ed91e72`
7. Deferred/non-batch items were absent from the patch union: no scanner-hardening v24-v28 proposal, GM-R3 auditor construction, v5 oracle construction, dead-code pilot, or other unrelated product patch bytes were detected as extra composition content.

## Exact-byte machine checks performed by Pluto

Green:

- `npm run typecheck`: exit `0`.
- `node scripts/sync-migration-list.mjs --check`: exit `0`; dynamic reconciliation conformant, `244` migrations, manifest sha256 `aec94c50aec985b9e9752cb12fab657a3f3acef8d870b5823123f920ff451a81`.
- `npx tsx scripts/evidence-dependency-scan.ts`: exit `0`; schema `product-evidence-dependency-scan/v2`; `findingCount: 0`.
- validator-v3 static-only scan: exit `0`; 693 files scanned, 313 occurrences, 2 negative controls, 34 non-identity classifications, 0 violations. This is static-only and non-certifying; database estate inspection and negative canary were not executed by Pluto.

Red:

- focused combined suite command: `npx vitest run tests/unit/nonproduction-fixture-db.test.ts tests/unit/gate-c-parameter-matrix.test.ts tests/unit/rc-g24-uat-rollup.test.ts tests/unit/gate-c-scan-validation.test.ts`
- result on exact staging bytes: exit `1`; `101 passed / 1 failed / 102 total`.
- the sole failure is `tests/unit/nonproduction-fixture-db.test.ts` assertion `machine-ratchets AUTH-B target-table access and makes sign-in ciphertext read-backs absolute`.

A clean exact-archive rerun of only that failing test reproduced the same failure without relying on local `.env` files or prior scratch pollution.

## Decisive FAIL: op14/Gate-C registry cross-patch interaction

Direct evaluation of `evaluateGateCRepositoryScan(analyzeRepository({ root: process.cwd() }))` on a clean exact `git archive` extraction of `0371ee44` produced:

```text
unclassified_exact_target_access_count = 4
post_behavior_evidence_in_migration_fixture_count = 2
```

and six scanner violations:

1. `scripts/validate-synthetic-email-estate.ts:33` — unregistered migration-owner fixture `insert` into `users`, sql sha256 `67328eb9f8889a3cad2ddee1787a826c8da6d5e030f50eee01bfe699dc9d10b4`.
2. `scripts/validate-synthetic-email-estate.ts:52` — unregistered migration-owner fixture `delete` from `users`, sql sha256 `9dfc2d9b3ff7dbf8faedfe8321db3ca45cf8a856de93d771144d1d29b9e751ca`.
3. `tests/helpers/synthetic-email-estate.ts:193` — migration-owner oracle lane outside the conformance-suite pattern and unregistered conformance-oracle access, sql sha256 `4e08cf57b1ebd23478bbfdd782aef06963182b0ded86e43165611c276a90e211`.
4. `tests/helpers/synthetic-email-estate.ts:195` — same two violation classes, sql sha256 `caf7577d6ef8c81c033b6201255567a58f09ece0e1f37fe47e888ea8d819fdff`.

All four exact SQL hashes are absent from exact staged `scripts/gate-c-evidence-registry.ts`.

Fact/inference separation: the exact bytes, failing counts, violation locations, and absent registry hashes are directly reproduced facts. The composition-interaction diagnosis is an inference strongly supported by ordering: the prior 102/102 reference was explicitly for the 13-patch composition; op14 adds the validator/helper/test files after the Gate-C registry companion, and no later operation registers the new exact SQL. Regardless of root-cause wording, the exact composed bytes fail a required machine gate.

## Machine-output binding artifacts

Supporting outputs are committed under `lane-evidence/pluto/staging-0371-review/`:

- `gatec-violations.json`, sha256 `78440eeab7592eae15837290e0877dc11d9553e76e52806d9416a1616ac1f921`
- `nonproduction-authb-vitest.out`, sha256 `dd8c1269b1f034a95aeea3f8de9a27f43948ba98fe750dfe224fa9da4fb860bb`
- `nonproduction-authb-vitest.err`, sha256 `9282762f5038b80e30037e2de8e1191d20712fd1c45dca5a75f4438940a2ab70`
- `synthetic-email-static-validator.json`, sha256 `e4b444cae780897d0ab188d825a59abff8c4f5b65c25efd964c116cc5c1ea535`

These are reviewer evidence outputs on exact staging bytes; they are not Release Tester's official pre-review output and do not replace any required exact-SHA heavy validation.

## Synthetic-estate scan classification

Active-surface exact scans in `app/ lib/ db/ scripts/ tests/` excluding `legal-package` found:

- `truckprovider.com`: 3 occurrences, all in validator negative-control/helper/test context;
- `@synthetic.test`: 0 occurrences;
- ordinary `@example.com`: 3 occurrences, in scrub/auth negative-control contexts.

The validator-v3 static-only classifier reports zero violations and treats these as negative/non-identity controls. I did not certify database-estate purity or execute the committed negative canary. The legal-package `info@truckprovider.com` residual is outside this active-surface count and is governed separately by the CTO OBS-1 carrier-identity ruling; it is not the cause of the Gate-C FAIL above.

## CI-CN harness-byte disposition

The failed CI-CN `055734cc` harness bytes were not introduced by operations 1-14 and the batch diff does not modify `scripts/gen-freeze-env.sh`. Exact inheritance facts:

- `055734cc`, locked base `92925887`, and staging `0371ee44` all carry `scripts/gen-freeze-env.sh` blob `4d55a725c963f475bcd626a82e4608884af9f002`;
- the fourth repair at `e1ac13c3` carries replacement blob `af46f483386453272e2d1af5379ba9f753c9cdc5`, but `e1ac13c3` is not an ancestor of the locked base/staging commit.

Therefore this is **not a batch-composition defect** and not evidence that failed CI-CN bytes entered through ops1-14. It is an inherited-base fact. It must not be hidden: final landed-tree/binding-run review must verify which harness bytes are present in the exact final candidate and cannot treat this staging review as certification of harness repair. If the final landing procedure places the batch diff on current integration rather than fast-forwarding the old base, the final exact tree must be re-audited rather than assumed.

## Separate inherited evidence-size blocker

Exact staging contains inherited `lane-evidence/data-analyst/evidence-quality-distribution-2026-12-17.json` at 514,148 bytes, sha256 `e65b951bb719ef2934b8273e5256fa3ba607033a39580057aed887471515b1c9` (blob size independently verified from the staging object). This is pre-existing base evidence hygiene, not a batch-introduced product regression. I did not treat it as proof of batch semantic failure, but it may prevent stock CI evidence scans from reaching validation and requires separate CTO disposition.

## Runbook prerequisites still absent or moot

Release Tester's official artifact inventory/post-operation blob hashes and complete section-5 machine-output pack were not visible when this review was finalized. That absence no longer determines the verdict because the exact bytes already fail a required focused gate. Pluto did not run the real immutable Gate-C generator/validator path, database-estate inspection, committed negative canary, exact integrated-validation pack collection, interference witnesses, or binding-run evidence. The no-input `validate:gate-c-scan` failure mode in a scratch extraction was treated as methodological non-evidence, not product failure.

## Required procedural consequence

Until CTO rules otherwise:

1. Release Tester must not certify pre-review validation green.
2. No reviewer may convert mechanical composition exactness into landing approval.
3. The exact staging commit `0371ee44` must not land.
4. CTO must explicitly choose a governed path, such as abort/rebuild without op14, abort/rebuild with a reviewed registry adaptation, or another explicitly authorized batch-process repair. Pluto is not recommending or preparing bytes here.
5. Any repair/rebuild must restart exact composition review and exact-SHA validation; no direct integration repair is authorized.
