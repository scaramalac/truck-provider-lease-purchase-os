# NOE — post-compaction op0+ops1-13 scan rehearsal (2026-12-18)

Scratch diagnostic only; not staging, not official pre-review output, not landing authorization.

Using integration commit `0024908d` as a temporary post-compaction base, I recomposed op0 + ops1-13 in a real git worktree. All 13 patch hashes matched exactly; changed-file count was `64`; scratch tree was `55815f6d167867cdd0f5aff092b4ea6d08f156ca` for that exact temporary base only.

After committing the scratch composition locally so the scanner could inspect committed `HEAD` bytes, `npx tsx scripts/evidence-artifact-size-scan.ts` exited `0`:

```text
evidence-artifact size scan passed: 70 oversize evidence artifact(s) inspected, 3270 tracked files enumerated
```

This confirms the gzip compaction plus op0 Gate-C byte restore clears the inherited evidence-size blocker in the expected replacement composition shape. The final replacement base/tree must still be freshly captured and independently verified because integration lane-evidence continues moving.
