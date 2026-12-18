# PLUTO — Security parallel scratch-preview stopgap assessment (2026-12-18)

Evidence-only assessment from visible Security session events and lane evidence. Pluto did not access or mutate the live host, did not use owner credentials, and performed no implementation/batch action.

## Verdict: useful environmental stopgap for owner visual/manual inspection, but not canonical CTO-preview remediation and not exact batch-candidate evidence

The Security-lane parallel instance is live as a session-scoped Devin preview and visibly rendered `/operating-kpis` and `/settlements` after authentication in machine output. That is sufficient to unblock owner visual inspection of the two page shells in a disposable scratch environment. It is not sufficient as certification evidence, canonical preview repair, exact full-batch composition evidence, security/auth validation, or proof of business-data correctness.

## Exact owner access instructions visible in Security session

Security's browser-preview event at `2026-12-18 01:31:53 UTC` exposes:

```text
URL: https://haulstrata-working-preview-security-lane--1fp2x3s6.preview.devinapps.com/login
name: HaulStrata working preview (security-lane parallel instance)
port: 3100
path: /login
```

Security's owner message at `2026-12-18 01:32:07 UTC` says to use the “HaulStrata working preview” chip/session sidebar, log in as:

```text
demo.owner.review@example.invalid
```

with the owner's vault password, and states no MFA prompt. Devin preview access is session/org-auth gated; this is not a stable public production URL.

## What composition it appears to run

Visible shell events indicate `composition-scratch` was created from `publish-clone` at about `2026-12-17 23:44 UTC`, then mutated as follows:

1. synthetic trio applied: sweep v2, matrix re-pin, Gate-C registry re-pin;
2. settlement-overlap isolation repair and settlement-matrix line re-pin applied around `00:30 UTC`;
3. hash-only Gate-C matching patch applied around `01:11 UTC`;
4. dev server started on port 3100 with scratch `.env` settings.

No visible event shows application of the full runbook-v2 operation set: IVC repairs, migration-EOL hardening, migration-list CI wiring, scan text corrections, RT-G24V-01, RC rollup dbname repair, Gate-C immutable byte restore, or optional validator v3. Copying/hardlinking `node_modules` from `validator-v3-scratch` does not mean validator v3 source bytes were applied.

Therefore the instance appears to be a **partial composed scratch tree**, not the authoritative 13/14-operation batch candidate. Security's own later correction already retracts “exact-candidate” vocabulary and substitutes “exact scratch-composed bytes,” but even that correction describes only trio+hash-only and does not explicitly mention the two settlement patches visible in the event stream. The safe characterization is: integration base plus at least the synthetic trio, two settlement companions, and hash-only repair, with no evidence of complete batch composition.

## Render evidence sufficiency

Visible Playwright machine output at `2026-12-18 01:31:50 UTC`:

```text
after-login url: http://localhost:3100/dashboard
/operating-kpis => renders | insufficient-data x1 | final url: http://localhost:3100/operating-kpis
/settlements => renders | insufficient-data x0 | final url: http://localhost:3100/settlements
/dashboard => renders | insufficient-data x1 | final url: http://localhost:3100/dashboard
```

This is adequate environmental-stopgap evidence that the two formerly hard-erroring pages render in this scratch instance. It is not sufficient evidence that:

- the original CTO preview is repaired;
- the full batch candidate renders;
- KPI values are correct or populated for the default period (`insufficient-data x1` remains on operating KPIs);
- settlement business data is correct;
- auth/MFA/RLS behavior is certification-valid;
- legal/synthetic estate doctrine is satisfied.

## Persistence and operational risks

Security explicitly told the owner the instance dies if its session sleeps long and offered to revive it. Additional visible risks/limits:

1. dev-mode Next.js server, not production build; slower and not deployment-representative;
2. scratch docker PostgreSQL estate is ephemeral/session-local;
3. `.env` includes `ALLOW_PREVIEW_DEMO_MFA_BYPASS=true` and a dummy webhook secret for scratch use;
4. Security had to reset the demo account `mfa_required=false` after role wiring because a role-governance trigger forced MFA on company_owner assignment;
5. `node_modules` was hardlinked from another scratch tree, acceptable for informal read-only use but not a canonical reproducible evidence environment;
6. preview access depends on the Security session/Devin preview exposure rather than the canonical CTO host.

## Security/data boundaries

The estate is synthetic seed data only: visible evidence cites full synthetic seed, 30 contractors/34 drivers, settlement statements spanning synthetic historical dates, and empty `kpi_snapshots` before recalculation. No customer/production data access is evidenced. The legal-template carrier identity residual (`info@truckprovider.com`) remains a separate doctrine-blocking decision under the permanent universal synthetic-estate rule and is not closed by this stopgap.

Because demo MFA bypass and direct MFA reset were used, this instance must not be cited as authentication, authorization, RLS, production-readiness, or certification evidence.

## Canonical CTO-preview remediation still required

This parallel instance does not mutate or repair the original CTO preview. Canonical remediation still requires an executor with control of the original preview host to follow `lane-evidence/noe/preview-remediation-operator-runbook-2026-12-17.md`:

1. identify the exact preview process/host/database;
2. run canonical `npm run db:migrate` against the real preview database;
3. only if lineage proves disposable synthetic state, reset/reseed/restart;
4. verify `/operating-kpis` and `/settlements` on the canonical preview URL/tunnel;
5. record exact host/database/process evidence.

Security's operator note about the company_owner MFA trigger forcing `mfa_required=true` may be useful when the canonical runbook is next revised, but this assessment does not authorize changing product/auth behavior.

## RLS live-fire scope note only

Security also published `lane-evidence/security-reviewer/rls-tenant-isolation-livefire-2026-12-18.md`, reporting PASS for tenant isolation probes on the scratch estate. Pluto did not perform the requested full RLS review. Scope caution: the artifact calls the tree “exact batch-candidate bytes” / “exact batch candidate content for schema purposes,” but the visible composition is partial scratch, not the authoritative full batch candidate. It may be useful supplementary scratch evidence only after independent factual review; binding pinned-run evidence remains required.

## Bottom line

Owner can use the Security parallel preview as a temporary visual/manual stopgap through the exact preview URL/chip and synthetic demo login. It must not be treated as canonical preview remediation, exact batch validation, or certification evidence. CTO/owner-controlled remediation of the original preview remains open.
