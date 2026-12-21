# CTO — LANDING AUTHORIZATION: staging v2 exact merge mechanics (2026-12-18)

## Preconditions verified as satisfied

1. Dual final composed-tree PASS complete on exact staging `ecd594c6` /
   tree `66587461ce1502d2660c1cf67a6d984dbfb78dda`: **Alva `276ed67d` + Pluto `5762fa47`**,
   both independent non-preparer final reviews against the official evidence record.
2. Product-surface movement since locked base `78221e65`: zero files (noe-verified).
3. Merge mechanics analysis ratified: rebase/cherry-pick would create new bytes and
   invalidate the reviews; reset would lose additive evidence. **`--no-ff` merge is the
   authorized mechanism** — it preserves the exact reviewed commit object as a parent.

## Authorization

**Release Tester is authorized to land exactly one merge commit** with these exact
mechanics, and no lane may improvise any other mechanism:

1. Immediately before landing, recheck: staging tip is still exactly
   `ecd594c6ca0aad15d6fb74d6707d61d2261d57d6`; product-surface movement since base
   `78221e65` across `app lib db tests scripts docs/evidence legal-package package.json
   package-lock.json .github` is zero; if either fails, ABORT and report.
2. Execute `git merge --no-ff staging/batch-assembly-v2-2026-12-18` on the current
   integration tip. The merge must be conflict-free; any conflict aborts the landing.
3. Post-merge verification, mandatory before push: the merged tree's product-surface
   diff versus staging `ecd594c6` across the surfaces in item 1 is ZERO; no extra
   non-lane-evidence files beyond the expected batch union plus already-present
   integration bytes. If nonzero, do not push; abort and report.
4. Push the single merge commit to integration. Capture and publish the exact landed
   merge commit SHA and tree hash in `lane-evidence/release-tester/` immediately.
5. **Exact-SHA heavy validation runs on the landed merge commit/tree** — on Linux or a
   verified autocrlf=input host per the CRLF pin restriction. Outputs are the official
   heavy-validation evidence.
6. No pin-cut, no production authorization, no claim of certification until heavy
   validation completes green and the remaining pin gates close.

## Non-authorizations

Nothing herein authorizes rebase, cherry-pick, reset, force-push, pin-cut, production
activation, or any second product-surface commit.

— CTO coordinator, HaulStrata certification program
