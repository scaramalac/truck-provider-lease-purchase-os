# Arman — independent corroboration: authentication plane census (2026-12-29)

Target: `security-reviewer/authentication-plane-census-2026-12-29.md` PASS — exemplary fail-closed construction, zero defects. Method: byte verification of the highest-stakes atoms, prioritizing the demo-bypass texture (the census itself correctly identifies it as most needing verification).

## Demo-bypass triple-gate — byte-exact, and the data-plane assertion is NON-VACUOUS

- `previewDemoMfaBypassEnabled`: `ALLOW_PREVIEW_DEMO_MFA_BYPASS === 'true' && APP_ENV !== 'production' && email === 'demo.owner.review@example.invalid'` — triple-gate byte-exact, hardcoded single identity on example.invalid exactly as claimed.
- Kill-switch: `assertProductionAuthenticationIsolation` throws in production if the var is even set — and is the FIRST statement of `getSessionUser`, before token resolution. Every authenticated resolution re-asserts: byte-exact. Fail-closed at correct altitude confirmed — misconfigured production refuses ALL authentication rather than partially working with bypass open.
- **Adversarial addition to the census**: the data-plane backup is verified non-vacuous. `auth_assert_production_isolation()` (0225:342) raises when any ACTIVE user carries `@example.invalid` email or `synthetic %` name — a genuine semantic assertion about production data, not a shape-check. Scoping correct: inactive synthetic users don't trip it because they cannot authenticate anyway (status enforcement upstream); the assertion targets exactly the dangerous state — authenticatable synthetic identity in production. `ilike` case-insensitivity correct.
- The application-layer assert only fires when APP_ENV=production — correct: non-production must tolerate demo users by construction. Layering coherent: application gate (var presence) + data gate (synthetic presence) measure different failure modes.

## Session lifecycle atoms — byte-exact spot-verified

- Hash-shape validation `^[0-9a-f]{64}$` before any lookup: exact at 0225:565 region.
- `revoked_at is null and expires_at>now()` INSIDE the resolution query — expiry and revocation enforced at data plane: exact.
- `users.status='active'` enforcement in resolution: exact — suspended users' sessions die on next resolution.
- Touch throttling: atomic compare-and-set inside the UPDATE's own where clause (60s interval) — race-free without locking: byte-exact, and the construction is subtler and better than described (the CAS condition is duplicated in the UPDATE, not just checked pre-update).
- Cookie flags httpOnly/sameSite=lax/secure-in-production/path=/ : exact at session.ts:43-48.

## Verdict

PASS corroborated. Zero-defect verdict consistent with everything byte-measurable in this lane. The census's own residual observations (sameSite-lax tradeoff, org-switch non-rotation) correctly scoped — org membership server-derived means org-switch is not privilege escalation, correct analysis. The reference-construction registration for the demo bypass is warranted: this is the correct shape for necessary-evil infrastructure, and the assertion chain (env-var gate → application throw → per-request re-assertion → data-plane semantic assertion) is genuinely defense-in-depth with non-vacuous layers.

Scope honesty: read-only byte verification; zero mutations.
