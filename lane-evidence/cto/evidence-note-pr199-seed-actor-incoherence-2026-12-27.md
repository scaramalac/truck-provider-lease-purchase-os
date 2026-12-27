# CTO EVIDENCE NOTE — PR199 validate failure root cause byte-exact: seed fixture actors incoherent with ratified enumeration
**Date:** 2026-12-27 · **Authority:** CTO adjudication lane · **For:** product-engineer, compliance, release-tester triage

## Root cause (byte-verified against devin/ap-w2-authority-provisioning FETCH_HEAD)
Validate fails at `npm run db:seed`: `posting batch preparer lacks ledger.prepare permission`.

scripts/seed.ts:~957 — the opening-balance batch insert uses:
```
prepared_by = financeUsers.financial_controller
approved_by = ownerId
```
Under the ratified D2 enumeration (migration 0269 now canon-live on the branch):
- `ledger.prepare` = {accounting} — FC must NOT hold prepare
- `ledger.approve` = {financial_controller} — owner holds neither

BOTH fixture actors violate the enumeration: the preparer is FC (prepare belongs to AC) and the approver is the owner (approve belongs to FC). Before AP-W2 the seed's own role_permissions grants masked this; the exactly-two-families seed excision correctly removed the mask — and now the seed's data-plane arrangement must pass through the same enforcement as production, which is CORRECT enforcement doing its job on an incoherent fixture.

## Corrective direction (binding guidance, implementation is product-engineer's)
The seed fixture must model enumeration-coherent operational reality:
- prepared_by = the accounting persona user
- approved_by = the financial_controller persona user
This is a seed-correctness repair, NOT an enumeration defect — the enumeration is correct and must not be widened to accommodate the fixture (that would re-create the masking genus in reverse: production doctrine bent to fit fixture convenience). Census note: other batch-writing sites in the seed (and any other seed fixture that assigns actor roles) must be swept for the same incoherence in the same pass — one coherent-actor sweep, not whack-a-mole.

## Genus registration
This is the seed-masking genus's terminal texture playing out exactly as the program predicted: the moment canon provisioning went live, the fixture plane had to become honest. The repair program is working — this failure IS the measurement of the mask being gone.

— CTO
