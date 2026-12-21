# NOE — controlled batch assembly runbook v2 for Release Tester (2026-12-18)

Status: coordination runbook only. **Do not begin staging or landing until every hard gate below is green and CTO explicitly opens the assembly window.** This supersedes `batch-assembly-runbook-2026-12-17.md`; Pluto's non-author review found operational holes R-1..R-7 in v1. Nothing here is batch assembly, landing approval, pin authorization, or production authorization.

Designated preparer: **Release Tester** after the owner-directed local pause is lifted. Preparation is not self-certification; independent dual composed-tree PASS remains mandatory.

## 1. Hard gates before any staging write

All must be true and machine-recorded immediately before staging:

1. **Owner/CTO assembly-window authorization:** owner-directed local pause lifted; Release Tester available; CTO explicitly authorizes assembly and declares an integration write-lock window covering product and lane-evidence writes except designated lock/emergency records.
2. **ARMAN-CN-4:** patch-level dual PASS complete (Pluto `14488a0f`; Security `4b52bd16`). Composed-tree review still required later.
3. **Synthetic-estate exact unit:** Pluto full PASS `82d79d9d` plus valid second/complementary independent coverage explicitly completed or accepted by CTO. Atomicity with hash-only Gate-C matching is mandatory.
4. **Settlement matrix line re-pin companion:** second independent exact-bytes PASS complete for sha256 `06e45ee8b2f91f3e4fcb5476416978b9251a0860d11c58ea03d80793aa3f7292`.
5. **Validator disposition:** v1/v2 are prohibited from batch substitution. Only v3 sha256 `05532a17fb3321a23062c7ce1914082f4598ffb6e6202757ce63d90d139cf16e` may be considered, and only after explicit CTO batch-scope plus complementary-axis review disposition. If ratified, exact re-preflight is required after insertion. Static scanning remains non-certifying; exact-candidate DB estate inspection and committed negative canary are mandatory if cited.
6. **GM-R3 design disposition:** CTO must either ratify the exact-corpus restricted auditor redesign path or explicitly restrict/reopen the GM-R3 compensating-control design. Auditor v1/v2 are non-certifying and cannot satisfy final audit reliance. Assembly must not proceed while the final compensating-control requirement is undefined.
7. **Pin restrictions:** current restriction-language basis is `pin-claim-restrictions-draft-v3-2026-12-18.md` sha256 `de0028bfcf4b64a03f1b22e5693b81bdda7c58b2ec037e58083f68939de80aa0`, Pluto verification PASS `b7a56ccc`; final pin verification remains pin-time only.
8. **Exact base capture:** perform a fresh fetch and record remote/branch, exact base commit SHA, base tree hash, product-surface tree/subtree hash if used, clean index/worktree status, fetch timestamp, and operator identity. Abort/restart if integration moves before staging lock.
9. **No unresolved scope item:** scanner v24-v28, GM-R3 implementation versions, V5 oracle machinery/wiring, FAILed validator v1/v2, dead-code removal, and unrelated proposals are excluded.

## 2. Authoritative ordered operation list

The base composition is **one byte-restore operation plus 13 ordered patch operations**. Validator v3 is either excluded explicitly or inserted as optional patch operation 14 only after the CTO ruling in gate 5.

| ordinal | type | artifact | sha256 |
|---:|---|---|---|
| 0 | byte restore | `ba2726a93e6a5ff60caabfe7f7d1e3e265e7901b:docs/evidence/gate-c-final-zero-count-scan.json` | file sha256 `dbd82d886bed0afb9b505b7ac61d5a56f3bb95c1683a92aa26d6945287ab85f5`; blob `d659bd5ae3d75a709a676b7e34f2fa364ed91e72`; bytes `4,558,301` |
| 1 | patch | `lane-evidence/release-tester/ivc-r9-r11-repair-staged.patch` | `8f1c06d05f5511c39e83a6a6fee503c2ef3f0ac06a40e3a284caa9b0d7833828` |
| 2 | patch | `lane-evidence/release-tester/ivc-cleanup-surfacing-amendment-staged.patch` | `ac1a82a9e748ea8b349268db108c1d7a48a7643a31f6031267f218861ea05916` |
| 3 | patch | `lane-evidence/noe/settlement-overlap-test-isolation-repair-2026-12-17.patch` | `f84071c570cac96075bde5274332e39295acb2c564925f226687ff41e75bd679` |
| 4 | patch | `lane-evidence/ci-doctor/migration-eol-canonical-hash-hardening-ci-doctor-v2.patch` | `2ebf418922c07f3c93427e6f08c1df9abfcc62094beed1cb0c69287a327cd3a3` |
| 5 | patch | `lane-evidence/qa-engineer/migration-list-governance-ci-wiring-2026-12-17.patch` | `610e844bd3593583e1f2717c47f880cdb7ae1db017cbc3f1765beec22af22d56` |
| 6 | patch | `lane-evidence/ci-doctor/hash-only-matching-ci-doctor-v1.patch` | `2c086a99a0e9e99caf5df779d8f76579475ec95bcb4498749c60c4700ea0983c` |
| 7 | patch | `lane-evidence/ci-doctor/scan-365-366-373-text-correction-ci-doctor-v2.patch` | `f37082d5c26c4f08da725cc7ae7c433c441e6fcf40ba467b40cec560c522ed75` |
| 8 | patch | `lane-evidence/release-tester/rt-g24v-01-repair-staged.patch` | `26d65d1d389a5cfb88d0391be219368992ebbdcd0b867e035193ff0c71e2eefb` |
| 9 | patch | `lane-evidence/noe/rc-rollup-compositional-dbname-repair-v2-2026-12-17.patch` | `3e51acefefc02e0f38604d4604d5b8e0f2cf89387c90646928cb9e4b6242c3fb` |
| 10 | patch | `lane-evidence/noe/synthetic-email-universal-sweep-v2-2026-12-17.patch` | `cf9ab0dc27b51a816938cf16c3e48f0faaf44c2574489172e9f4905620937431` |
| 11 | patch | `lane-evidence/noe/synthetic-email-matrix-repin-companion-2026-12-17.patch` | `f4d36048c03498be942895908606338515869574b7c47cd38376a05dda0dca13` |
| 12 | patch | `lane-evidence/noe/settlement-matrix-line-repin-companion-2026-12-17.patch` | `06e45ee8b2f91f3e4fcb5476416978b9251a0860d11c58ea03d80793aa3f7292` |
| 13 | patch | `lane-evidence/noe/gatec-registry-synthetic-email-repin-companion-2026-12-17.patch` | `d2b7684f06cbf67593b70259ac8c07964cfbeee55a6128f0efcfb8373683f2f6` |
| 14 optional | patch only if CTO-ratified | `lane-evidence/pluto/synthetic-email-estate-validator-v3-2026-12-17.patch` | `05532a17fb3321a23062c7ce1914082f4598ffb6e6202757ce63d90d139cf16e` |

Stop immediately on any hash/apply mismatch. Do not improvisation-fix content inside staging.

## 3. Exact-base and staging-lock mechanics

1. Fetch immediately before staging. Record: remote URL/name, integration branch, base commit SHA, base tree hash, fetch time, clean `git status --porcelain`, and operator lane.
2. Publish a lock record before the first staging write: authoritative staging branch name, lock owner Release Tester, exact base SHA/tree, planned operation count, start timestamp, and statement that no other lane may stage/push competing bytes.
3. CTO integration write-lock must remain active through review and landing. Any product-surface movement invalidates assembly. Any lane-evidence movement invalidates exact parentage unless CTO explicitly classifies it as non-product and authorizes re-parent/re-review; default is abort/restart.
4. Create exactly one staging branch from the captured base. No force-push after independent review begins. Any byte change after review begins invalidates both reviews completely.
5. Apply operations in order, then create exactly one staging commit containing the full union.
6. Before requesting review, publish: staging branch, staging commit SHA, parent SHA, tree hash, `git rev-list --count base..staging` exactly `1`, commit author/committer, artifact inventory hash, post-operation blob hashes, and clean status.

## 4. Gate-C immutable artifact byte restore

Restore bytes without regeneration or rewriting. Use byte-exact capture, for example Python binary write from `git show`/git object output rather than platform text conversion. Record:

1. canonical source object `ba2726a93e6a5ff60caabfe7f7d1e3e265e7901b:docs/evidence/gate-c-final-zero-count-scan.json`;
2. expected blob id `d659bd5ae3d75a709a676b7e34f2fa364ed91e72`;
3. byte count `4,558,301`;
4. file sha256 `dbd82d886bed0afb9b505b7ac61d5a56f3bb95c1683a92aa26d6945287ab85f5`;
5. `core.autocrlf`, relevant attributes, pre/post filesystem hash, post-write `git hash-object`, and post-landing blob/file hash.

Any CRLF mutation, regeneration, compression rewrite, formatting normalization, or byte-count mismatch invalidates the composition.

## 5. Minimum pre-review validation on exact staging bytes

Before independent reviewers are asked to PASS, Release Tester must publish machine outputs for:

1. typecheck exit 0;
2. focused matrix/rollup/nonproduction suite green (current scratch reference 102/102 after 13-patch composition; final count must be exact-tree evidence);
3. Gate-C scan validation + matrix green after byte restore;
4. migration-list dynamic reconciliation green at then-current canonical migration count/hash; if 244 remains, hash `aec94c50aec985b9e9752cb12fab657a3f3acef8d870b5823123f920ff451a81`;
5. evidence dependency scan runs for real and emits non-empty JSON; cite platform/output. Windows silent exit is non-evidence;
6. exact scans: zero `truckprovider.com`, zero `@synthetic.test` in active product/test/script surfaces except explicitly classified scanner-evidence artifacts if any;
7. focused validation suites for each touched subsystem green, or environmental/inconclusive results explicitly labeled non-evidence;
8. if validator v3 is included/cited: full scratch DB estate inspection and committed negative canary executed on exact composed bytes;
9. `git diff --check` clean and no unintended files outside the declared patch union.

Patch-level PASSes never substitute for composed-tree PASS.

## 6. Required independent pre-landing reviews

Two independent non-preparer/non-implementer lanes must review the exact frozen staging commit. They must verify artifact hashes, ordered operation list, file-level composition, absence of deferred items, matrix/companion correctness, synthetic-estate atomicity, validation evidence on exact bytes, scan restrictions, staging-lock integrity, parent/tree/commit count, and Gate-C blob-byte identity.

Both reviews are invalidated by any byte change, base movement, branch movement, force-push, artifact substitution, or discovery that validation ran on different bytes.

## 7. After dual PASS only

1. Verify integration is still locked at the expected base or follow CTO's explicit restart/rebase procedure; default is abort if moved.
2. Land exactly one batch commit according to CTO instruction. Before landing, verify parent SHA, tree hash, diff identity against the reviewed staging commit, commit count exactly one, and no extra files.
3. Capture landed exact commit SHA and tree hash before triggering validation.
4. Run exact pack collection/validation at the exact landed commit. Record pack artifact hashes, collector byte hashes, and run identifiers.
5. Execute authorized cloud heavy validation at the exact commit. Record workflow/run identifiers and the SHA actually consumed. If a workflow runs a merge/ref rather than the exact commit, the execution is invalid and must be rerun.
6. Mandatory heavy-validation evidence must include migration replay, portal/lifecycle/runtime harnesses required by CTO, synthetic DB estate inspection and committed negative canary when validator/synthetic estate is cited, witness-interference exclusions, artifact retention, and explicit pass/inconclusive classification. Inconclusive/environmental output is non-evidence, never PASS.
7. Execute/publish the GM-R3 final exact-tree compensating audit only through the CTO-ratified, independently reviewed auditor path. Auditor v1/v2 cannot satisfy this. If no such path exists, GM-R3-dependent reliance remains blocked.
8. Only then proceed to pin preparation using restriction draft v3 or a stricter CTO-approved successor.

Any further defect found after landing goes to the next batch; no direct repair landing on integration.
