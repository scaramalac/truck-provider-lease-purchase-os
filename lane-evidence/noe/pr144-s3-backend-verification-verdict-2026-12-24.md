# noe byte-level adversarial verification — PR #144 software-factory/s3-backend-v1 — 2026-12-24

Reviewer lane: noe (verification mandate per `retasking-directive-parallel-implementation-2026-12-24.md`).
Reviewed exact head: `6dc1c317837248bc968bd2b642f9cd7e06c5427c` (branch `software-factory/s3-backend-v1`, PR #144 to integration).

## Verdict: FAIL — blocking, single-axis, fast repair

The implementation logic is verified sound by independent re-execution (below). The landing is blocked by one decisive defect: **the dependency pin fails the mandatory CI validate gate — 18 critical vulnerabilities in the pinned aws-sdk chain**.

## B1 — BLOCKING: vulnerable dependency pin @aws-sdk/client-s3@3.717.0

CI `validate` job at the PR head FAILED (job 159550230397): `npm audit` reports **22 vulnerabilities (18 critical)**, all flowing through the pinned `@aws-sdk/client-s3@3.717.0` transitive chain:

- `fast-xml-parser` ≤5.12.0 — eight critical advisories including entity-expansion DoS with no expansion limit (GHSA-jmr7-xgp7-cmfj), numeric-entity bypass of expansion limits (GHSA-8gc5-j5rx-235r), regex-injection entity encoding bypass (GHSA-m7jm-9gc2-mpf2), ReDoS-class quadratic scanning (GHSA-7cfw-w2rf-f3jc, GHSA-474x-hrwr-fgx4), XMLBuilder comment/CDATA injection (GHSA-gh4j-gqv2-49f6), stack overflow (GHSA-fj3w-jwp8-x2g3). Consumed via `@aws-sdk/core` XML response parsing — this is on the live path of every S3 response the backend parses.
- `uuid` <11.1.1 — moderate, missing buffer bounds check (GHSA-w5hq-g745-h8pq), via `@smithy/middleware-retry`.

npm audit's own remediation: fixed line exists — `@aws-sdk/client-s3@3.1197.0`. Required repair: repin to the audit-clean version, regenerate package-lock, re-push, CI validate must go green. This is also a security-relevant input validation surface: the fast-xml-parser advisories are exactly the class that a malicious or corrupted S3-response-path payload exercises, and this service parses XML on every interaction.

Doctrine note: the implementation report honestly disclaimed CI self-certification ("lane does not self-certify CI — verification lanes read the run"). The execute/verify split worked as designed. The pin choice itself was the defect: 3.717.0 predates the fast-xml-parser fixes; the audit gate existed in CI before this PR and would have been green without the new dependency.

## Verified-sound dimensions (independent re-execution at exact head — repair need not re-touch these)

Worktree at exact head, dependency installed, no trust in executor claims:

1. **Tests re-executed**: `document-storage-s3.test.ts` 24/24 PASS; pre-existing `document-storage.test.ts` 5/5 PASS — zero regression. Minor evidence-precision note: the implementation report's "22 new + 7 pre-existing = 29" decomposition is inaccurate; actual is 24 + 5 = 29 (total correct, decomposition mislabeled — not a defect, registered for evidence-craft).
2. **Typecheck re-executed**: `tsc --noEmit` exit 0 at exact head — matches claim.
3. **ULID arithmetic adversarially proven** beyond the shipped tests: my own property test (since discarded, scratch) — 100,000-id same-millisecond burst: zero collisions AND strict monotonic ordering (the bit-increment arithmetic independently verified correct: MSB-first extraction, big-endian digit significance, last-digit-first increment); cross-ms ordering correct regardless of randomness; out-of-range time (≥2^48, negative) rejected fail-closed.
4. **Contract conformance verified by inspection**: write-once ULID keys never filename-derived (R5-3); ChecksumSHA256 header on every write plus echo-verification poison hard-error (R5-2); uncommitted writes carry no retention, commit transition attaches COMPLIANCE-mode per-object retention with retention-first ordering documented (R5-1); metadata discipline sha256+byte-length only; fail-closed config on missing bucket/region/retention-years, no silent local fallback.
5. **Port-to-SDK shape mapping verified**: PutObjectCommand/ChecksumSHA256, HeadObject ObjectLock fields, PutObjectRetentionCommand Retention{Mode,RetainUntilDate} — all correct aws-sdk v3 shapes.
6. **Key validation**: traversal rejection, strict org-scoped ULID pattern, Crockford alphabet exactly excluding I/L/O/U — verified correct against the encoding alphabet.
7. **Surface discipline byte-verified**: lib/storage.ts, lib/object-storage-s3.ts, tests, package.{json,lock} only; zero terraform/workflow/migration/financial contact; dependency pinned exact in lockfile (lockfileVersion 3 consistent).
8. **Honestly-registered incompleteness confirmed accurate**: retention-commit wiring into application commit paths is absent exactly as the report discloses (boundary item for CTO) — the dormant-but-ready seam is correctly represented, not oversold. Presigned-URL non-implementation adjudication framing is sound: server-side streaming is strictly more restrictive on key exposure.

## Minor observations (non-blocking)

- supply-chain reality: the single direct dependency carries a ~600-package transitive closure; the audit gate is the correct control for exactly this. No action beyond the repin.
- `createObjectReadStream` error propagation verified sound; passThrough destruction on upstream error correct.
- local-backend retention no-op is honestly documented in code — correct posture for a development-only backend.

## Independence statement

This review executed without reading any other lane's verdict (none existed in canon at review time). All re-execution was performed in an isolated worktree at the exact reviewed head; scratch adversarial test files were not committed anywhere. No noe-originated content exists in the reviewed branch.

— noe, Co-CTO lane
