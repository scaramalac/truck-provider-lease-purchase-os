# Settlement, Ledger, Escrow, and Reserve Accounting

## Scope

This module implements synthetic-only settlement, ledger, escrow, and reserve accounting for the Lease-Purchase OS. It does not move real funds, initiate bank payments, activate contractor enrollment, or represent production legal compliance.

## Settlement controls

- Freight source rows are provider/external-record/revision unique per contractor and organization.
- Settlement drafts aggregate only approved, unallocated freight in the selected period.
- Contract instances must reference an exact configured program option.
- Contractor percentage applies to linehaul only; documented customer-billed accessorials pass through at 100%.
- Tractor payments, trailer rent, IRP, and ELD amounts derive from contract/configuration terms.
- Variable fuel, insurance, IFTA administration, supplemental insurance, other deduction, reserve, escrow, credit, and debit amounts require positive integer-cent input and explicit documented contractual or legal basis.
- Database constraints require negative amounts and a documented basis for deduction/reserve lines.
- Source-reference uniqueness prevents duplicate settlement and deduction postings.
- Approved synthetic Datatruck freight CSV rows materialize into settlement staging with exact control totals, duplicate/replay protection, contractor/contract ownership validation, and correction-revision voiding of unsettled superseded rows.
- Draft creation writes source-to-statement control-total reconciliation records.
- Negative settlements require an explicit handling method before approval.
- Settlement preparation, approval, and posting require distinct users.
- Posting uses the database `post_journal_entry` function with an approved posting batch.
- Posted journal entries must balance and cannot be silently mutated.
- Corrections use linked reversal entries; original entries remain preserved.
- Payment due dates are calculated as fifteen days after delivery-document submission or period end when no submission date exists.

## Ledger mapping

Synthetic settlement postings use these seeded accounts:

- `5000` Contractor compensation expense.
- `2000` Contractor settlement payable.
- `1100` Contractor receivable for negative settlements.
- `2100` Security escrow principal liability.
- `2120` Maintenance reserve liability.
- `2130` Tire reserve liability.
- `2200` Contractor deductions clearing.
- `2210` Supplemental insurance clearing pending insurer-approved allocation.
- `4100` IFTA commercial administration revenue; government pass-through amounts remain excluded.

Authoritative amounts are integer cents. Percentage compensation uses exact integer arithmetic with a single half-up rounding step. The general-ledger CSV export is permission-controlled and neutralizes spreadsheet formulas.

## Escrow and reserves

Escrow principal, interest payable, and interest paid are separately derived from append-only transaction effects. Contractor-owned principal is a liability and is not carrier revenue.

Implemented transaction types include deposits, settlement contributions, authorized disbursements, refunds, interest accruals/payments, adjustments, corrections, and reversal-linked corrections. Sequence numbers are unique per account/date, and database triggers validate transaction-sign rules.

## Treasury-based interest evidence

Treasury rate records require auction date, security term, yield, source record identifier, official treasury.gov URL, and retrieval date. Development rows are explicitly synthetic. Production methodology remains provisional and counsel-gated.

Escrow reconciliation compares inclusive-period append-only principal/interest subledger control totals with posted and reversal-marked liability general-ledger balances, because reversal-marked original entries remain part of the immutable ledger while linked correction entries reverse them. Security escrow uses `2100`, maintenance reserves use `2120`, tire reserves use `2130`, and interest payable uses `2110`. The control can run globally across those reserve accounts or scoped to one individual account/contractor; account-scoped controls use contractor-attributed journal lines. Variances create exception records and are never silently plugged. Synthetic interest accruals, interest payments, and principal refunds require distinct preparer, approver, and poster identities before balanced journals are posted through the database posting function.

Interest calculation uses:

- daily closing principal;
- simple interest;
- actual/actual leap-year-aware denominators;
- exact rational arithmetic;
- no arbitrary permanent hard-coded rate;
- one final half-up cent rounding.

Overlapping interest periods are rejected. Accruals are linked to rate evidence, calculation evidence, daily balance rows, and interest posting rows.

## Refund workflow

Termination starts a closing workflow using the original termination date. The internal target is 30 days and the federal 45-day deadline is separately stored where applicable. Administrative edits do not extend either deadline. Refund transactions cannot exceed available contractor principal. A final principal refund cannot close an account while interest payable remains nonzero, so accrued contractor-owned interest cannot be stranded without payment or correction. Account closure and refund status are derived after synthetic refund recording. Termination closing creates a confidential synthetic accounting document; a full refund regenerates final accounting including the complete transaction history.

## Known limits

- No real banking, ACH, escrow custody, or production money movement exists.
- Interest methodology is provisional pending licensed counsel approval.
- Treasury rates are manually entered evidence records in this phase; automated official retrieval is not yet implemented.
- Settlement statement presentation and contractor dispute workflows require continued UI hardening before production pilot use.
