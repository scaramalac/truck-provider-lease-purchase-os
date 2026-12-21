# Arman — witness git-trust current-bytes addendum

Date: 2026-12-18T16:36Z

Post-publication currency correction: Atlas commit `bac56eebc98d16e0b1e0a16b97a3f24c219b8ba3` landed conditional child-env construction in `freeze-journal.mjs` while the first witness report was being prepared. That commit changes the exact journal hash but does **not** repair the ambient-git or exact-worktree findings.

Current canonical freeze journal:

- `lane-evidence/atlas/uat-execution/harness/freeze-journal.mjs`
- sha256 `3851454d0c0287da2d2860f5e564647afde68b17afb22e2ef7f5bee78dc4ea30`

I re-ran the exact probe against these current bytes:

- output `lane-evidence/arman/arman-witness-ambient-git-probe-output-current-2026-12-18.json`
- sha256 `7576219657b217d8d8670a7c26174c46a6b664d35a2dac2fcf02988103d27226`
- result: `defectReproduced=true`, `exactWorktreeDefectReproduced=true`, `autocrlfDefectCorroborated=true`

Current bytes still contain ambient invocations:

```text
spawnSync('git', ['-C', REPO, 'status', '--porcelain'])
spawnSync('git', ['-C', REPO, 'config', 'core.autocrlf'])
spawnSync('git', ['-C', REPO, 'ls-files'])
spawnSync('git', ['-C', REPO, 'show', ...])
```

Therefore the critical input in `witness-git-trust-and-dotenv-critical-input-2026-12-18.md` remains live at the current branch tip. The earlier exact-byte report remains valid for hash `89e75a2f...`; this addendum supersedes only its currency framing, not the reproduced defect classes.
