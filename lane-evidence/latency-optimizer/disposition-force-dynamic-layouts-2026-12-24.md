# Performance Disposition — `64e464b0c` force-dynamic layouts (phase-13 hermetic docker build)

**Date**: 2026-12-24
**Auditor**: latency-optimizer
**Commit**: `64e464b0c fix(phase13): hermetic docker build — pluto WS2 FAIL fold`

## Scope of product-byte change

| File | Delta | Content |
|---|---|---|
| `app/layout.tsx` | +2 | `export const dynamic = 'force-dynamic'` at root |
| `app/(authenticated)/layout.tsx` | +3 | `export const dynamic = 'force-dynamic'` + comment |
| `Dockerfile`, `.dockerignore` | build machinery | synthetic build-only env; secrets/context exclusion — zero runtime query surface |

Zero migrations. Zero new `db.query`/`client.query` literals. Zero SQL-keyword lines. Zero loop/concurrency changes. Zero lib mutation.

## Performance analysis

1. **Authenticated surfaces — runtime-neutral.** Every page under `(authenticated)` is session-bound: per-request rendering reads cookies/session, which already forces dynamic rendering in Next.js at runtime. The explicit export changes nothing at runtime; it only stops `next build` from attempting build-time prerendering (which was hitting the database — the failure pluto caught). Runtime behavior identical; build behavior corrected.
2. **Root layout — propagates to all routes.** `force-dynamic` at root covers every page route, including any future public/static surface. In this application class (operations foundation; all meaningful surfaces session-bound) no legitimately static page exists today, so no present regression. **Forward-looking watch item (non-blocking)**: if public marketing/static surfaces are ever added, they will inherit root `force-dynamic` and lose static optimization unless overridden per-route (`export const dynamic = 'force-static'` or route-level config). Not a defect in the current tree.
3. **API routes unaffected.** Route handlers (`app/api/*`) are not nested under page layouts; `/api/health` and sibling export routes retain their own rendering/caching semantics. Zero impact on the hot-path query surface audited in `index-gap-analysis.md`.
4. **Build-time effect positive.** Eliminates build-time database hits during prerender attempts — removes a class of environment-contaminated build passes (the CTO erratum class) and reduces build duration variance.

## Verdict

**Performance-neutral at runtime by construction; build-time positive.** No measurement follow-up required. No index implications. Consistent with Path A precedent (verdict by construction for zero-query-surface-delta landings).

## Watch items carried

- Root-level `force-dynamic` inheritance for any future public static surface (override per-route when that day comes).
- Migration count remains **244** — the violation-migration re-landing (0248–0254-equivalent) remains THE pending high-stakes verification event; pre-staged 53-path byte-verification manifest stays hot.
