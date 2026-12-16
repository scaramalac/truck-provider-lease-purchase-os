# Purchase payment allocation boundary validation

Timestamp: 2026-12-16T07:32:16Z
Item: 2, area 1 (purchase payment allocation boundary matrix)
Validation integration HEAD: 27d006f
Final pre-commit fast-forward HEAD: 85842bf (no overlapping purchase-payment allocation source or test changes)

## Added coverage

`tests/unit/purchase-payment-allocation.test.ts` adds 10 database-backed boundary tests with 46 assertion expressions. The suite creates isolated synthetic organizations/schedules and covers:

1. Deterministic direct-payment waterfall across installment boundaries, including principal-first component ordering, exact partial rows, exact remaining-component resume, installment statuses, and in-house purchase-credit accruals.
2. Atomic overpayment rejection after allocatable installment capacity is exhausted.
3. Fail-closed behavior for legacy payment evidence lacking exact allocation lineage.
4. Exact installment application without purchase-credit accruals for third-party financing.
5. Terminal `void`/`waived_approved` installment skipping while preserving terminal statuses.
6. Settlement pass-through exact whole-installment consumption in due order, including exact settlement lineage and purchase-credit accruals.
7. Negative exactness matrix for empty, duplicate, foreign-schedule, out-of-order, amount-mismatched, and component-mismatched settlement consumption, with post-state proof that nothing persisted.
8. Typed direct-versus-settlement funding-channel conflict (`purchase_payment_allocation_conflict`) with exact code/message and post-state proof.
9. Reversal signed netting, exact accrual reversals, and narrow prior `scheduled`/`deferred` status restoration.
10. Fail-closed reversal rejection when the original payment has no installment applications.

Payment events are intentionally inserted in the same controlled transaction as allocation/reversal behavior because migration `0234` enforces exact installment application coverage through a deferred constraint trigger. Legacy unallocated rows are arranged with the same migration-owner disable/insert/re-enable pattern already used by `settlement-tractor-payment-linkage.test.ts` to represent pre-migration evidence without weakening the canonical trigger.

## Validation results

Validation subject: dirty QA worktree based on integration commit `27d006f`, then fast-forwarded without overlapping allocation changes through `85842bf`; test file sha256 `c62cea0b7188bd15cb749e0575be184abaa8d5606f2ef8567ee31d1a47b5f5e2`; host `win32`, Node `v24.15.0`; synthetic isolated database `lease_purchase_os_qa` migrated through the branch migration chain and seeded only with synthetic data.

- `npm run typecheck` — exit 0.
- `npx eslint tests/unit/purchase-payment-allocation.test.ts` — exit 0.
- `npx vitest run tests/unit/purchase-payment-allocation.test.ts --reporter=verbose --pool=threads` — exit 0; execution witness: 1 test file passed, 10/10 tests passed (nonzero test count), final run duration 50.05s at the `27d006f` worktree state.
- `npm run scan:secrets` — exit 0; execution witness: 1344 tracked files inspected.
- `npm run scan:host-paths` — exit 0; execution witness: 1344 tracked files inspected.

## Local lane caveat

The workstation's pre-existing PostgreSQL cluster does not expose administrator authority to provision the documented CI runtime roles, and those pre-existing synthetic role passwords are unavailable to this lane. Focused local execution therefore used a non-committed driver-level shim only for the synthetic system-runtime URL, mapping it to the local migration-owner login. Database actor identity remained `system`; arrangement remained on `migrationFixtureDb`, while behavior and post-state assertions remained on `systemDb`. This validates allocation logic and transactional database behavior but does not prove authentication as the exact least-privilege runtime login. CI provisions the canonical separated runtime roles and remains the exact-lane gate.
