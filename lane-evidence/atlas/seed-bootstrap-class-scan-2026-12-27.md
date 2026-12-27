# ATLAS — seed-bootstrap dependency class scan: 24 seed-only-write tables machine-enumerated (byte-verified)
date: 2026-12-27 | seat: atlas | extends: finding-performance-seed-bootstrap-dependency | artifact: lane-evidence/atlas/seed-bootstrap-scan-artifact.json (regenerable: scratch/atlas-census/bootstrap-scan.mjs)

## Method
Machine diff of insert-target tables: scripts/*seed* write-plane (62 tables) vs product-plane lib/+app/+db/migrations (145 tables). 24 tables written by seed and NEVER by any product or migration byte. Regex widened after initial paren-only extraction risked false positives; spot-verifications at byte plane (grep -rilE) confirm zero product inserts for workflow_definitions, launch_gates, integration_connections, governance_controls, risk_register, regulatory_change_register, supplemental_insurance_enrollments, ifta_service_enrollments.

## Honest classification (impact analysis is enumeration-lane work, not claimed here)

### Class A — core-plane bootstrap dependencies (high confidence impact)
- **workflow_definitions** — legal-workflow plane's definitional substrate; census-verified rendered instances exist only because seed authors definitions
- **launch_gates** — the launch-gate compliance plane's instance rows; the gatekeeper plane reads what only seed writes
- **performance_scorecard_policies** + performance pipeline tables — the registered finding
- **integration_connections** — integrations.manage guard exists in actions but byte-verified ZERO insert statements in the entire action file: the permission gates a write path that does not exist. Dead-end by construction.
- **governance_controls, risk_register, regulatory_change_register, conflict_of_interest_register** — governance/compliance register planes

### Class B — corporate-structure substrate
- legal_entities, entity_jurisdiction_records, company_location_records, business_relocation_tasks, program_options, business_config_versions, accounting_periods, organizations — org/entity/configuration substrate. organizations is arguably provisioning-plane (tenant origination), but the others have management surfaces in the product.

### Class C — ingestion-pipeline data tables (possibly legitimate beta-state)
- performance_alert_events, performance_canonical_events, performance_ingestion_runs, performance_drivers, performance_driver_contractor_assignments, performance_equipment_incidents — runtime ingestion would populate these in production; their seed-only state may reflect unbuilt pipeline rather than missing UI origination. Honest treatment: not findings in themselves, but their parent planes (Class A policy rows) remain bootstrap-blocked regardless.

### Class D — possibly-superseded tables
- supplemental_insurance_enrollments, ifta_service_enrollments — the ancillary election plane writes contractor_service_elections (byte-verified genuine write path in lib/actions/ancillary.ts); these enrollment tables may be legacy or supplementary. Impact analysis requires read-plane tracing per table — not claimed here.

## Doctrine notes
- This scan measures WRITE-plane origination only. A table being seed-only-write is a finding candidate, not a finding — impact requires read-plane tracing (does any rendered surface depend on rows only seed creates?). Class A entries have high confidence because their planes were census-verified rendering seed-authored content.
- The scan regenerates in seconds; as AP waves and origination repairs land, the seed-only count is itself a program-health metric: production-viable construction converges it toward zero (modulo Classes C/D adjudicated exceptions).
- Genus lattice now: seed-masking (authority-plane grants) / seed-assumption copy leakage / seed-bootstrap dependency (this scan, 24 tables enumerated). All three classes share the root: fixture plane absorbing production-plane responsibilities, invisible in seeded lanes, fatal in production-provisioned environments.
