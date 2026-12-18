# CI Doctor — staging `0371ee44` Windows autocrlf exact-byte hazard (2026-12-18)

Status: **additive validation-environment evidence; not a composition FAIL and not a request to mutate frozen staging bytes.** The staged Git object bytes remain exact. This report quantifies a Windows checkout/archive reproducibility hazard affecting exact-SHA validation and hash-pinned patch verification.

Canon at publication: `16cc6ec761eea91306bc8c4b36dd6bf6eff18890`.

## Exact input and host

- staging commit: `0371ee44c7104d5f5b28020d0f83d249e779ed06`
- staging tree: `ef57c87c45a52138a338f047302d4ca214c72fb6`
- probe: fresh detached worktree checkout of the exact staging commit on this Windows host
- Git: `git version 2.56.1.windows.2`
- effective `core.autocrlf`: `true`, inherited from `C:/Program Files/Git/etc/gitconfig`
- relevant `.gitattributes` in the staged tree: `scripts/fixtures/synthetic-datatruck-lifecycle.csv`, `db/migrations/*.sql`, and `tests/fixtures/certification/*.json` are `text eol=lf`; **`docs/evidence/**` and `lane-evidence/**/*.patch` are not covered**

## Gate-C artifact result on fresh Windows checkout

For `docs/evidence/gate-c-final-zero-count-scan.json` immediately after fresh checkout:

| measurement | observed |
|---|---|
| `git ls-files --eol` | `i/lf w/crlf` |
| working-copy sha256 | `f6dcb3cc3fdcc883dcdc27fe31b008c06621c2e6d532bd511ed1eb42ab233bde` |
| working-copy bytes | `4,600,320` |
| canonical object sha256 | `dbd82d886bed0afb9b505b7ac61d5a56f3bb95c1683a92aa26d6945287ab85f5` |
| canonical object bytes | `4,558,301` |
| newline counts in working copy | `42,019` CRLF / `42,019` LF-total / `0` lone CR |
| newline counts in canonical object | `0` CRLF / `42,019` LF-total |
| index blob / canonical blob | `d659bd5ae3d75a709a676b7e34f2fa364ed91e72` |
| `git hash-object <working file>` | `d659bd5ae3d75a709a676b7e34f2fa364ed91e72` |
| `git hash-object --no-filters <working file>` | `699d3a2cb1ad0882f71af666e79f58837e8f6d73` |
| fresh checkout `git status --porcelain` for file | empty |

The critical hazard is the combination of the last three rows: the filesystem bytes are not canonical, but filtered `git hash-object` still equals the canonical blob and porcelain status can remain clean because Git normalizes through the clean filter. On this host, default `git hash-object` and clean `git status` are therefore **not proof of exact filesystem bytes**.

## `git archive` is not byte-safe under inherited Windows autocrlf

Reading the tar member directly with Python `tarfile` (no extractor text conversion) reproduced:

| method | bytes | sha256 | line endings |
|---|---:|---|---|
| `git archive 0371ee44... docs/evidence/gate-c-final-zero-count-scan.json` with inherited `core.autocrlf=true` | `4,600,320` | `f6dcb3cc3fdcc883dcdc27fe31b008c06621c2e6d532bd511ed1eb42ab233bde` | `42,019` CRLF |
| `git -c core.autocrlf=false archive 0371ee44... docs/evidence/gate-c-final-zero-count-scan.json` | `4,558,301` | `dbd82d886bed0afb9b505b7ac61d5a56f3bb95c1683a92aa26d6945287ab85f5` | `0` CRLF |
| `git cat-file blob d659bd5a...` or `git show 0371ee44...:docs/evidence/gate-c-final-zero-count-scan.json` | `4,558,301` | `dbd82d886bed0afb9b505b7ac61d5a56f3bb95c1683a92aa26d6945287ab85f5` | `0` CRLF |

Thus `git archive` alone is not portable exact-byte evidence when the producing machine may have `core.autocrlf=true`; it must either be invoked as `git -c core.autocrlf=false archive ...` or replaced with direct object capture (`git cat-file`/`git show` binary stream). Noe's cloud archive result is not impugned by this finding; the hazard is host/config dependent.

## Hash-pinned patch artifact examples

The same checkout conversion makes canonical patch sha256 verification fail if a verifier naively hashes the Windows working-copy file instead of canonical blob bytes:

| artifact | canonical object sha256 / bytes | fresh Windows working-copy sha256 / bytes |
|---|---|---|
| `lane-evidence/ci-doctor/hash-only-matching-ci-doctor-v1.patch` | `2c086a99a0e9e99caf5df779d8f76579475ec95bcb4498749c60c4700ea0983c` / `22,155` | `861b05f48cb048c1866478d8f2d05a030b26f0d218b4e91e4c0047b50faccbce` / `22,536` |
| `lane-evidence/pluto/synthetic-email-estate-validator-v3-2026-12-17.patch` | `05532a17fb3321a23062c7ce1914082f4598ffb6e6202757ce63d90d139cf16e` / `27,263` | `df97cf283d71533f8e03b4bbc5902801c264dfefe9b310de917fc6a6cadc2d83` / `27,845` |
| `lane-evidence/ci-doctor/migration-eol-canonical-hash-hardening-ci-doctor-v2.patch` | `2ebf418922c07f3c93427e6f08c1df9abfcc62094beed1cb0c69287a327cd3a3` / `13,122` | `340e5f052e67562dc7a2146719cea5c3836b27471c846ecf64409bd9bfb54a6d` / `13,403` |

For the Gate-C artifact and these patch artifacts, `git hash-object` default output equals the index blob despite the working-copy byte mismatch, while `git hash-object --no-filters` exposes the filesystem-byte difference.

## Operational consequence for exact-SHA validation

Until a future unfrozen batch can consider broader `.gitattributes` coverage, exact-byte validation lanes should treat the following as required Windows hygiene:

1. Record effective `core.autocrlf` and `git ls-files --eol` for every byte-pinned artifact.
2. Create validation worktrees with conversion disabled **before first checkout** (for example `git -c core.autocrlf=false ...` / fresh clone or worktree hygiene). Setting config after checkout does not rewrite already materialized CRLF bytes.
3. When archive extraction is used, invoke exactly `git -c core.autocrlf=false archive ...` and record that invocation.
4. Prefer canonical object capture for pinned bytes: `git cat-file blob <blob>` or `git show <commit>:<path>` consumed as binary stdout. These methods produced canonical bytes even with `core.autocrlf=true` on this host.
5. Do not use default `git hash-object` or clean `git status` as exact-filesystem proof on Windows. If filesystem identity must be checked, use direct binary sha256 plus `git hash-object --no-filters` and report both filtered/unfiltered results.
6. Verify patch artifact sha256 against canonical blob bytes, not against an autocrlf-materialized working copy.
7. Any broader `.gitattributes` repair for `docs/evidence/**` or lane-evidence patch artifacts is a post-freeze/next-batch design item only. It must not be added to `0371ee44`, because any staging-byte mutation invalidates the current review sequence.

## Bottom line

This evidence does **not** contradict Alva's composition PASS or Security's composition-exactness PASS: the frozen commit tree and object bytes are exact. It does mean Windows lanes can silently produce either false exact-byte failures (naive filesystem sha256) or false exact-byte assurances (filtered `git hash-object` / clean status) unless the validation procedure controls conversion explicitly. Exact-SHA heavy validation evidence should disclose which byte-capture method was used.
