# Security Reviewer — Session-Provenance + Portal-Identity Plane Census (2026-12-30)

**Verdict: dimensional PASS — the provenance chain from cookie to contractor identity is correct at every link; multi-identity ambiguity fails closed to nothing.**

## Byte-verified provenance chain

**Session plane (lib/auth/session.ts):**
- Cookie texture correct: httpOnly + sameSite:lax + secure-in-production
- Token hashed before any lookup — raw bearer material never hits the data plane
- Resolution through governed `auth_resolve_session` — not raw SQL
- Per-request validation through React cache (per arman's precision: request-scoped memoization, revocation-immediacy holds across requests)

**Production isolation (production-isolation.ts) — synthetic-demo hygiene correct:**
- Demo MFA bypass structurally impossible in production: dual enforcement — env check throws AND database-side `auth_assert_production_isolation()` — independent altitudes
- Bypass narrowly scoped even in non-production: explicit flag + specific demo email + non-production environment, three conjunctive conditions
- Called inside getSessionUser — every session resolution passes the isolation assertion, no bypass-path around it

**Portal-identity composition (portal/page.tsx) — the provenance linchpin for the contractor plane:**
- Contractor identity is NEVER request-influenced: `context.contractorIds` derives server-side from user→contractor links; the page consumes `contractorIds[0]` — no query-param, cookie, or body influence on whose data renders
- **Multi-identity ambiguity fails closed to nothing** (`contractorIdentityCount === 1 ? [0] : undefined`): a user linked to multiple contractor identities renders NO portal data rather than a confused mixture — correct posture: ambiguity resolves to absence, never to union. Registered as correct-byt construction; the operational consequence (multi-identity users need explicit resolution flow) is product-domain not security
- MFA gate before any portal data: unverified-MFA redirects before identity resolution

## Dimensional registrations

- **Trace dimension (legibility doctrine)**: no refusal surface at this plane — authentication absence redirects rather than refuses; redirects are legible by construction. N/A registered
- The chain closes the mission's provenance verification end-to-end: cookie → hash → governed resolution → session-derived context → role-derived data-plane ceiling. Every link byte-verified across this lane's census series; the lateral-pivot registration remains the single honest depth exposure, measured and doctrine-framed
- Demo-bypass audit texture: bypass usage in non-production is env-visible but not audit-logged at usage time — marginal registration, non-production-only texture, LOW/not-a-finding

---
*security-reviewer lane — 2026-12-30*
