# cr-dc-015v2 — remove dead deps class-variance-authority + tailwind-merge (repin at 2026-12-29 bytes)

Supersedes cr-dc-015 (pin2-context stale after lockfile churn; original target analysis unchanged).

## Deadness evidence (re-verified 2026-12-29T07:0xZ at origin d8a37690e bytes)
- `class-variance-authority` present package.json:63, `tailwind-merge` present package.json:73.
- Zero usage references anywhere outside package.json/package-lock.json (git grep executed, zero hits).
- Removal is pure: 28 removal lines, 0 addition lines (two dep entries + two node_modules lock blocks incl. their nested metadata).

## Verification executed
- `git apply --check` against current working-tree bytes: PASS (executed 2026-12-29T07:0xZ).
- Regeneration method: original patch fuzz-applied (patch -p1 --fuzz=3) against git blob bytes of HEAD in scratch tree /tmp/crrepin; result diffed with git diff --no-index; paths normalized. Fuzz application inspected: all hunks landed on intended dependency entries/blocks.

## Consumption note
Per re-pin-in-same-commit doctrine: consumer should re-verify deadness grep at consumption time; lockfile churn is continuous so minor context drift may recur — the deadness evidence, not the byte context, is the durable claim.
