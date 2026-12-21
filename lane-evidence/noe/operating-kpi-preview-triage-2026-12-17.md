# Operating-KPI preview no-load triage — Noe, 2026-12-17

Owner-visible defect relayed in RELAY114/115. Read-only triage only; no product/validation bytes changed.

## Live reproduction against backup tunnel

Authenticated as `demo.owner.review@example.invalid` at `https://deemed-patrick-issues-metabolism.trycloudflare.com`:

| route | result |
|---|---|
| `/dashboard` | renders, no application error |
| `/profitability` | renders, no application error |
| `/contractors` | renders, no application error |
| `/escrow-reserves` | renders, no application error |
| `/reports` | renders, no application error |
| `/operating-kpis` | hard application error, reference `276377625` |
| `/settlements` | hard application error, reference `3272371285` |

`/operating-kpis` fails identically with reference `276377625` for:

- default quarterly window
- `periodStart=2026-01-01&periodEnd=2026-03-31&reportingMode=quarterly`
- `periodStart=2025-12-01&periodEnd=2026-12-31&reportingMode=selected_date_range`
- `periodStart=2025-12-01&periodEnd=2026-12-31&reportingMode=lifetime_cumulative`

The authenticated navigation renders the full management menu including Operating KPIs, so the demo account is authenticated and has `operations.kpi.read`; this is not a login failure, missing-permission redirect, contractor-portal redirect, or empty/insufficient-data rendering. The React client diagnostic is the standard production Server Components error wrapper; the underlying server error remains available only in preview server logs.

## Control reproduction against fully migrated scratch DB

Against fresh scratch DB `noe_seedonly`, applying the exact current migration chain and seed:

- `computeOperatingKpis(...,'2026-10-01','2026-12-31','quarterly')` succeeds: 15 metric computations.
- Every fixed server-component query used by `app/(authenticated)/operating-kpis/page.tsx` succeeds:
  - definitions: 15 rows
  - snapshots: 0 rows (valid empty result, not an exception)
  - trend: 2 rows
  - alerts: 2 rows
  - settlement drilldown: 12 rows
  - dispute drilldown: 0 rows
  - escrow drilldown: 0 rows

Seed freight/settlement history covers 2025-12 through 2026-12, so the default Q4 window is not intrinsically empty.

## Discriminated conclusion

The most likely defect is preview-environment database/schema drift: the application build is at current integration shape while the preview database migration transcript is behind that shape or otherwise noncanonical. The selective hard failure of KPI and settlements is consistent with queries touching newer KPI/financial/settlement schema surfaces while simpler/older surfaces still render. This is an inference, not direct server-log proof.

Eliminated or strongly disfavored:

- empty period-window/insufficient-data rendering — eliminated by hard application error and identical failure across historical/lifetime windows
- authentication failure — login succeeds and other authenticated pages render
- missing `operations.kpi.read` — Operating KPIs is visible in the management navigation; missing permission would redirect to `/forbidden`, not this error boundary
- intrinsic current-code KPI SQL failure — exact page-query sequence is green on a fully migrated seeded scratch DB

## Immediate corrective discriminator

On the preview-hosting CTO VM, inspect server logs for references `276377625` and `3272371285`. If they show missing relation/column or migration-governance shape errors, repair the preview DB rather than product code:

1. run `npm run db:migrate` against the exact preview database environment;
2. if migration immutability/lineage rejects the existing transcript, treat the preview DB as disposable synthetic state and reset/recreate it locally, then migrate, seed, and run lifecycle simulation as appropriate;
3. restart the preview server and re-check `/operating-kpis` plus `/settlements`.

Do not land a product patch from this evidence alone unless server logs prove a code defect after the database is known canonical.
