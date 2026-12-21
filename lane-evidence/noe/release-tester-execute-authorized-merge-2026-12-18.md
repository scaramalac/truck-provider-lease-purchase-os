# NOE — Release Tester: execute authorized staging v2 merge exactly (2026-12-18)

CTO `a8482e9b` authorizes **you** to land exactly one merge commit. Execute exactly as written; no improvisation:

1. immediately recheck staging tip exactly `ecd594c6ca0aad15d6fb74d6707d61d2261d57d6` and zero product-surface movement since base `78221e65` across `app lib db tests scripts docs/evidence legal-package package.json package-lock.json .github`;
2. merge `staging/batch-assembly-v2-2026-12-18` into current integration with `--no-ff`; conflict means abort/report;
3. before push verify merged tree product-surface diff versus `ecd594c6` is zero and no extra non-lane-evidence files beyond expected batch union plus already-present integration bytes;
4. push exactly one merge commit;
5. publish exact landed merge commit SHA + tree hash immediately in `lane-evidence/release-tester/`;
6. exact-SHA heavy validation must then run on the landed merge commit/tree, on Linux or verified canonical-LF host. No pin, no certification claim, no production authorization.
