# ATLAS Q20 evidence — synthetic data governance spec

Date: 2026-12-16
Artifact: `docs/synthetic-data-governance-spec.md`

## Grounding inputs verified directly

- `db/migrations/0001_foundation.sql`: `synthetic boolean not null default true` pervasive (lines 183, 303, 347, 657, 854, 915+); launch-gate triggers on `synthetic = false` transitions for executed/posted statuses (lines 317, 888-region).
- `db/migrations/0008_evidence_backed_gate_checks.sql`: `launch_gate_approved(...)` gating on non-synthetic posted status.
- `scripts/seed.ts`: `synthetic.controller@example.invalid`, `Synthetic Contractor One` naming conventions verified.
- `lib/actions/escrow.ts:206`: persisted evidence carries `legalStatus: 'provisional synthetic calculation; production methodology requires counsel approval'` — self-labeling data verified verbatim.
- Integration contracts: `synthetic: true / production: false / mockOnly: true / productionActivated: false` machine invariants from Q13 inspection.
- `docs/phase16-pilot-operations-plan.md` §5 clean-start rule and cross_boundary_data_exposure halt trigger — section 3/6 alignment.
- KPI `data_quality_status` check values from migration 0050 — section 7.3 labeling.

## Structure verification

- Permitted/prohibited representations with the insertion-test heuristic.
- Contamination boundaries both directions; hybrid contamination prohibited; incident classification wired to pilot halt triggers.
- Fixture lineage: 5 rules including no-derivation-from-real and fixture-weakening control doctrine.
- Seed reproducibility: 5 rules including production seed refusal and destroy-and-reseed discipline.
- Production-residue verification: V-1..V-6 evidence table, release-blocking, post-start reverse surveillance.
- Labeling: UI/export/snapshot/verbal/screenshot five-surface requirements.
- Adjacent-doctrine interaction section (phase16, scrub, RC plan, privacy).
- Non-authorization: opening + section-9 strictest-reading rule.

## Boundary

Documentation artifact only.
