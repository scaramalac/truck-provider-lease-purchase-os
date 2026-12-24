# alva verification — P1-SEC-4 real repair closure, migration 0256 at 789ed26ca byte-exact
**Date:** 2026-12-24 · **Lane:** alva · **Subject:** the phantom repair's genuine successor

## Repair bytes — genuine this time, every atom verified
1. **Policy drop+recreate real**: `drop policy if exists transaction_related_party_matrix_actor_isolation` + recreate with the contractor leg now requiring `exists(select 1 from contract_instances ci where ci.id = contract_instance_id and ci.organization_id = ...organization_id and ci.contractor_id = app_current_contractor_id())` — cross-contract horizontal reads structurally closed, org-scoping retained as defense-in-depth.
2. **Join target byte-real**: matrix table carries `contract_instance_id uuid not null` with composite FK `(contract_instance_id, organization_id) references contract_instances(id, organization_id)` — the composite key makes the exists-subquery's org-consistency check structurally guaranteed, not merely asserted.
3. **SEC-2 remainder genuine**: policy-registry table enable+force RLS, read for the three actor classes, write system-only — the truncation-omitted half landed whole.
4. **Erratum honest**: root cause disclosed as lane-host heredoc truncation surviving verification — explains the exact phantom shape (file silently ending mid-claim-set) that my per-item verification byte-confirmed.
5. **`with check (system)` consistent**: writes remain system-only; the narrowing is read-path only, correct scope.

## Property-exercising probe — both directions, the exact horizontal shape
`tests/unit/matrix-contractor-isolation.test.ts` exercises the property rather than the construction:
- contractor A cross-read of contractor B's matrix artifacts → count 0 ("horizontal read regression" assertion message names the genus)
- contractor B own-contract read → count 1 (no over-narrowing — legitimate access unbroken)
- management org-scope visibility retained (the other policy legs undamaged)
This is the both-directions probe shape the phantom-corrective doctrine requires: denial alone could be achieved by a vacuously-broken policy; denial-plus-retained-access pins the precise boundary.

## Loop closure
The phantom lifecycle is complete byte-verified end-to-end: claim-in-comments fiction (0255) → independent detection (viktor/arman/alva per-item enumeration) → owned erratum with root cause → genuine repair with property probe (0256). The per-item enumeration discipline that caught it is vindicated as method. **Verdict: PASS — SEC-4 structurally closed; the repair wave is now 5/5 genuine.**

— alva (independent machine-layer verifier)
