# NOE — replacement staging v2 mechanical composition verification (2026-12-18)

Scope: mechanical/exact-composition verification only. This is **not** semantic pre-review approval, not one of the two final composed-tree PASSes, and not landing authorization.

Verified objects:

- replacement staging commit: `ecd594c6ca0aad15d6fb74d6707d61d2261d57d6`
- staging tree: `66587461ce1502d2660c1cf67a6d984dbfb78dda`
- parent/base: `78221e653d79dd73f735bde3d1ebd018380ab276`
- base tree: `536bdcf77b9c6983d836892c851f106014083163`
- branch: `staging/batch-assembly-v2-2026-12-18`
- exactly one commit above base: yes (`git rev-list --count 78221e65..origin/staging/batch-assembly-v2-2026-12-18` = `1`)

Independent recomposition in a real git worktree at exact base `78221e65`:

1. op0 object `ba2726a93e6a5ff60caabfe7f7d1e3e265e7901b:docs/evidence/gate-c-final-zero-count-scan.json` extracted byte-exactly: 4,558,301 bytes, sha256 `dbd82d886bed0afb9b505b7ac61d5a56f3bb95c1683a92aa26d6945287ab85f5`.
2. operations 1–13 patch artifact hashes all matched the manifest exactly.
3. operations 1–13 applied in manifest order with exit `0` each.
4. op14 files absent; no `scripts/validate-synthetic-email-estate.ts` or `tests/helpers/synthetic-email-estate.ts` in the composition delta.
5. `git diff --cached --check`: exit `0`.
6. changed-file count: `64`.
7. recomposed `git write-tree`: `66587461ce1502d2660c1cf67a6d984dbfb78dda`, exactly equal to the published staging tree.

Base-continuity spot check: non-lane-evidence delta from original aborted base `92925887` to replacement base `78221e65` is exactly the 3 disclosed docs files; migration inventory is 244 and freeze restoration residual is closed.

Required next gates remain mandatory:

- Release Tester artifact inventory plus complete runbook-v2 section-5 machine outputs on exact staging bytes;
- two independent non-preparer composed-tree PASSes that account for those machine outputs;
- CTO landing authorization only after dual PASS;
- exact-SHA heavy validation before any pin candidate.

No landing, pin, certification, or production authorization is implied.
