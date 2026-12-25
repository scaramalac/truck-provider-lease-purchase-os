# Portal regression discharge — PR160/161 staging access control + defect-transit repairs (2026-12-25)
## Verdict: NO PORTAL REGRESSION in production/preview configurations — with one mission-load-bearing texture.

### Byte-level findings (proxy.ts + lib/staging-access.ts)
1. **Non-staging environments byte-neutral**: `evaluateStagingAccess` returns allow immediately when `APP_ENV !== 'staging'` — production, test, and dev request paths are behaviorally identical to pre-merge apart from one synchronous function call. Security-header block unchanged byte-for-byte.
2. **Staging is fail-closed by construction**: gate bound to environment identity itself (no opt-out flag — exactly the anti-accidental-open doctrine); empty allowlist denies everything except the content-free `/api/health` probe; unattributable client IP denies. Wildcard `0.0.0.0/0` must be an overt greppable operator decision.
3. **Trailing-slash footgun closed**: malformed CIDR entries fail closed rather than silently parsing as /0 wildcard (verified against release-tester's adversarial matrix).
4. **Noindex environment-bound**: exactly staging emits noindex headers; production can never carry them regardless of operator configuration. SEO-poisoning class closed structurally.
5. Defect-transit repairs (ariel F1/F2/F3 backup-custody) are terraform-plane, zero application contact.

### Mission-load-bearing texture registered (preview planning)
**If the synthetic preview environment ever runs with `APP_ENV=staging`, every portal journey hard-fails 403 unless the harness injects a valid `STAGING_ACCESS_ALLOWLIST` entry matching the client IP.** Convergent with the PR155 identity texture: preview environment configuration surface keeps growing (backend storage variable, APP_ENV identity, now staging allowlist). Recommendation for UAT binder: previews should run `APP_ENV=test` (not staging) — the staging gate is then inert, and production build identity is still honestly witnessed. If preview must run APP_ENV=staging to exercise the staging configuration itself, the allowlist must include the test-client egress IP or `0.0.0.0/0` (overt wildcard acceptable in a synthetic environment).

### Conclusion
NO PORTAL REGRESSION. Security-positive: staging-no-longer-world-readable class closed; production byte-neutral.
