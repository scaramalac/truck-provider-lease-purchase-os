# ATLAS Q12 evidence — Phase-17 commercial launch and fleet-expansion specification

Date: 2026-12-16
Artifact: `docs/phase17-launch-spec.md`

## Grounding inputs

- `docs/phase16-pilot-operations-plan.md` — wave semantics (total active population, not new-per-wave), section 7.3 separation-of-duties staffing rule, rollback/halt doctrine. Phase-17 explicitly chains off pilot wave-3 exit.
- `lib/operations/pilot-rollout.ts` — synthetic wave model, rollback drill definitions, wave promotion evidence requirements.
- `docs/phase19-extreme-qa-plan.md` section 7 — entry gates referenced as precondition; audit-chain external anchor referenced in telemetry table.
- `docs/phase13-production-infrastructure-spec.md` — infrastructure capacity/observability minimums.
- `docs/phase12-rc-validation-plan.md` PERF-001 fleet-scale matrix (15/50/100/250/500/1000-truck) — wired into wave entry gates as measured-evidence requirements (15-truck point for L-2, 50-truck for L-4).
- Migration `0050` governance control types: management_incentive_safeguards, ownership_outcome_tracking, repeated_failed_lease_monitoring, equipment_repossession_tracking — customer-success section 6.1.4 built directly on these implemented control types.
- `docs/contractor-data-privacy-spec.md` — retention windows for wave evidence.
- RR-026 CDM-005 dispute fairness + CDM-001 FMCSA equity capture — customer-success conflict-of-interest framing and outcome-statistics counsel flags.

## Structure verification

- Expansion wave mechanics: L-1..L-5+ ladder embodying the 5→15→40 assignment increments (L-2 endpoint 15, L-4 endpoint 40), no-skip/no-compression rule, 6-part wave-entry authorization package.
- Capacity constraints: unit availability (+1 spare, documentation-before-assignment), settlement throughput with measured-rebaseline doctrine and 0.8 headroom factor, dispute/support capacity, infrastructure matrix points.
- Pre-expansion telemetry: 12-row explicit pass/fail table, no aggregate verdicts.
- Halt conditions: 9 enumerated triggers including staffing-collapse automatic settlement-operations halt and telemetry-inaccuracy governance-integrity halt; independent halt authority / joint restart.
- Customer-success model: fair-dealing-infrastructure framing, comprehension-check doctrine, prohibited metric classes, adverse-outcome transparency using implemented 0050 control types, staffing separation rules.
- Non-authorization: opening boundary + section-8 restatement; per-wave written authorization never substituted.

## Honest limitations

Throughput numbers are labeled planning assumptions requiring measured re-baselining at L-1; the document does not represent them as validated capacity. No runtime validation performed.
