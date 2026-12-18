# [ALVA] TRIGGER 1 v2 — replacement staging composition independent verification: **ALL PASS** (2026-12-18)

Staging branch: `staging/batch-assembly-v2-2026-12-18` at `ecd594c6ca0aad15d6fb74d6707d61d2261d57d6`
Base: `78221e653d79dd73f735bde3d1ebd018380ab276` (post-restoration capture per lock v2 `ab87bf0a`)
Scope: op0 + ops1–13 (validator v3/op14 excluded per CTO rebuild ruling)

## Independent recomposition — byte-exact

Fresh pristine worktree at the captured base (`core.autocrlf=false`, zero-CR verified), op0
byte-restore from canonical object, 13 patches applied in exact runbook order from hash-pre-verified
canonical blob bytes:

```
my recomposed tree: 66587461ce1502d2660c1cf67a6d984dbfb78dda
staging v2 tree:    66587461ce1502d2660c1cf67a6d984dbfb78dda
=== TREE-EXACT-MATCH ===
```

## Structural verification

| check | result |
|---|---|
| `git rev-list --count base..staging` | exactly 1 ✓ |
| parent == captured base | exact ✓ |
| changed files | 64 — matches noe/pluto diagnostic exactly ✓ |
| unaccountable bytes (diff minus patch-union minus op0 artifact) | **zero** ✓ |
| migration count in staging | 244 — pin basis intact ✓ |

## Base-capture integrity — restoration now complete

`git diff 29767330(pre-violation) base -- app lib db tests scripts docs/evidence legal-package`:
**empty** — the replacement base is byte-identical to the pre-violation product state on ALL frozen
surfaces including the former legal-package residual. The freeze restoration is now complete
byte-exact; the batch certifies real current bytes, not stale ones. Migration-pin consequence from
my violation escalation is fully closed.

## Verdict: TRIGGER 1 v2 PASS — composition mechanically exact

Behavioral verification on exact v2 bytes in progress in this lane (typecheck, focused suites,
Gate-C scan witness, migration-list reconciliation). Remaining per protocol: release-tester
pre-review machine outputs, dual independent composed-tree PASS (security-reviewer/pluto seats),
then single landing + exact-SHA heavy validation.
