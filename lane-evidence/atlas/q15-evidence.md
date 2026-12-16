# ATLAS Q15 evidence — Phase-18 BI and SaaS commercialization architecture spec

Date: 2026-12-16
Artifact: `docs/phase18-bi-saas-architecture-spec.md`

## Grounding inputs

- Migration `0050` inspected directly: `kpi_metric_definitions` (metric_key, category check constraint, methodology text, alert operator/threshold), `kpi_snapshots` (numerator/denominator/value, period uniqueness per cohort_key, `data_quality_status` check: insufficient_data/partial_synthetic/complete_synthetic/actual_verified), `kpi_alert_events` — the catalog in section 2 is designed to populate this exact schema.
- `lib/operations/business-systems.ts`: acceptance framework domains, commercial capacity simulation types — readiness modeling context.
- `db/migrations/0230` forced RLS posture — tenant isolation baseline for section 4.
- `docs/phase19-extreme-qa-plan.md` 2.2 tenant-isolation adversarial suite — cross-certified as SaaS gate G-4.
- `docs/phase17-launch-spec.md` — wave L-2 telemetry as gate G-1.
- `docs/phase13-production-infrastructure-spec.md` — credential trust lanes, replica/export decision boundary.
- `docs/contractor-data-privacy-spec.md` — minimization doctrine for projections, deletion obligations for tenant offboarding.
- RR-026 CDM-001 FMCSA equity capture — purchase-credit conversion metric framed as fairness control/legal evidence, not business target.
- Reversal-not-delete doctrine — append-versioned snapshot lineage.

## Structure verification

- KPI catalog: 6 assigned metrics (fleet utilization, settlement cycle time, escrow health, purchase-credit conversion, contractor retention, per-unit margin) each with exact numerator/denominator/grain/cadence, exclusions, explicit gaming modes with mitigations, and data-quality floors; plus catalog governance rules.
- Reporting data model: 6 read-optimized projection doctrines (facts sole authority, append-versioned, rebuildability proof, RLS inheritance, hot-path isolation, PII minimization) plus initial projection inventory.
- Multi-tenant isolation: 6 hard requirements + 3 operational requirements, conditional framing (only if ever offered).
- Licensing/packaging: 5 boundaries including UPL exposure, software-vs-legal-content separability, no compliance-outcome representations.
- Operational gates: G-1..G-8 with strict ordering, evidence basis per gate.
- Non-authorization: opening boundary + section-7 restatement; explicit prohibition on using projected SaaS revenue to weaken controls.

## Honest limitations

KPI definitions are normative specifications — none are populated or validated against real data. Counsel flags are explicitly marked, not resolved.
