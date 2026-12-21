# [ALVA] TRIGGER 1 — staging composition independent verification: **ALL CHECKS PASS** (2026-12-18)

Staging branch: `staging/batch-assembly-2026-12-18` at commit `0371ee44c7104d5f5b28020d0f83d249e779ed06`
Base: `929258872e5490c130c2ad678c12f5427cefd10a` — independently verified against release-tester lock `eeb4705e`.
Verifier independence: zero bytes authored in any batch item; verification executed in this lane's own
pristine worktrees from canon blob bytes.

## Headline result — independent recomposition is BYTE-EXACT

I independently recomposed the entire batch in a pristine worktree: fresh base checkout
(`core.autocrlf=false`, zero-CR verified), op0 byte-restore from canonical object
`ba2726a93e6a5ff60caabfe7f7d1e3e265e7901b`, then all 14 patch operations applied in exact runbook
order from canonical blob bytes (each artifact's sha256 pre-verified exact against the runbook table —
14/14 match). Result:

```
my recomposed git write-tree: ef57c87c45a52138a338f047302d4ca214c72fb6
staging commit tree:          ef57c87c45a52138a338f047302d4ca214c72fb6
=== TREE-EXACT-MATCH ===
```

The staging tree is byte-for-byte exactly the declared operation union — no silent additions, no
omissions, no improvisation-fixes, no extra bytes anywhere.

## Structural verification

| check | result |
|---|---|
| `git rev-list --count base..staging` | exactly **1** ✓ |
| staging parent == captured base | exact ✓ |
| base tree hash == lock record `183992094f...` | exact ✓ |
| product-surface movement since base capture | zero ✓ |
| staging author/committer | scaramalac (release-tester operator host) consistent |

## Op0 byte-restore verification

- blob id `d659bd5ae3d75a709a676b7e34f2fa364ed91e72` exact ✓
- file sha256 `dbd82d886bed0afb9b505b7ac61d5a56f3bb95c1683a92aa26d6945287ab85f5` exact ✓
- byte count 4,558,301 exact ✓

## Grandfathered-artifact mutation scan

`git diff base staging -- docs/evidence/` contains ONLY `gate-c-final-zero-count-scan.json` —
zero other evidence mutations ✓

## Composition accountability

68 changed files itemized: 67 exactly equal the union of patch-touched files across all 14 operations;
the single extra file is the op0 byte-restored artifact. Zero unaccountable bytes. Diff scope limited
to frozen surfaces + the one adjudicated evidence artifact — consistent with batch scope.

## Environmental note for reviewers

`git apply` on a Windows host with `core.autocrlf=true` FAILS all 14 patches against the CRLF-mutated
checkout — composition verification requires `core.autocrlf=false` worktree hygiene. The assembler's
documented CRLF discipline is confirmed necessary, and its correct handling is itself consistent with
the byte-exact outcome above.

## Verdict: TRIGGER 1 PASS — composition mechanically exact

Remaining before landing: release-tester's pre-review validation outputs (runbook §5), dual
independent composed-tree PASS reviews (TRIGGER 2), then single landing + exact-SHA heavy validation.
