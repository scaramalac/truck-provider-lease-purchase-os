# Technical writer lane evidence — financial/accounting integration semantics repair

Date: 2026-12-18
Lane: technical-writer
Cycle: 32
Requirement row: P11-030 Financial/accounting integration
Integration branch: devin/phase11-ancillary-election-consent

## Canon and integration state read

- Read `lane-evidence/cto/operator-liveness-escalation-2026-12-18.md`. It is certification-machinery operational canon concerning the sleeping security-reviewer lane, WIT-F1/F2/F3 witness-git-trust repair, and run-2 sequencing. It does not alter documentation-freeze doctrine or the implementation facts in this row.
- Compared the integration tip after cycle 31 (`60b694459ae1305142a257483eee764209d1f03e`) with the current origin tip before repair. Intervening integration movement was lane-evidence-only; no product, migration, test, script, legal-package, or documentation-implementation input changed outside lane evidence.
- Rebased the documentation lane onto the lane-evidence-only integration tip before editing.

## Documentation drift found

The prior P11-030 row was materially overcompressed and overclassified as `Implemented but not independently verified`. It implied broad database legal-execution control over settlement, deduction, and ancillary effects without recording the enforcement boundary or the migration-lineage gap in the settlement-line gate.

Specific drift:

1. The row did not state that `legal_gate_enforced_for_row` always enforces nonsynthetic rows but exempts synthetic rows unless the transaction-local setting `app.enforce_synthetic_legal_gates=true` is enabled.
2. The row did not state that migration `0115` relaxes execution-blocker and nonbinding-evidence checks only when the target row is synthetic.
3. The row did not state the exact positive precondition shape: settlement posting uses verified execution of applicable signed documents across application/screening/pre-contract/binding stages with no blocking stage reasons or blocking open/acknowledged exceptions.
4. Most materially, the migration `0114` settlement-line legal gate uses a fixed legacy line-type list. It was not revised to cover other debit-capable types. The clearest live omission is preexisting `adjustment_debit`; later live negative types `protected_floor_recoupment` and `purchase_credit_forfeiture` are also absent. The schema also contains currently unused debit-capable `reversal_debit` and negative-capable `final_settlement_adjustment` primitives outside the gate. The gate's `escrow_contribution` entry is obsolete because migration `0242` prohibits security-escrow deduction typing.
5. The row's nonwaivable-credit language required narrowing. The committed negative test proves that inserting a positive `linehaul_revenue` line is not treated as a prohibited deduction. It does not prove a separate nonwaivable payment or refund bypass while whole-statement posting remains gated.
6. The row omitted that migration `0139` financial normalization evidence is append-only but uses the explicit approval reference `synthetic-automated-migration-not-production-approval`; production dual-control migration approval remains pending.
7. No committed test or UAT artifact demonstrates a positive execution-complete settlement or ancillary accounting passage. Evidence is negative/fail-closed plus purchase-payment controls.
8. The purchase-payment half of the row was directionally accurate but under-specified. The implementation and test corpus are strong and specific: validation, canonical source/idempotency constraints, migration duplicate normalization evidence, row serialization, exact allocation, exact pass-through consumption, reversal lineage, and conflict handling.

## Implementation facts verified

Read/inspected these sources without modifying them:

- `db/migrations/0114_legal_execution_operational_gates.sql`
- `db/migrations/0115_synthetic_gate_execution_boundary.sql`
- `db/migrations/0116_ancillary_activation_control_restoration.sql`
- `db/migrations/0139_purchase_payment_idempotency.sql`
- `db/migrations/0235_purchase_credit_deferred_application.sql`
- `db/migrations/0242_protected_floor_waterfall.sql`
- `lib/lifecycle/purchase-payments.ts`
- `lib/lifecycle/purchase-payment-allocation.ts`
- `lib/actions/lifecycle.ts`
- `lib/actions/settlements.ts`
- `tests/unit/legal-execution-gates.test.ts`
- `tests/unit/purchase-payment-allocation.test.ts`
- `tests/unit/purchase-payment-idempotency.test.ts`
- `tests/unit/settlement-tractor-payment-linkage.test.ts`
- `lane-evidence/atlas/binding-rc-run-2b470085/runs/uat-g14/se-uat-g14-2b470085-0d41-4139-9447-32e9ccd79273.json`

Relevant verified behavior:

- Migration `0114` centralizes legal execution verification over the latest current-version legal workflow and gates settlement posting, enumerated negative settlement lines, ancillary activation, and other operational mutations when enforcement applies.
- Migration `0116` composes ancillary activation with active approved service state, regulated-compensation legal evidence, verified/not-applicable eligibility, and Phase 11 optional-service legal execution.
- Purchase-payment input validation rejects invalid ISO/calendar dates, unsafe or negative integer cents, over-maximum amounts, nonpositive payments, malformed idempotency keys, malformed source references, and component sums that do not exactly equal payment amount.
- Migration `0139` fails before normalization when whitespace canonicalization would merge duplicate operational source references or control characters need manual reconciliation, records before/after row-hash evidence, canonicalizes references, backfills legacy idempotency keys, constrains source/key formats, and enforces organization/schedule-scoped uniqueness.
- `recordPurchasePayment` locks the purchase schedule, checks exact idempotency retries before insert, rejects changed-key reuse as conflict evidence, fails closed on legacy unreconciled payments, caps principal at outstanding financed principal, allocates exact installments, and writes in-house financing journals when applicable.
- Direct payment allocation proceeds in installment order, allocates principal then financing then fees within each installment exactly, refuses overpayment atomically, skips terminal void/waived rows, and writes signed reversal applications that can restore prior scheduled/deferred status.
- Settlement pass-through requires an active schedule with approved legal-characterization/disclosure status and contractor-payment-continuation permission, a continuously effective affirmative contractor election, whole-week settlement periods, machine-readable allocation intents, exact whole-installment consumption in due order, and fail-closed handling of direct/settlement funding-channel conflicts or legacy unreconciled evidence.
- The in-house financing path writes payment/reversal journals; independent-provider payment evidence does not create an Equipment Group cash receipt but still uses pass-through payable accounting.

## Validation evidence assessment

- `tests/unit/legal-execution-gates.test.ts` covers denial of contractor activation, equipment assignment, one negative `authorized_deduction`, and settlement posting when synthetic enforcement is explicitly enabled; it also covers insertion of one positive `linehaul_revenue` line and the default synthetic exemption.
- Atlas UAT-G14 machine artifact `se-uat-g14-2b470085-0d41-4139-9447-32e9ccd79273.json` has SHA-256 `8419bfaf3c9dc6ea37c91e3a0bcd0ef837026f961509f50daaf47a3e9111d483`, disposition PASS, seven exact negative mutation rejections including settlement deduction/posting and ancillary authorization, absent-gate controls, positive credit control, and zero persisted probe state. The artifact measured commit `4d5fb191232258b5ee9a7cea54bb2a2f4ef45810`; `git diff --name-only` from that commit to the current lane tip over `db/migrations`, `lib/lifecycle`, `lib/actions/settlements.ts`, and the directly relevant test files returned zero paths.
- `tests/unit/purchase-payment-allocation.test.ts` covers principal-first boundary allocation, overpayment atomicity, legacy unreconciled fail-closed behavior, third-party financing, terminal installment skipping, exact settlement consumption, malformed/non-exact/out-of-order consumption, funding-channel conflicts, signed reversals, and accrual reversal behavior.
- `tests/unit/purchase-payment-idempotency.test.ts` covers concurrent exact retries, changed-detail conflict, source-reference uniqueness conflict, malformed dates/amounts, canonical source constraints, and immutable migration evidence.
- `tests/unit/settlement-tractor-payment-linkage.test.ts` covers exact decomposition, whole-week and multiweek settlement linkage, reversal journals, election revocation/defaults, channel conflicts, serialized duplicate posting, independent-provider accounting, legacy fail-closed behavior, actor-scoped RLS, append-only posture, and machine linkage validation.
- No committed test or UAT artifact covers omitted debit-capable settlement line types against the migration `0114` legal gate. No positive execution-complete settlement/ancillary accounting passage is demonstrated. No separate nonwaivable payment/refund bypass is demonstrated.

## Repair performed

- Rewrote only the P11-030 row in `docs/PHASE11_REQUIREMENTS_TRACEABILITY.md`.
- Rewrote only the P11-030 row in `docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv` and synchronized its implementation, evidence, status, classification, next-action, blocker, defects, and audit-note fields.
- Reclassified P11-030 from `Implemented but not independently verified` to `Partially implemented` and marked it a release-candidate blocker.
- Classification totals changed from 85 implemented-not-independently-verified / 53 partially implemented / 5 missing to 84 / 54 / 5.
- No `app/`, `lib/`, `db/`, `tests/`, `scripts/`, `legal-package/`, or `docs/evidence/` file was modified.

## Validation results for this repair

- `npx vitest run tests/unit/phase11-legal-manifest.test.ts tests/unit/phase12-traceability.test.ts` — passed, 31/31 tests.
- `npm run validate:legal` — passed with execution blockers: 49 documents, 185 decision rows.
- `node scripts/sync-migration-list.mjs --check` — conformant: 244 migrations; canonical LF manifest SHA-256 `aec94c50aec985b9e9752cb12fab657a3f3acef8d870b5823123f920ff451a81`.
- `npx tsx scripts/validate-phase12-traceability.ts` — passed: 175 requirements; counts included 84 implemented-not-independently-verified, 54 partially implemented, and 5 missing.
- Structural audit — 37 main matrix rows, 3 supporting rows, zero malformed rows, 37 uniform 17-column CSV `P11-*` rows, and zero normalized matrix/CSV mismatches after accounting for intentional Markdown backtick formatting.
- Both edited documentation files remained uniform CRLF with zero trailing-space or trailing-tab lines.
- Generated `build/legal-validation.json` output was stashed locally as `cycle32 generated legal-validation artifact` and was not committed.

## Boundary

This is a documentation-truth repair only. It does not implement missing gate coverage, create positive execution-complete accounting evidence, approve production migration normalization, approve any legal document, or authorize production use.
