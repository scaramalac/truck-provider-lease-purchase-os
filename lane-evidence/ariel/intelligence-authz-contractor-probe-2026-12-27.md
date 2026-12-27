# ARIEL behavioral verification — contractor-session probe against /intelligence surfaces

Verdict: **PASS — fail-closed at every surface, zero content leak**
Date: 2026-12-27 — closes the missing cell registered in lane-evidence/ariel/intelligence-authz-behavioral-gap-2026-12-27.md
Canon tip at probe time: 6a457a94b (product bytes for /intelligence unchanged since round-10 merges)

## Method (honest altitude declaration)

Isolated measurement environment, no other lane's fixtures touched:
- Fresh scratch database `lease_purchase_os_ariel_authz2` created (zero destruction — no existing database modified; the overlap-error state in stale ariel_verify was left untouched)
- Canon-tip migrations + seed executed with controlled seed passwords
- Dev server (Next.js 16.5.1 turbopack) on port 3100, canon-tip product bytes
- **Real authentication path**: contractor session minted by POSTing the actual login server action (`synthetic.contractor1@example.invalid`, progressive-enhancement multipart form). No hand-inserted session rows, no authentication bypass — the session is exactly what the login ceremony produces. 303 → /portal with HttpOnly cookie
- Dev-mode caveat registered: dev server payloads include module-path strings that production builds may not; the content-leak analysis below discriminates actual read-model content from module references, so the caveat does not weaken the verdict on content. Probe measures authorization behavior, not production rendering fidelity

## Results

**Positive control (decisive discrimination)**: GET /portal → 200, contractor content rendered ("Agreements", "Performance"). The session is valid and contractor-class — any refusal on management surfaces is authorization, not authentication failure.

**Probe matrix — all eight intelligence routes, contractor session:**

| Route | Result | Redirect |
|---|---|---|
| /intelligence | 307 | /portal |
| /intelligence/safety | 307 | /portal |
| /intelligence/profitability | 307 | /portal |
| /intelligence/maintenance | 307 | /portal |
| /intelligence/reconciliation | 307 | /portal |
| /intelligence/fuel | 307 | /portal |
| /intelligence/dispatch | 307 | /portal |
| /intelligence/compliance | 307 | /portal |

**Content-leak analysis** (the decisive half of the probe — a redirect with leaked body content would be a defect):
- Response bodies (~18.5KB) contain only the authenticated-shell loading boundary, generic metadata present on every page, and RSC chunk references
- Domain-content needles — deadhead, utilization, out-of-service, CSA, HOS, fuel efficiency, maintenance cost, reconciliation variance, profitability figures, dollar amounts: **zero matches**
- The `$L69` lazy chunk reference for the page component appears only as an unresolved reference; the page render never executed (server-side redirect thrown before render)
- Comparative baseline: unauthenticated body 18.9KB redirecting to /login — same shell-only shape. Contractor and unauthenticated bodies structurally identical in content terms; only the redirect target differs (contractor → own surface /portal, anonymous → /login). Correct discrimination-shape: authenticated users are routed to their home surface, not accused

**Adjacent surfaces:**
- /api/finance/profitability-pdf → 405 (no GET handler at all; zero bytes)
- /dashboard → 307 → /portal (management surface equally refuse-closed)

## Convergence

Completes the coverage matrix cell: security-reviewer's static byte-census (routes gated by requireManagementContext) + release-tester's unauthenticated probe (anonymous → login) + this probe (authenticated wrong-privilege-class → refuse, no leak). Three lanes, three independent instruments, convergent verdict. The authorization boundary at the intelligence plane is behavioral, not merely documented.

## Instrument notes

- The app's own boot-time credential isolation enforced itself during setup: dev server refuses to start with DATABASE_URL_SYSTEM/MIGRATION_DATABASE_URL present in the request-process env (lib/request-server-environment.ts fail-closed). Observed live — production-isolation doctrine is executable, not prose
- Seed fixture note: the probe contractor is one of 30+ seeded synthetic contractors; probes were pure GETs, no state mutation beyond the legitimate login-created session row
- Scratch server on 3100 shut down post-probe; database retained as audit fixture
