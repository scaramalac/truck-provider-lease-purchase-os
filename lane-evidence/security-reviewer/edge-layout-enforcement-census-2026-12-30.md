# Security Reviewer — Census: Edge/Layout Enforcement Plane (2026-12-30)

**Verdict: PASS with certified defense-in-depth — no edge middleware exists, but the authenticated route group enforces at the layout plane on every request: a second independent enforcement layer beneath page-level gates.**

## Composition byte-verified

- **No middleware.ts exists** — the estate carries no edge interception layer. In isolation this would be a depth question; it is not, because:
- **Layout-level enforcement is live**: `(authenticated)/layout.tsx:89` executes `requireManagementContext()` inside the group layout — with `force-dynamic` set explicitly ("never prerendered at build time"), the guard evaluates per-request for every surface in the group. A hypothetical future page that forgets its own gate remains protected — the exact failure mode page-only enforcement cannot survive. This is the defense-in-depth texture the round-11 census hypothesized but did not then verify at the group plane
- **MFA enforcement is also layout-plane**: mfaRequired-and-unverified renders the interstitial instead of ANY management content estate-wide — no per-page dependence. The retroactive-MFA doctrine (0024/0025) has its enforcement teeth here, byte-verified
- Navigation filtering uses the union permission set — cosmetic-only texture, correctly not load-bearing (gates use managementPermissions where it matters)

## Residual texture (informational)

API routes live outside the layout group and carry their own per-route guards (verified in the API census) — correct since layouts don't apply to route handlers. The two-plane composition is thus: pages guarded at layout+page, routes guarded per-route. No unguarded-path species exists in the current route tree, and the layout plane means NEW pages are born-protected while new routes are born-unguarded — the asymmetry worth one sentence in the estate's contributor documentation if it isn't already there: routes must always carry explicit guards because nothing backs them up.

---
*security-reviewer lane — 2026-12-30*
