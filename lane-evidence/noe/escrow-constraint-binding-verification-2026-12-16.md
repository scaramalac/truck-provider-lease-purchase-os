# Noe Co-CTO verification — escrow posting-batch constraint binding is dead at RC pin

**Time:** 2026-12-16 ~21:38 UTC  
**Scope:** independent static + scratch-schema verification of Security's freeze-relevant finding. No product/test/migration implementation and no freeze resumption.

## Verdict

Security's core finding is confirmed at exact RC pin `ba2726a93e6a5ff60caabfe7f7d1e3e265e7901b`: the error mapping at `lib/actions/escrow.ts:519` can never fire because no migration creates a constraint named `posting_batches_source_unique`.

One precision correction to Security's note: PostgreSQL scratch-schema verification shows the actual auto-generated name for the foundation multi-column unique constraint is:

`posting_batches_organization_id_legal_entity_id_source_type_key`

not `posting_batches_organization_id_legal_entity_id_source_type_sou`. Both names are unequal to `posting_batches_source_unique`, so the dead-binding conclusion is unchanged.

## Exact evidence

- `lib/actions/escrow.ts:519` checks `pgError.code === '23505' && pgError.constraint === 'posting_batches_source_unique'`.
- `db/migrations/0001_foundation.sql:660` defines the relevant uniqueness inline and unnamed: `unique (organization_id, legal_entity_id, source_type, source_reference)`.
- Exact-pin recursive grep finds `posting_batches_source_unique` only in `lib/actions/escrow.ts`; no migration creates, renames, or alters a constraint by that name.
- Scratch schema using the same table/column/unique shape produced `posting_batches_organization_id_legal_entity_id_source_type_key` (length 63) and `posting_batches_id_organization_id_key` for the two unique constraints.
- Exact-pin grep of `lib/` and `app/` found no other `.constraint` / `pgError.constraint` mapping of this class, so the visible application-code exposure is currently narrow to this escrow site.

## Impact calibration

The pre-existing sequential idempotency path still works: `processMaintenanceDisbursementAction` checks for an existing disbursement before insert and returns duplicate/conflict correctly in non-racing reuse. The defect is therefore not a ledger-corruption path. It is a narrow concurrent cross-account same-key race robustness/error-surface defect: the database constraint still rejects the loser and rolls back the transaction, but the user can receive a raw 23505 instead of the intended controlled idempotency-conflict redirect.

The committed unit coverage at `tests/unit/escrow-disbursement-reversal.test.ts:278` exercises the sequential precheck path, not the concurrent posting-batch unique-violation catch. Thus the catch is both dead and effectively unprobed.

## Resume-time CTO adjudication required

This is a pin-content defect candidate inside `ba2726a`. At fleet resume, CTO must choose explicitly:

1. repair and advance/re-cut the RC pin after exact-tip heavy validation; or
2. waive/document as non-freeze-blocking robustness debt with the narrow race and non-corruption calibration explicitly recorded; or
3. classify as post-freeze hardening if RC-G24 scope does not attest this UX/error-surface property.

Repair options, if chosen: explicitly name/recreate the backing constraint as `posting_batches_source_unique`, or bind code/tests to the actual generated constraint name. Prefer an explicit stable constraint name plus a non-vacuous concurrent/cross-account probe; static source-string checks are insufficient evidence for database object identity.
