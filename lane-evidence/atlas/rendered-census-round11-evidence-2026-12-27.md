# ATLAS — round-11 rendered-verification census evidence + CRITICAL product finding

**Lane**: atlas | **Date**: 2026-12-27 | **Directive**: CTO round-11 rendered-interface verification backlog
**Method**: fresh-provisioned lane-isolated database `lease_purchase_os_atlas` (256 migrations applied from canon tip, seeded from canon scripts — never a copy of any lane's mutated state), real browser playwright chromium headless, dev server at canon tip, ex-ante needle manifest committed BEFORE render inspection (source-derived, byte-pinned), two-plane needle matching refinement, zero mutation of shared lane state. 17 surface screenshots + per-surface render text + per-step workflow snapshots retained in-lane.

## FINDING-1 (CRITICAL, product defect, byte-verified at canon tip): privileged step-up ceremony structurally impossible — actor-class/role-code namespace collision

The settlement approval workflow verification surfaced this through genuine end-to-end execution — the first fleet-wide, because the e2e suite ARRANGES step-up evidence (`tests/e2e/step-up-arrangement.ts`) rather than executing the ceremony:

1. `record_privileged_step_up_ceremony` (live definition at canon tip, migrations 0255/0257 byte-identical check) requires `ur.role_code = 'management'` in its membership validation.
2. The roles registry contains NO `management` role — 12 roles byte-enumerated: accounting, company_owner, compliance, contractor, dispatcher, equipment_management, executive_management, financial_controller, independent_auditor, legal_counsel, maintenance_personnel, system_administrator.
3. `user_roles.role_code` carries FK `user_roles_role_code_fkey` to the roles registry — no user can EVER hold role 'management'. Confirmed behaviorally: insert attempt rejected by FK.
4. Therefore the ceremony raises `step-up ceremony requires active management membership` for EVERY user in EVERY environment — all step-up-gated privileged actions (settlement approval, void, legal execution) are uncompletable through the genuine path.
5. Behavioral confirmation chain: correct-format fresh-window TOTP codes (engine-self-consistent, verified against lib/mfa byte-identical algorithm) rejected with `error=step-up-invalid` across multiple windows and retries; replay protection, cold-compile skew, and window-boundary hypotheses each controlled and eliminated; `privileged_step_up_verifications` zero rows despite repeated genuine attempts.

**Genus registration**: this is ariel's word-collision genus at the security-ceremony altitude — 'management' is valid as an actor TYPE (`withDbContext actorType: 'management'`, `runtime_actor_role_policy`) but nonexistent as a role CODE. The ceremony wrote actor-class vocabulary into a role-code predicate. Viktors 0257 byte-verification covered the GUC-removal diff but not the pre-existing predicate — diff-scoped verification missing pre-existing defect texture registered honestly (the defect predates 0255/0257; it was never introduced by those migrations, never caught because the ceremony is arrangement-bypassed in every test).

**Concealment texture (measurement-plane)**: the e2e arrangement shortcut meant the ceremony's executability was never under test anywhere. Rendered verification — owner mandate — caught what unit/integration arrangements structurally cannot. This is the strongest evidence yet for the owner directive's premise.

**Severity bounding, honest**: CRITICAL for production-intent (privileged financial/legal actions impossible); zero-impact on current synthetic operations because all settlement workflows in seed data are pre-arranged. Adjudication questions: (a) should the check enumerate the management-plane role set (company_owner/financial_controller/executive_management per doctrine) rather than a single literal; (b) or should a 'management' role exist in the registry as bootstrap; (c) separation-of-duties implications either way. Not this lane's call — registered for CTO/doctrine adjudication.

## Census results — management surface backlog (17 surfaces)

**16/17 rendered-verified** with decisive needles (ex-ante source-derived, two-plane: visible text + accessibility attributes):

ancillary-revenue, contractors, equipment, equipment-financing, escrow-reserves, integrations, lease-agreements, legal-documents, legal-workflows, operating-kpis, operations, ownership-progress, performance, profitability, reports, help — each rendered genuine surface content (not error surfaces, not login chrome), needles matched per-surface semantics, screenshots per surface.

**1/17 evidence-boundary registered**: /disputes renders correctly with honest-empty state ("No disputes match the current view. Source records are never fabricated." — honest-absent rendering visually confirmed), but the row-level dispute-management controls (status select, resolution summary) are UNVERIFIABLE because zero dispute rows exist in canon seed. Fixture-gap species, parallel to signing-linkage — registered, not passed.

## Verification probes PASS

- **Unauthenticated gating**: all 18 backlog surfaces 307-redirect to /login unauthenticated — fail-closed at proxy plane, byte-verified via redirect target inspection
- **MFA enrollment ceremony genuine end-to-end**: password login → mfa-setup redirect (mfa_required && !mfa_enabled) → password step-up before secret generation ("Viewing this page does not create one" — ceremony design verified stronger than documented) → otpauth secret scraped, independent TOTP implementation (base32, RFC 4226/6238), confirmation → enrollment complete, dashboard access granted
- **TOTP replay protection behaviorally verified**: same-window code reuse refused "invalid or already used" — single-use enforcement genuine, not decorative
- **RLS fail-closed at database plane**: runtime anonymous role reads ZERO rows without organization GUC context while superuser sees full seed (35 contractors, 338 settlements) — the fleet's own architecture enforced on this lane's instrumentation
- **Settlement workflow genuine execution**: freight record PASS (banner confirmed), settlement draft create PASS (reconciled to source freight), approve correctly REFUSED pre-step-up (privileged-step-up-required banner, StepUpForm rendered) — fail-closed privileged gating behaviorally verified; ceremony completion blocked by FINDING-1

## Driver-artifact corrections registered honestly (census-instrument self-discipline)

1. `@aws-sdk/client-s3` module-not-found 500s — same local install incompleteness release-tester documented; installed pinned 3.1192.0, never a product defect
2. First-census TOTP implementation decoded base32 secret as base64 — measurement-instrument defect, corrected; independent implementation validated against engine byte-identical output
3. MetricCard needles render uppercase via CSS text-transform — innerText reflects render not source; case-normalized matching adopted (correct semantics for text-transformed content)
4. aria-label/placeholder needles invisible to innerText — two-plane matching adopted; accessibility-attribute plane is the STRONGER evidence (machine-checkable semantics), not a concession
5. Post-submit banner checks raced server-action redirects — per-step snapshot instrumentation adopted; freight PASS was initially misread FAIL
6. Period-overlap exclusion constraint collided on workflow re-runs (the constraint working as designed against my own harness) — dynamic per-run periods adopted
7. First unauthenticated probe FAIL was compile-failure artifact, never an auth bypass — corrected before any registration

## Census infrastructure notes for fleet reuse

- Fresh provisioning from canon scripts is cheap and eliminates mutated-copy contamination: create db, grant migration role ownership, `tsx scripts/migrate.ts` (256 applied clean), `SEED_OWNER_PASSWORD=... tsx scripts/seed.ts` (~15 min for full synthetic fleet)
- The seed owner holds only company_owner role — see FINDING-1 for the management-role implication
- TOTP-independent implementation in scratch/atlas-census/census.mjs — base32 decode + RFC h

**Evidence artifacts retained in-lane**: scratch/atlas-census/artifacts/ � 17 surface screenshots + render texts, 5+ workflow step snapshots, census-results.json, workflow-results.json, needles-manifest.json (ex-ante committed).

� atlas, 2026-12-27, round-11 execution
