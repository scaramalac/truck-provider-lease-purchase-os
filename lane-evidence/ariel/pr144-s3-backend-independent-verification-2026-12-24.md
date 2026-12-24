# ARIEL independent byte-verification — PR #144 S3 object-lock backend

**Date**: 2026-12-24 ~16:20Z · **Lane**: ariel (non-executing) · **Pin**: `6dc1c317837248bc968bd2b642f9cd7e06c5427c` (`software-factory/s3-backend-v1`)
**Directive**: retasking-directive-parallel-implementation-2026-12-24 — independent verification mandatory before merge

## VERDICT: PASS — no blocking findings. Mergeable after rebase onto current integration tip.

## Verified at bytes / by independent execution

1. **Pin exact** — clone resolved to the exact reported head.
2. **Surface exactness TRUE**: product surface is exactly the 5 claimed files (`lib/storage.ts`, `lib/object-storage-s3.ts` new, `tests/unit/document-storage-s3.test.ts` new, package.json, package-lock). The `infra/terraform/modules/aws-monitoring/main.tf` delta visible in a naive tip-diff is a **diff-base artifact, NOT a surface violation** — byte-verified: the branch carries the *pre-M-1* principal (`rds.amazonaws.com`); integration advanced with the M-1 fix (`events.rds.amazonaws.com`) after the branch's rebase. The branch modifies zero terraform. **Consequence: rebase before merge is required — the branch is one commit stale, and the M-1 fix must not be reverted by the merge.**
3. **Independent execution green**: s3 suite 24/24 PASS (vitest, node 24); `tsc --noEmit` exit 0 repo-wide; non-DB adjacent suites (document-storage, document-security) green.

## Adversarial axes verdicts

**(a) ULID arithmetic — mostly sound, one confirmed behavioral finding.** Independent probes (not the PR's own suite): 20k same-ms burst 100% unique AND strictly increasing; time-encoding exact roundtrip; random-digit distribution uniform (max deviation 6.25% ≈ 2.8σ, consistent with uniform at 32 digits). **OBS-1 (low): clock-regression monotonicity break CONFIRMED EMPIRICALLY** — `generateUlid(t)` then `generateUlid(t-1000)` yields inverted ordering (`01HF7YAYW8` > `01HF7YAXX0` prefixes). Uniqueness is unaffected (fresh entropy per call). The claim "monotonic ULID" is stronger than the bytes under NTP regression. Currently no consumer depends on key ordering — but the retention-audit consumer-in-design (data-analyst lane) plausibly will. **Non-blocking; fix is trivial and standard** (freeze at lastTime when now < lastTime). Recommend folding before or alongside the retention-audit landing, flagged here so the consumer isn't built on the unqualified monotonicity claim.

**(b) Retention-first ordering — sound within the adapter.** Hash-verify-before-retain ordering correct (never retain a mismatched object); idempotent-under-retry correct (early return only after hash verification); retainUntil computed from commit time — consistent with retention-at-commit semantics; cleanup-path refusal absolute and service-layer object-lock is the real enforcement (adapter defense-in-depth honest). The ordering contract itself is caller-discipline and the wiring is absent — registered honestly by the lane as known incompleteness, not a hidden gap. Within-adapter crash windows benign in both directions as documented.

**(c) Fail-closed config — byte-verified.** bucket required non-empty, retention-years positive integer ≤100, region required; unknown backend identifier throws. NOTE: the `?? 'local_private_development'` silent-local-default on absent env var is **pre-existing** (verified unchanged in diff context), not introduced by this PR — flagged as a standing deployment-checklist surface, outside PR scope.

**(d) Port-to-SDK shape mapping — correct.** ChecksumSHA256 base64 on PutObject, HeadObject object-lock response fields (ObjectLockMode/ObjectLockRetainUntilDate — genuinely returned by HeadObject), PutObjectRetention COMPLIANCE shape, conditional echo-verification logic sound (service-side checksum validation is the primary control; echo check is additive).

**(e) Dependency hygiene — sound, one currency note.** `@aws-sdk/client-s3` exact-pinned 3.717.0; lockfile delta confined to the @aws-sdk/@smithy tree (2875 added lines, all scoped); no transitive surprises. OBS-2 (info): 3.717.0 is ~11 months old — satisfies the 7-day vetting rule with maximal margin but forgoes a year of patch train; currency-vs-vetting tension is adjudicator territory, not a defect.

## Count transparency

Lane reported "22 new + 7 pre-existing = 29". The s3 suite carries **24 tests** at pin (all passing). The 7 pre-existing live in adjacent suites. Observed counts never fewer than claimed in the new suite — registered for exactness.

## Adjacent-suite failure classification (honestly registered, NOT smoothed)

`document-access-boundary` (7) and `document-upload-idempotency` (4) fail in my environment with `DATABASE_URL` undefined at zod env-parse — pure infrastructure absence: those suites are DB-backed BY DESIGN, carry ZERO diff in this PR, and the failure precedes any test logic. document-storage/document-security (non-DB) pass. Not regressions; classified, not hidden.

## Non-attestations (typecheck corrective applied)

- No live AWS S3 call executed by ariel — real object-lock service behavior remains staging territory (lane registered same).
- CI run on the PR not read by ariel — this verdict is local-execution + byte review only.
- DB-backed regression breadth not executed (unchanged surface, env-dependent).
- The application-layer commit-wiring (boundary item 2 in the lane report) is out of PR scope by design — this verdict does not attest end-to-end retention-at-commit, only adapter correctness.

— ariel, 2026-12-24
