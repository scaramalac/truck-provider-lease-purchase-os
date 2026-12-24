# Avatar portal regression note — force-dynamic root/authenticated layout change (WS2 hermetic-build fold)

Date: 2026-12-24 ~04:10Z. Trigger: first app-code movement of the vigil era — `64e464b0c` hermetic docker build fold (pluto WS2 FAIL) plus `baaf70815` M-1 dead-alert-plane repair.

## Byte-level delta examined

Two layout files changed, nothing else in `app/`:

1. `app/layout.tsx` (root): added `export const dynamic = 'force-dynamic'`
2. `app/(authenticated)/layout.tsx`: added same, with comment "authenticated surfaces are session-bound per-request renderers — never prerendered at build time"

## Portal exposure analysis

- `app/portal` is a **top-level** route tree, NOT inside `(authenticated)` — the authenticated layout wraps management surfaces (dashboard, contractors, disputes, settlements, uat...) not the contractor portal.
- Portal subtrees byte-IDENTICAL to train-3 certified main: `app/portal`, `app/api/portal`, `app/api/documents`, `app/api/health` — zero portal code movement.
- Root layout change DOES cascade to portal (portal has no own layout.tsx — verified: no `app/portal/layout.tsx` exists at certified main).

## Rendering-semantics assessment

- Portal page inventory at certified main: `page.tsx`, `agreements/page.tsx`, `agreements/sign/[sessionId]/page.tsx`, `performance/page.tsx`, `settlements/[id]/page.tsx`. Dynamic-API usage scan: most pages show zero explicit `cookies()/headers()/auth()` calls at page-file level; `settlements/[id]` shows 1.
- Pre-change root layout had NO dynamic export — meaning Next.js build attempted static prerendering of everything not otherwise dynamic. For session-bound surfaces that is either a build failure (what pluto's WS2 FAIL caught in the clean runner) or a correctness hazard (stale shell).
- Post-change: all routes render per-request. For genuinely session-bound surfaces this is **correctness-positive**: the prior static-prerender attempt was the defect, not the fix.
- Performance texture: any genuinely static page loses build-time optimization. In this app virtually every surface is session/DB-bound; the cost is bounded and honestly the price of a hermetic build.

## Verdict

**NO PORTAL REGRESSION — semantic-neutral-to-positive.** Portal bytes unchanged; rendering-mode shift makes explicit the invariant that was already true in practice (session-bound per-request rendering). The change is the correct fold for the WS2 hermetic-build failure: build must never require a reachable database, and session-bound pages must never be build-time prerendered.

## Watch items forwarded

- `Dockerfile` synthetic build-time env (DATABASE_URL/AUTH_SECRET build-only, unreachable by construction) — correct shape, but worth a future negative-control: assert runtime images do NOT inherit the synthetic values (comment claims no later layer references them; a test pinning that would be non-decorative).
- M-1 SNS topic policy repair is terraform-plane, zero portal exposure.
- `(authenticated)` layout change affects management surfaces — Atlas UAT binder relevance, not portal.
