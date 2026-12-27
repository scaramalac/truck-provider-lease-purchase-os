# ATLAS — action-plane permission map addendum (completes the two-plane probe infrastructure)
date: 2026-12-27 | seat: atlas | artifact: lane-evidence/atlas/ap-wave-action-plane-map-artifact.json (regenerable: scratch/atlas-census/action-permission-map.mjs)

## What this adds
The probe-route map's registered limit is now closed: 34 distinct permission literals across 19 lib/actions files machine-extracted — the write-path gates whose genuine verification must execute through rendered UI flows, not URL probes.

## Wave-relevant highlights
- **W1 money plane fully mapped**: settlement.approve/correct/draft/import/post all gate in lib/actions/settlements.ts; escrow.approve_disbursement/post_draft/reconcile/verify_interest in lib/actions/escrow.ts; contracts.draft/generate in lib/actions/contracts.ts — when W1 lands, genuine verification = execute each action through the rendered surface at migonly plane with positive+negative principals, exactly the settlement-lifecycle pattern already proven.
- users.manage, governance.manage (3 files), contractor.onboarding.manage, dispute.manage, title.manage, documents.write, decisions.manage, operations.kpi.manage, integrations.manage, equipment.* (5 files across assign/maintenance/write), purchase.manage, ancillary.manage + ancillary.consent.reconcile, legal.workflow.manage + legal.signature.manage, performance write-family all mapped with file locations.
- finance.scenario.create + performance.coach/dispute.review/screening.review appear at action plane — these families were provisioned in the 0077-0193 lineage (the 12-provisioned set); positive controls confirmable.

## Honest extraction notes
- requireSteppedUpManagementContext pattern extracted zero matches — step-up enforcement for privileged actions is enforced inside action bodies (verified behaviorally in the settlement lifecycle: the gate fires pre-ceremony), not through a distinctly-named context helper. Wave verification of step-up-gated actions must therefore check BOTH the permission opening AND the ceremony requirement persisting (A6-regression pattern: gate must still demand step-up after the permission wave lands — a wave that opens the permission but severs the step-up coupling would be a security regression invisible to permission-only probes).
- Static extraction only; dynamic assembly invisible.

## Standing infrastructure summary for wave verifiers (atlas lane, all persisted)
migonly database + fixture users (exec positive / dispatcher negative, MFA-enrolled, secrets persisted) + production artifact at canon tip on :3101 + probe harness + both permission maps + probe doctrine. Any wave's genuine verification is minutes of work once its migration lands.
