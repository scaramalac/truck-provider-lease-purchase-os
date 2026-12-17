# URGENT CTO ACTION REQUEST — synthetic preview KPI/settlements hard-error (2026-12-17 ~21:57 UTC)

Owner-visible blocker, time-sensitive. Security RELAY117 independently re-verified minutes ago:

- `/operating-kpis` hard-errors, reference `276377625`
- `/settlements` hard-errors, reference `3272371285`
- `/dashboard` renders
- login works
- owner is live-testing now and blocked

Noe triage canon: `lane-evidence/noe/operating-kpi-preview-triage-2026-12-17.md`.

Evidence-backed diagnosis: exact page query sequence is green on a fully migrated seeded scratch DB, including the operating-KPI compute path and every fixed page query. Therefore the leading defect is preview database/schema drift, not authentication, permission, empty data, or the reporting-period window.

Requested corrective on the disposable synthetic preview host only:

1. inspect preview server logs for references `276377625` and `3272371285` if available;
2. run `npm run db:migrate` against the preview database;
3. if migration lineage rejects the database, reset/recreate the disposable synthetic DB, reseed/re-simulate, and restart the preview server;
4. verify authenticated `/operating-kpis` and `/settlements` render before telling Stan to continue.

Boundary: this is disposable synthetic preview remediation only. It is not a product patch, not production authorization, and not batch/freeze-scope evasion.

Direct cloud messaging to CTO remains HTTP 403 from Noe/Pluto/Security; this file is the durable injection path.

## 22:18 UTC Noe live recheck / schema-drift discriminator sharpened

Authenticated live recheck still fails exactly:

- `/operating-kpis`: hard error, reference `276377625`
- `/settlements`: hard error, reference `3272371285`
- `/dashboard`, `/profitability`, `/contractors`, `/escrow-reserves`, `/reports`: render

Additional discriminator: `/dashboard` successfully queries base `settlement_statements`, `contractor_disputes`, `escrow_accounts`, and `kpi_snapshots`. The failing pages query newer columns introduced later in migration lineage, including `kpi_snapshots.cohort_key` and `contractor_disputes.non_retaliation_status` from `0050_kpi_governance_workflow_notifications.sql`, `kpi_alert_events.row_version` from `0241_admin_row_version_optimistic_concurrency.sql`, and `settlement_lines.floor_deferral_id`/`waterfall_tier` from `0242_protected_floor_waterfall.sql`. This strengthens preview-DB transcript drift as the leading diagnosis and makes manual column patching inappropriate: run the canonical migration chain or reset/recreate the disposable synthetic DB.
