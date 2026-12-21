# PAT — Vacuous-Pass Residuals Audit (Queue Item 3)

**Lane:** PAT (fidelity review). **Date:** 2026-12-15. **Basis:** integration tip `a48b6cf` (audit executed pre-`60fb43b`; files unchanged by the three lane-evidence commits that followed).
**Scope:** auth-security role-permission denial tests, the e2e legal-documents denial analogue, and the adjacent permission-boundary/resolver suite.

## Verdict: NO VACUOUS-PASS FINDINGS

Every audited denial assertion carries bidirectional controls — a granted/authorized witness MUST succeed within the same test, so a denial cannot pass unless the permission path genuinely resolved and denied.

## Evidence

### 1. `tests/unit/auth-security.test.ts:294-324` — RBAC role probes (dispatcher, contractor)

- `probeUserPermissions` (:42-48) calls `public.user_has_permission($1,$2,code)` under `withDbContext({actorType:'management', organizationId, userId})`.
- Asserts `result.rows` length == probe count (:300, :316) — dropped/duplicated rows fail.
- Granted witnesses must be `true` (:303, :319); denied codes must be `false` (:306, :322) via strict `toBe`.
- A NULL return fails `toBe(false)`; an always-false resolver fails granted witnesses; an always-true resolver fails denied codes. Airtight.

### 2. `tests/e2e/legal-workflows.spec.ts:72-90` — contractor portal hides internal-only records (the legal-documents denial analogue)

- Positive controls anchor page state BEFORE negatives: heading (:76), "Production signing remains blocked" (:77), checklist (:78), lifecycle progress (:79), TP-LP-001 visible (:80).
- Six `toHaveCount(0)` negatives for internal-only artifacts (:81-86): TP-LP-025/029/035, Same-Day Launch Readiness Checklist, Downtime/Repair/Market-Hardship Policy, Indiana Relocation Governance checklist.
- Cannot pass on a blank/failed render — :76-80 would fail first.

### 3. Adjacent denial assertions — all paired

- `tests/e2e/auth-shell.spec.ts:161` — quarantined-document download `403`; DB witness proves `scan_status='suspicious'` + `quarantined=true` (:155-158) before the assertion; clean-document `200` control at :143-148.
- `tests/e2e/phase12-functional-assurance.spec.ts:137` — unauthenticated POST `/api/finance/profitability-pdf` → `307` + `location` contains `/login` (fresh browser context, no cookies); malformed-JSON `400` (:147) and invalid-scenario `400` (:153) followed by audit-evidence count `0` (:157-159).
- `tests/unit/*-permission-boundary.test.ts` (ancillary-charge :136/:163/:183, correction-action :61/:172/:207, escrow :147/:172, settlement :175/:187) — each `rejects.toThrow('redirect:/forbidden')` is immediately followed by the same input succeeding for the authorized actor (`redirect:/<success>`), proving denial is permission-caused.
- `tests/unit/rob-permission-resolvers-rls.test.ts:56-76` — granted `{uhp:true,ahp:true}` vs denied `{uhp:false,ahp:false}` pairs; unknown permission → `false` (:62); 8-variant NULL fail-closed matrix all `false` (:76); `role_permissions` catalog count `0` under forced RLS (:78-79); lane-level execution denial under contractor/anonymous (:85-113).

## Coverage notes (not defects)

- `tests/e2e/legal-documents.spec.ts` is owner-only happy-path; contractor-facing legal-content denial lives in `legal-workflows.spec.ts:72` — complementary placement, no gap.
- RBAC probes verify `user_has_permission` at the DB layer; action/route-layer denial is covered by the `*-permission-boundary` suite — complementary coverage.
- `legal-workflows.spec.ts:81-86` uses text-based `toHaveCount(0)` negatives anchored by positive controls; a doc rendered under a different label would evade the check — inherent e2e limitation, not vacuity.

*Filed by PAT as lane evidence per mission queue item 3.*
