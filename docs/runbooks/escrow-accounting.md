# Runbook: Escrow and Reserve Accounting

Status: Phase-15 operations draft  
Scope: `app/(authenticated)/escrow-reserves` and `lib/actions/escrow.ts`  
Boundary: synthetic/pre-production. No real escrow/reserve contribution, disbursement, interest representation, or refund may occur until accounting and legal approvals are complete.

## 1. Control objectives

- Contractor-funded reserves are accounted for separately from carrier operating funds.
- Principal and interest effects are tracked transaction-by-transaction in integer cents.
- Interest methodology is explicit, reproducible, and approved before production use.
- Ledger posting requires separation of duties.
- Supporting documents are required for maintenance disbursements.
- Closing produces a complete final accounting and enforces refund deadlines.
- Corrections use reversing transactions, never silent mutation.

## 2. Implemented permissions

| Operation | Permission |
|---|---|
| Record treasury rate | `escrow.post_draft` |
| Calculate interest | `escrow.post_draft` |
| Pay interest | `escrow.approve_disbursement` |
| Reconcile escrow/reserve balances | `escrow.reconcile` |
| Start account closing | `escrow.post_draft` |
| Process refund | `escrow.approve_disbursement` |
| Process maintenance disbursement | `escrow.approve_disbursement` |
| Reverse escrow transaction | `escrow.post_draft` |

Posting additionally requires a distinct preparer with `ledger.prepare`, a distinct poster with `ledger.post`, and neither may be the session user executing the disbursement action.

## 3. Account types and canon caution

The machine supports ledger mappings for:

- security escrow liability account `2100`;
- interest liability `2110`;
- maintenance reserve liability `2120`;
- tire reserve liability `2130`.

Current document canon says the program does not use a security escrow. Therefore a security-escrow account or contribution must be treated as a canon exception, not normal operations. Maintenance and tire reserves remain subject to counsel/accounting confirmation under the RR-026 matrix.

## 4. Interest workflow

### 4.1 Record treasury rate

Use `recordTreasuryRateAction` for the applicable rate effective date. Do not infer or backdate a rate without evidence. Preserve the source/evidence reference outside the transactional form if required by the accounting approval.

### 4.2 Calculate interest

Use `calculateEscrowInterestAction` for a defined period.

Implemented behavior uses exact daily principal balances and exact simple-interest cent calculation. Review:

- correct account and period;
- prior interest postings;
- daily balance continuity;
- calculated principal/interest split;
- audit event `escrow.interest_calculated`.

### 4.3 Pay interest

Use `payEscrowInterestAction` only after approval. This records an interest-payment transaction and posts ledger effects through the separation-of-duties journal path. Confirm open accounting period and correct liability/cash accounts before posting.

## 5. Reconciliation workflow

Use `reconcileEscrowAction` at least weekly during operations and before any refund/closing.

For the selected period and account scope, the implementation compares subledger principal and interest totals to ledger balances and writes reconciliation records:

- account-type principal control;
- interest control;
- status `matched` or `exception`.

Procedure:

1. Freeze or identify the transaction cutoff for the reconciliation period.
2. Run the reconciliation action.
3. If `matched`, retain reconciliation ids in the weekly evidence package.
4. If `exception`, stop disbursement/refund activity for the affected account, identify variance by transaction sequence and journal entry, create a corrective action, and reconcile again after correction.

## 6. Closing and refund workflow

### 6.1 Start closing

Use `closeEscrowAccountAction` when termination/closeout is authorized.

Implemented behavior:

- generates or reuses a final accounting document containing contractor, account type, termination date, balances, and complete transaction history;
- records internal refund target as termination date + 30 days;
- records applicable legal refund deadline as termination date + 45 days;
- sets account status `closing`, refund status `pending`, and stores the final accounting document id;
- audit-logs `escrow.closing_started`.

Do not treat the generated synthetic text artifact as a legally sufficient final accounting until counsel/accounting approve the production form.

### 6.2 Process refund

Use `processEscrowRefundAction` with amount, refund date, preparer user, and posting user.

Before processing:

- confirm closing is authorized;
- confirm the amount does not exceed principal;
- resolve any interest balance first or as required by the implemented control;
- verify the accounting period is open;
- verify preparer and poster identities/permissions.

Implemented behavior:

- rejects insufficient principal;
- inserts transaction type `refund` with negative principal effect;
- posts escrow journal through separation-of-duties controls;
- if remaining principal reaches zero while interest remains nonzero, redirects to `interest-payment-required`;
- when remaining principal reaches zero, generates final refund accounting, marks refund paid, closes account, and stores final document id;
- audit-logs `escrow.refund_recorded_synthetic`.

## 7. Maintenance disbursement workflow

Use `processMaintenanceDisbursementAction` only for account type `maintenance_reserve`.

Required controls:

- positive integer-cent amount;
- valid disbursement date;
- supporting document id;
- supporting document belongs to same contractor;
- malware scan status is `clean` or `not_required`;
- sufficient principal;
- valid 16–128 character idempotency key;
- distinct preparer and poster.

Implemented idempotency behavior:

- same source reference and identical payload is treated as duplicate retry;
- same source reference with different payload is an idempotency conflict;
- ledger posting source uniqueness conflicts are also surfaced as idempotency conflicts.

Never split a disbursement into multiple partial entries to evade review. If the supporting document is wrong or scan state is deficient, stop and correct the document workflow first.

## 8. Corrections and reversals

Use `reverseEscrowTransactionAction` for erroneous transactions.

Implemented constraints:

- reversal cannot already exist;
- reversal/correction transactions cannot themselves be reversed through the same path;
- reversal cannot drive principal or interest negative;
- interest payment reversals create reversing interest postings;
- journal reversals are posted for interest accrual, interest payment, refund, maintenance disbursement, authorized deduction, and withdrawal types;
- audit event `escrow.transaction_reversed` records before/after hashes.

After reversal, process the correct transaction as a new transaction with its own evidence and idempotency key.

## 9. Incident triggers

Open a high-priority exception and suspend affected reserve activity when any of the following occurs:

- principal or interest reconciliation exception;
- missing or misapplied contractor-owned funds;
- duplicate or conflicting disbursement idempotency key;
- refund beyond deadline;
- supporting-document ownership or malware-scan mismatch;
- negative principal/interest balance;
- security-escrow balance exists despite current no-security-escrow canon;
- ledger mapping or open accounting period missing.

## 10. Evidence package per account

Retain:

- account opening/authorization evidence;
- rate evidence and interest calculation periods;
- transaction sequence list with principal/interest effects;
- supporting disbursement document hashes;
- posting batch and journal ids;
- reconciliation record ids;
- closing/final accounting document hashes;
- refund deadline and payment evidence;
- reversal lineage and corrective-action references.
