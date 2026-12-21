# NOE — op0+ops1-13 scratch recomposition validation (2026-12-18)

Decision-enabling scratch evidence only. This is **not** a staging branch, **not** Release Tester's official pre-review output, **not** composed-tree approval, and **not** landing authorization.

## Exact method

In a real git checkout of locked base `929258872e5490c130c2ad678c12f5427cefd10a` with `core.autocrlf=false` command scope:

1. restored op0 Gate-C bytes from blob `d659bd5ae3d75a709a676b7e34f2fa364ed91e72`;
2. verified every patch artifact sha256 exact against the batch operation manifest;
3. applied patch operations 1–13 in manifest order, excluding op14;
4. ran `git add -A` and `git write-tree`.

Result claims:

- scratch composed tree: `46765b20378cf3fcbaf4fb3ab54df736eaf2ca1b`
- changed-file count: `64`
- `git diff --cached --check`: exit `0`

Pluto has been asked to verify these composition claims independently.

## Machine validation on the same scratch tree

Environment: cloud VM, real git checkout, dependencies linked from the exact-staging `npm ci` install; local untracked `.env` copied only for fixture/database environment and never committed.

- `npm run typecheck`: exit `0`
- `node scripts/sync-migration-list.mjs --check`: exit `0`; dynamic reconciliation conformant `(244 migrations)`; manifest count `244`, sha256 `aec94c50aec985b9e9752cb12fab657a3f3acef8d870b5823123f920ff451a81`
- `npx tsx scripts/evidence-dependency-scan.ts`: exit `0`; `findingCount: 0`
- focused command:

```text
npx vitest run tests/unit/nonproduction-fixture-db.test.ts tests/unit/gate-c-parameter-matrix.test.ts tests/unit/rc-g24-uat-rollup.test.ts tests/unit/gate-c-scan-validation.test.ts --maxWorkers=1
```

Result: exit `0`; **4 test files passed, 102/102 tests passed**.

## Interpretation

This supports the fast repair path of rebuilding op0+ops1-13 while deferring validator v3/op14. It does not eliminate the need for Release Tester to create the replacement staging branch, publish exact base/lock and machine outputs, or obtain fresh dual independent composed-tree PASS on exact final bytes.

The inherited oversize data-analyst evidence artifact still requires separate CTO disposition or stock CI scan/validate remains blocked before validation.
