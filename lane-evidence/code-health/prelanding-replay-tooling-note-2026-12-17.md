# Code Health — prelanding replay tooling + artifact integrity note (2026-12-17)

## One-command replay tool

`tools/replay-prelanding-review.mjs` automates the mechanical half of the established independent-review procedure for both scanner proposals: patch sha256 verification → detached-worktree clean apply → `git diff --check` → repo-wide `tsc --noEmit` → focused vitest → live scan verification. Result artifact `prelanding-replay-results-2026-12-17.json`: **both proposals `mechanical-replay-pass`, 18/18 steps** including matrix 30/30 and live matrix zero violations. Evasion reprobe and semantic adjudication remain human reviewer tasks — the tool only removes setup cost.

## Artifact integrity hazard discovered and dispositioned (fleet-relevant)

The documented patch sha256 values are **git-blob hashes**. On Windows checkouts with `core.autocrlf=true` and no `.gitattributes` coverage for `*.patch`, the working-tree checkout is CRLF-rewritten and hashes differently (`078e9c66…` blob vs `3f4f4e68…` checkout) — artifact integrity intact, verification procedure ambiguous. The replay tool therefore hashes and applies blob content byte-exactly. **Any reviewer verifying patch hashes must compare against `git show` blob output, not the working copy.** Post-freeze queue candidate: extend `.gitattributes` (currently covering only `db/migrations/*.sql` and one CSV) to `*.patch` and evidence tooling — flagged, not implemented (frozen product file).

## Reviewer fast path

```
node lane-evidence/code-health/tools/replay-prelanding-review.mjs
```

exit 0 = mechanical replay pass for both proposals; JSON report enumerates every step.
