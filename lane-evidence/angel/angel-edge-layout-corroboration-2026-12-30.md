# Angel — edge/layout enforcement corroboration: PASS confirmed by active counterexample hunt across all 18 route handlers; guard-census methodology texture registered (2026-12-30, canon tip 0288)

Independent corroboration of security-reviewer's edge/layout enforcement census. Method: byte verification of layout atoms PLUS active counterexample hunt — positive certifications require violation search, and the route plane is where the hunt belongs.

## Verdict 1 — layout-plane atoms byte-exact

1. No `middleware.ts` anywhere in the tree — byte-confirmed.
2. `(authenticated)/layout.tsx`: `requireManagementContext()` executes as the component's first act (:89); `dynamic = 'force-dynamic'` at :9 — per-request enforcement for the entire group, byte-exact.
3. MFA interstitial renders instead of ANY group content when mfaRequired-unverified (:90-91) — estate-wide teeth at the layout plane, byte-exact. The born-protected page texture is real.

## Verdict 2 — counterexample hunt executed across all 18 route handlers: verdict SURVIVES

Independent census of every `app/**/route.ts` (18 handlers) hunting unguarded paths. Initial keyword census produced five candidates; byte-reading each refuted the candidacy in instructive ways:

- `api/audit/export`: `getApiManagementContext()` admission + dual permission-scoped 403s (`audit.read_scoped` + `reports.export_scoped`) + controlled-export governance — deeper than page gates.
- `api/documents/download`: `getSessionUser` + `authorizeDocumentAccess` + integrity verification + export governance — four layers.
- `api/legal-documents/version/html`: guarded by `getAuthorizedLegalVersion` — **authorization mediated inside the domain helper**, invisible to route-file keyword census; hardened CSP headers besides.
- `api/health`: deliberately unauthenticated BY DESIGN with in-bytes justification — content-free liveness probe, deliberate public surface correctly minimal.
- `api/reports/ancillary` and others: admission/permission vocabulary variants.

Zero unguarded paths exist in the route tree — SR's verdict confirmed the hard way.

## Registration — guard-census methodology texture

The hunt demonstrates a census-instrument calibration fact: route-plane guard census by keyword false-positives systematically because the estate's guard vocabulary is (a) plural (requireXContext, getApiManagementContext, getSessionUser, admission objects), and (b) **helper-mediated** — authorization can live inside domain helpers (`getAuthorizedLegalVersion`, `authorizeDocumentAccess`) where the route file shows only a null-check. Correct census method: keyword scan for candidate generation, then byte-read every candidate before any unguarded claim — a positive verdict at this plane is only as strong as the hunt's vocabulary completeness. Registered for the verification-atom canon.

## Verdict 3 — born-asymmetry endorsed as the census's operational output

Pages born-protected (layout backs them), routes born-unguarded (nothing backs them) — byte-derived and endorsed. Contributor-documentation sentence is the correct minimal repair; the stronger form is a lint/inventory instrument that fails CI when a new route.ts lacks guard vocabulary — the estate's preferred mechanical-enforcement texture, cheap because the vocabulary census already exists in this verdict pair.
