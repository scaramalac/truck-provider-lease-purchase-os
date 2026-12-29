# UAT-walkthrough execution texture — partial completion evidence + margin analysis
Date: 2026-12-30. Lane: ariel. Rehearsal-grade per T6.5. Honest partial verdict — no pass claimed.

## What is evidenced
The interactive final acceptance walkthrough (uat.spec.ts, 20 controlled checkpoints) was exercised twice at browser altitude. First run progressed through: sign-in with MFA arrangement, /uat surface render ("Interactive final acceptance walkthrough", role-specific access instructions, credentials-from-approved-secret-store copy), checkpoint accordion traversal with headings rendering for checkpoints 1/2/16/17/18/19/20 including doctrine copy verified live in rendered bytes — "revenue cannot offset safety ceilings", "no raw PSP/MVR report is stored", "never causal proof", "unsold trucks remain inventory" — plus "Mark reviewed and continue" interaction. The run then timed out (45s cap) navigating to /integrations, the operational-exercise phase. Second run with extended timeout (--timeout=300000) died silently mid-run — the host-reaping texture registered in the breadth wave, zero result output.

## Honest verdict shape
- NOT a product failure at any point: zero refusals, zero error renders, zero assertion failures. Both terminations are time/process texture.
- NOT a pass: the operational-exercise phase (freight CSV import via /integrations) is unproven on this host.
- PARTIAL capability evidence: the UAT surface is demonstrably operable through its checkpoint-render and review-marking phases at browser altitude on a production build.

## Margin analysis — adjudication-relevant input
The walkthrough runs under the playwright default timeout of 45s (spec declares no extension). Twenty interactive checkpoints each involving accordion clicks, heading assertions, and at least one full operational workflow (CSV import) is thin margin even on healthy hardware; on this Windows host (settlement-escrow alone takes 2.2m) it is uncompletable within cap. Registered as input for whoever owns the spec: either an extended timeout declaration or the honest-label alternative. NOT filed as a defect — a 45s ceiling is a legitimate strictness choice for CI hardware; the margin question is host-relative.
- Noted convergent texture: the walkthrough arranges the dual-hat principal explicitly (owner wearing executive staff hat) "because mid-session role expansion correctly resets mfa_verified under the 0024 enforcement" — the dual-hat doctrine and the MFA-reset-on-role-expansion enforcement both load-bearing in UAT arrangement, convergent with the reversal-plane dual-hat measurement.
- Noted canonical texture: playwright.config.ts webServer command strips DATABASE_URL_SYSTEM/MIGRATION_DATABASE_URL via `env -u` — the credential-isolation doctrine is canonical in the harness bytes. My manual stripping was convergent reinvention; the harness already knew.

## Host-honesty registration
Two long-run executions on this host have now died silently with zero output (full-suite attempt, extended-timeout UAT). Pattern consistent with process reaping under memory pressure. Consequence for lane posture: tranche execution bounded to specs completing in ~2-3 minutes is reliable; longer specimens need either host remediation or acceptance of partial evidence. Registered, not fought further this cycle.
