# ATLAS Queue 3 Evidence — Phase-15 Operations Runbooks

Date: 2026-12-15

Artifacts committed under `docs/runbooks/`:
- `settlement-operations.md`
- `escrow-accounting.md`
- `dispute-handling.md`
- `contractor-onboarding-offboarding.md`
- `incident-response.md`

Grounding:
- Settlement and reversal/posting controls derived from `lib/actions/settlements.ts`.
- Escrow interest, reconciliation, closing/refund, maintenance-disbursement, and reversal controls derived from `lib/actions/escrow.ts`.
- Contractor onboarding, activation, lifecycle transitions, and dispute workflows derived from `lib/actions/lifecycle.ts` and contractor/portal/dispute UI wiring.
- Incident response grounded in implemented admin session/role revocation, audit export, governance corrective actions, launch-gate controls, `lib/operations/business-systems.ts`, and `lib/operations/pilot-operations.ts` exception taxonomy.

Important boundary included in the artifacts: current implementation is synthetic/pre-production; production activation remains blocked by legal/accounting/security/infrastructure launch gates and RR-026 counsel decisions.
