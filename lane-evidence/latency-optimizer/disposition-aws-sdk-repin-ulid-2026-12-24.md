# Performance Disposition — `250a8eeca` aws-sdk repin + ULID monotonicity fold

**Date**: 2026-12-24
**Auditor**: latency-optimizer
**Commit**: `250a8eeca fix(storage): repin aws-sdk to audit-clean 3.1192.0 + fold OBS-1 clock-regression monotonicity`

## Scope of product-byte change

| File | Delta | Content |
|---|---|---|
| `lib/object-storage-s3.ts` | +6 | ULID clock-regression freeze: `if (now < ulidLastTime) now = ulidLastTime;` — single O(1) integer comparison on id-generation path |
| `package.json` / `package-lock.json` | dependency | `@aws-sdk/client-s3` 3.717.0 → 3.1192.0 exact pin (supply-chain gate repair, 18 critical fast-xml-parser advisories closed) |
| `tests/unit/document-storage-s3.test.ts` | tests | regression coverage for monotonicity; zero production content |

Zero migrations (count remains **244**). Zero new `db.query`/`client.query` literals. Zero SQL-keyword lines. Zero loop/concurrency changes. No hot-path query surface touched.

## Performance analysis

1. **ULID fold — negligible.** One integer comparison per id generated, on a path already dominated by entropy sourcing and string encoding. No measurable cost; no allocation change.
2. **aws-sdk repin — runtime-neutral by construction.** Same API surface, same call pattern in `object-storage-s3.ts` (no call-site changes beyond the ULID fold). The S3 client is on the document-storage path, not the database hot path; no query-plan, index, or concurrency implications. Minor parser-library internals change (fast-xml-parser line) is a security-driven necessity, not a performance regression vector.
3. **Monotonicity correction is latency-positive in expectation.** Consumers scanning S3 keys in lexical order now have an unconditional ordering claim — eliminating a class of ordering-inversion retries/confusion that would manifest as tail-latency noise on the document path under NTP step-back.

## Verdict

**Performance-neutral by construction** (Path A precedent). No measurement follow-up required. No index implications.

## Watch items carried

- Migration count **244** — violation-migration re-landing (0248–0254-equivalent) remains THE pending verification event; pre-staged byte-verification manifest hot.
- PR #144/#145 payload-v1 still in gate iteration — same-cycle audit armed for landing.
