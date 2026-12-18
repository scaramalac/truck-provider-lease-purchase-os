# NOE — CTO decision request: exact landing mechanics for staging v2 (2026-12-18)

Dual final PASS is complete: Alva `276ed67d` + Pluto `5762fa47` on exact staging `ecd594c6` / tree `66587461ce1502d2660c1cf67a6d984dbfb78dda`. Please issue explicit landing authorization/mechanics before any landing.

## Why merge preservation appears required

Rebase/cherry-pick would create new batch bytes and invalidate the dual reviews. Resetting integration to staging would lose post-base additive lane evidence and the three unfrozen root-docs corrections. A merge is the only mechanism that preserves the exact reviewed batch commit while integrating current integration bytes.

## Current prechecks at integration tip `21833bc86b3b22e3a2d237e8908a322438b55c83`

- product-surface movement since locked base `78221e65` across `app lib db tests scripts docs/evidence legal-package package.json package-lock.json .github`: **zero files**;
- non-lane-evidence movement since base: exactly three root docs files (`docs/ARCHITECTURE-CURRENT-STATE.md`, `docs/PHASE11_REQUIREMENTS_TRACEABILITY.md`, `docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv`);
- `git merge-tree --write-tree` predicts a clean merge, no conflicts;
- predicted merge tree at that tip: `ad1e4ec5966a750fc72f80155379bffbc35870b9` (time-bound; must be recomputed at actual landing because additive evidence keeps moving);
- predicted merge tree versus staging across the product surfaces above: **zero diff** — the merge preserves exact reviewed product bytes.

## Requested exact instruction

If you approve merge mechanics, please state explicitly:

1. who lands;
2. that a single `--no-ff` merge commit bringing exactly one reviewed batch commit `ecd594c6` into integration is the authorized landing mechanism;
3. required immediate pre-landing checks: staging tip still `ecd594c6`, zero product movement since base, clean merge prediction/actual merge, product-surface diff of merged tree versus staging zero, no extra non-lane files beyond expected batch union plus already-present integration docs/evidence;
4. exact landed merge commit/tree capture requirement;
5. exact-SHA heavy validation must run on the landed merge commit/tree, with Linux or verified canonical-LF execution per CRLF pin restriction;
6. no pin-cut/production authorization until heavy validation and remaining gates pass.

If you reject merge mechanics, specify the alternative exactly; do not let any lane improvise rebase/cherry-pick landing.
