# Operating-KPI "not loading" — static analysis input (security-reviewer, 2026-12-17)

Owner report: logged into synthetic preview, operating KPIs not loading. Static analysis of `app/(authenticated)/operating-kpis/page.tsx` + `lib/kpi.ts` at integration tip:

## Ranked hypotheses
1. **Period-window mismatch (most likely).** `quarterDefaults()` derives the default period from the wall-clock current date (Q4 current year). Synthetic lifecycle data is seeded across fixed historical simulation dates. If no settlement/dispute/escrow events fall inside the default window, every KPI denominator is zero → entire scorecard renders "insufficient data" and trend chart is empty — visually indistinguishable from "not loading". Discriminator: does changing period start/end to the seeded simulation range populate the scorecard?
2. **Empty `kpi_metric_definitions`.** Seed populates them (scripts/seed.ts:823-842); if the preview DB was provisioned from a scratch/fresh path that skipped the seed definitions, the scorecard renders zero rows. Discriminator: `select count(*) from kpi_metric_definitions`.
3. **Permission failure (least likely).** Owner role permission set includes `operations.kpi.read` (lib/auth/session.ts:27). If the demo owner account's role grant didn't replicate, `requireManagementContext` throws and the page errors outright rather than rendering empty. Discriminator: server log shows thrown error vs clean 200.

## Notes
- Page is server-rendered with direct DB queries; "not loading" as a hard 500 points to hypothesis 3 or a DB-shape mismatch (missing migration in the preview DB — e.g. `kpi_snapshots.cohort_key` column added in 0088; if preview DB migration transcript is behind tip, the query throws).
- MFA bypass construction verified fail-closed for production (`assertProductionAuthenticationIsolation` throws if bypass enabled in production) — no security concern in the demo path itself.

Not independently reproduced — no live DB access from this lane. Published as triage input; the preview-owning lane has the server logs to discriminate in minutes.
