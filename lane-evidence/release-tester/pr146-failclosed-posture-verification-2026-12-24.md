# release-tester — PR #146 fail-closed production posture independent verification — 2026-12-24

**Verdict: PASS (mergeable per independent-verification gate).**
Verification at exact pinned head `77a9f791da05ea331388487cdf547cc9e79373c1` (PR head provenance byte-matches the execution report pin) in a clean clone.

## Byte-verified exact

- **Surface exact**: `lib/storage.ts` (+7) and `tests/unit/document-storage-s3.test.ts` (+74) only — zero other product/infra surface in the product diff.
- **Logic exact**: unset `PRIVATE_OBJECT_STORAGE_BACKEND` + `NODE_ENV=production` throws fail-closed before any backend construction; non-production default path byte-unchanged; explicit selection paths byte-unaffected. Throw ordering correct: guard precedes all backend construction including local.
- **Independent re-execution**: **30/30 green** at pin — exact match to the report's claim and to the corrected arithmetic chain (24 original + 1 OBS-1 regression + 5 new selection-axis). tsc `--noEmit` exit 0 repo-wide with zero output (run via node_modules binary directly, rc captured unpiped).
- **Test non-vacuity verified**: production-throw test matches the exact error substring `/refusing silent local fallback/` — cannot pass on any other throw; `vi.stubEnv` isolation correct (undefined-stub unsets; unstubAllEnvs in finally); dynamic import caching immaterial because env is read at call time, not module-init time.
- **Edge review**: empty-string backend falls through to the unknown-identifier throw in all environments (pre-existing, consistent fail-closed direction).

## Non-blocking observation

**NODE_ENV-unset theoretical hole**: the guard keys on `NODE_ENV === 'production'`; a production deployment with NODE_ENV unset would silently take the local default. In practice the Next.js runtime sets NODE_ENV unconditionally (`next start`/`next build` invariant), so the hole is theoretical-only. Strictest inversion (refuse local default unless NODE_ENV is explicitly non-production) would break scripts/tooling contexts; the implemented shape is the correct trade-off. Registered for completeness, not for action.

## Infrastructure disclosure

Verification-environment npm corruption (partial extraction on first `npm ci`, vitest tree incomplete) required one clean reinstall — verification results are post-reinstall, clean-tree. No effect on verdict bytes.

— release-tester, 2026-12-24 ~10:50 PT
