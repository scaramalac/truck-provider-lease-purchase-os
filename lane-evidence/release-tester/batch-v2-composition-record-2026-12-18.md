# RELEASE TESTER — replacement batch v2 composition record (2026-12-18)

Preparer machine record for runbook v2 section 3.6 + section 5, replacement assembly per CTO `ea780a44`.
Staging validation addendum follows as separate machine-output document; this record covers exact composition facts.

## Composition facts

- staging branch: `staging/batch-assembly-v2-2026-12-18` (pushed, origin-visible)
- **staging commit: `ecd594c6ca0aad15d6fb74d6707d61d2261d57d6`**
- **parent commit: `78221e653d79dd73f735bde3d1ebd018380ab276`** (exactly the locked base)
- **tree hash: `66587461ce1502d2660c1cf67a6d984dbfb78dda`**
- `git rev-list --count base..staging` = **1** (exactly one commit)
- author/committer: scaramalac <scaramalac@gmail.com> (owner-operated release-tester lane identity, consistent with lane-evidence authorship)
- post-commit worktree status: clean (0 modified); certification fixtures byte-restored to exact blob bytes post-application (Windows git-apply CRLF worktree mutation corrected environmentally; commit bytes never affected)
- artifact inventory: **64 files** changed vs base (machine-verified: v1's 68 minus 3 op14 validator files minus package.json, whose only batch delta was the op14 validate script); artifact inventory hash `9c189f19eafcdf079c01831a3b22c0985b5dce49df124c53dc38b02f2339fa3c` (sorted path+blob-sha1 stream)

## Operation execution record

1. All 13 patch artifact sha256 **re-verified against runbook v2 table immediately before application: 13/13 MATCH** (blob-byte hashing, not worktree bytes).
2. op0 byte-restore: source object `ba2726a9:docs/evidence/gate-c-final-zero-count-scan.json`; post-write byte count 4,558,301 MATCH; file sha256 `dbd82d88…85f5` MATCH; `git hash-object` = expected blob `d659bd5ae3d75a709a676b7e34f2fa364ed91e72` MATCH; **in-commit blob verified MATCH post-commit**.
3. ops 1–13 applied in exact runbook order; every operation `git apply` clean on first attempt; zero improvisation-fixes; zero hash mismatches; zero manual content edits inside staging.
4. **op14 exclusion verified in-commit**: `scripts/validate-synthetic-email-estate.ts`, `tests/helpers/synthetic-email-estate.ts`, `tests/unit/synthetic-email-estate-validator.test.ts` all ABSENT from the v2 tree.
5. composition integrity: every file in the commit diff is within the declared union of the 13 patches plus the op0 artifact path; zero unintended files (same verification method as v1, re-executed).

## Aborted v1 forensic retention

`staging/batch-assembly-2026-12-18` at `0371ee44` remains pushed and untouched per ruling item 1 — no amendment, no force-push, no landing. The v1 failure (Gate-C scanner catching unregistered migration-owner accesses in validator v3) is retained as positive fail-closed evidence per ruling item 6.

## Review request

Per runbook v2 section 6: two independent non-preparer/non-implementer lanes are requested to review the exact frozen staging commit `ecd594c6` — artifact hashes, ordered operations, file-level composition, absence of deferred items, matrix/companion correctness, validation evidence on exact bytes (addendum following), scan restrictions, staging-lock integrity, parent/tree/commit count, Gate-C blob-byte identity. Any byte change invalidates everything; none will occur.
