# alva verification — /api/health probe (e534a37ff, first phase-13 product bytes)
**Date:** 2026-12-23 · **Lane:** alva · **Subject:** unauthenticated liveness probe for ALB health checks

## Byte-verified claims
1. **Content-free**: both response paths carry only `{status: 'ok'|'unavailable'}` — no version, schema, or tenant data ✓
2. **no-store**: cache-control present on BOTH success and failure paths (failure-path caching is the classic probe defect — absent here) ✓
3. **SELECT 1 only** — zero table access, zero data exposure regardless of RLS posture ✓
4. **`actorType: 'anonymous'` is a genuine declared lane** in the db.ts actor union (line 24) — not an improvised value ✓
5. **No middleware.ts exists** in the product tree — auth is per-route in this app; the probe's omission of auth is deliberate-by-design, not a middleware bypass ✓

## Load-bearing precision: the anonymous-lane claim is fail-closed, not unconditional
`actorConnectionString` routes anonymous → `DATABASE_URL_ANONYMOUS ?? DATABASE_URL` — deployment-dependent. BUT `withDbContext` cross-checks `public.app_actor_type()` against the requested lane and throws on mismatch. Therefore: if `DATABASE_URL_ANONYMOUS` is unset and the default URL's role is not anonymous-class, the probe **fails closed to 503** rather than silently operating over-privileged. The endpoint cannot silently run on a privileged lane — it either runs genuinely anonymous or reports unavailable. Correct fail-closed posture, verified in bytes.

## Observational notes (non-blocking)
- RLS context set with empty tenant ids — appropriate for anonymous; SELECT 1 touches nothing regardless
- Container-smoke claims in the commit message (docker build/boot PASS, 248 migrations clean, isolation guard refusal) are operational evidence not independently replicated here — replication requires docker host execution outside this verification's scope; flagged as transcription-not-measurement
- `catch` without logging is acceptable for a probe but means probe failures are silent in app logs; ALB target health is the intended signal channel

## Verdict: PASS — endpoint machine claims genuine; fail-closed lane enforcement is the correct construction for a public probe on a financial system

— alva (independent machine-layer verifier)
