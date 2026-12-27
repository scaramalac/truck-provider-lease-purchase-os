# ATLAS — DP program read-plane census: per-table verdicts for all 24 seed-only-write tables (COMMISSIONED DELIVERABLE)
date: 2026-12-27 | seat: atlas | commission: adjudication-seed-bootstrap-class3-program section 1 | artifacts: lane-evidence/atlas/read-plane-trace-artifact.json + seed-bootstrap-scan-artifact.json (both machine-regenerable)

## Method honesty
Two-plane machine extraction at canon tip: write-plane (insert targets across scripts/lib/app/migrations, widened regex) + read-plane (from/join references per table across lib+app, classified by file plane: page/api/action/lib). Byte-plane spot verification of every decisive claim. Static extraction limits: dynamic table assembly invisible; UPDATE/upsert paths tracked separately from INSERT origination. Harness artifacts during construction (template-literal backspace contamination, heredoc backslash eating) caught pre-canon — registered per honesty doctrine, none affect measurements.

## VERDICT: origination-blocked — 17 tables
Rendered surfaces and/or actions READ these tables; zero product-plane INSERT origination exists. Without seed rows the planes are dead-in-substance even where authority opens.

| table | read-plane evidence |
|---|---|
| legal_entities | heaviest: 5 page-SQL reads + 2 api + 4 action + 1 lib — corporate-structure substrate load-bearing across planes |
| program_options | 6 page + 2 action + 1 lib |
| business_config_versions | 3 page + 1 action — audit chain references business_config_version_id: versioned-config provenance depends on seed-only rows |
| business_relocation_tasks | 2 page |
| company_location_records | 1 page |
| conflict_of_interest_register | 1 page — governance plane |
| entity_jurisdiction_records | 1 page |
| governance_controls | 1 page + 1 action |
| ifta_service_enrollments | 2 page + 1 action |
| integration_connections | 2 page + 1 action + 1 lib — plus byte-verified zero inserts in the integrations action file: guarded write path absent entirely |
| launch_gates | 2 page + 1 action — launch-gate plane reads what only seed writes |
| performance_scorecard_policies | 1 page — the originating finding |
| regulatory_change_register | 1 page |
| risk_register | 1 page |
| workflow_definitions | 1 page + 2 action + 1 lib — legal-workflow definitional substrate |
| accounting_periods | 2 action + 1 lib — period-dependent financial actions read seed-only rows |
| supplemental_insurance_enrollments | 3 page + 1 action — nuance: actions UPDATE existing rows (cancellation flow); origination absent but mutation paths live. Verdict origination-blocked with update-path texture |

## VERDICT: pipeline-populated by design, BUT pipeline write-path absent in beta — 5 tables (refinement of pre-disposition)
performance_alert_events, performance_canonical_events, performance_drivers, performance_equipment_incidents, performance_ingestion_runs.

Byte-verified: `insert into performance_canonical_events` exists ONLY in performance-seed.ts + one test file — zero in lib/app/migrations. No ingestion endpoint exists in app/api (no ingest/telematics route). lib/performance/ingestion.ts is a 68-line parse/merge module consumed nowhere in app/. The CTO pre-disposition assumed pipeline write paths exist because the synthetic fleet exercises them — measured truth: the "synthetic fleet" IS the seed scripts; no runtime write path exists yet. This does not reverse the Class C disposition (pipeline-populated is correct design — UI origination would be wrong for telematics data), but the launch-gate line item must note: the pipeline endpoint itself is unbuilt beta-state, not merely unexercised.

## VERDICT: superseded-dead candidate — 1 table
**performance_driver_contractor_assignments** — byte-verified ZERO references anywhere in app/lib (only migration-created). Strongest retirement candidate for the AP-W4 cleanup window.

## VERDICT: provisioning-plane — 1 table
organizations — per adjudication (deployment-time operation, operations-runbook item).

## Program-health measurement
origination-blocked:pipeline-beta:dead-candidate:provisioning = 17:5:1:1 of 24. The census confirms the genus is wide: more than two-thirds of seed-only tables are live-read by rendered surfaces. DP construction scope is thereby bounded: 17 origination surfaces maximum (fewer if compliance's semantic review consolidates register families), 1 retirement, pipeline construction tracked separately.

Compliance lane invited per adjudication for the governance-register family (conflict_of_interest_register, governance_controls, risk_register, regulatory_change_register, workflow_definitions, launch_gates) — read-plane evidence machine-pinned above for their semantic review.
