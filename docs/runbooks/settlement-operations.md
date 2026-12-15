# Runbook: Settlement Operations

Status: Phase-15 operations draft  
Scope: synthetic/pre-production settlement operations in `app/(authenticated)/settlements` and `lib/actions/settlements.ts`  
Boundary: this runbook documents implemented controls. It does not authorize production settlement issuance, contractor charging, equipment-payment pass-through, or forfeiture enforcement. Those remain blocked by legal, accounting, security, and launch gates.

## 1. Control objectives

- Freight source totals must reconcile exactly to settlement source totals.
- Every variable deduction requires a documented contractual or legal basis.
- Accessorials pass through outside the contractor percentage split.
- Equipment-payment pass-through is exact, continuous, machine-linked, and fails closed when legal/disclosure authorization is unresolved.
- Separate people prepare, approve, and post settlement and ledger activity.
- Negative settlements require explicit handling classification.
- Corrections preserve the original record and use reversal/correction artifacts rather than mutation.
- Final settlements may display noncash purchase-credit forfeiture, but that line must never reduce cash settlement, escrow, or reserve refunds.

## 2. Roles and implemented permissions

| Operation | Implemented permission |
|---|---|
| Import/create synthetic freight transaction | `settlement.import` |
| Create settlement draft | `settlement.draft` |
| Approve settlement | `settlement.approve` |
| Correct/reverse settlement | `settlement.correct` |
| Post approved settlement | `settlement.post` |
| Pass-through correction approvals | event-specific correction permissions through `correctionApprovalPermission` |

Do not combine preparer, approver, and poster duties in one operator for real funds. The implemented posting path also carries distinct `prepared_by` and `approved_by` fields on posting batches.

## 3. Weekly operating sequence

### 3.1 Prepare source data

1. Confirm the contractor, contract instance, settlement period, and equipment/program election.
2. Import or enter freight using `createFreightTransactionAction` with contractor id, optional contract instance id, external record id, freight date, linehaul cents, accessorial cents, mileage, and delivery-document date.
3. Reject duplicate external records. The implemented duplicate-key path redirects to `duplicate-freight`.
4. Confirm freight rows are `approved_for_settlement` before drafting.
5. Record source control totals for linehaul and accessorials.

### 3.2 Create the draft

Use `createSettlementDraftAction` only after validating:

- contractor and contract instance are correct UUIDs;
- period end is not before period start;
- freight is approved for settlement;
- exact whole-week purchase installments are available if tractor-payment pass-through is requested;
- ancillary charges are authorized and tied to active elections;
- every deduction basis field is complete and defensible.

Implemented calculation behavior:

- contractor compensation derives from linehaul and configured contractor percentage;
- accessorial pass-through is not percentage-reduced;
- manual fuel administration, insurance, IFTA administration, supplemental insurance, authorized deduction, maintenance reserve, tire reserve, escrow contribution, adjustment credit, and adjustment debit entries require documented basis where applicable;
- tractor payments are exact whole-week amounts and fail closed without proration if the net would be insufficient;
- direct-payment activity on the earliest unpaid installment creates a funding-channel conflict requiring reconciliation before settlement pass-through;
- `payment_due_date` is computed as latest delivery-document date plus 15 days.

Current canon caution: the settlement calculator still exposes an `escrow_contribution` line type even though current document canon says the program does not use a security escrow. Treat any nonzero security-escrow contribution as a control exception, open a corrective action, and do not proceed until the machine/document divergence is dispositioned.

### 3.3 Validate draft before approval

Before approval, compare:

- source linehaul/accessorial control totals to statement totals;
- every settlement line to its contractual basis;
- ancillary charge links and cycle numbers;
- reserve contribution accounts and amounts;
- tractor allocation intents to exact purchase-schedule installments;
- negative settlement amount and required `negative_handling` classification.

The draft path writes a `settlement_source_to_statement` reconciliation record. Status must be `matched`; an `exception` blocks normal processing.

### 3.4 Approve

Use `approveSettlementAction` only after independent review.

Implemented behavior:

- transitions statement to `approved`;
- records `approved_by`/`approved_at`;
- stores negative handling classification when supplied;
- audit-logs `settlement.approved`.

Do not approve if a purchase-credit forfeiture line is present in a non-final settlement, if any deduction basis is missing, or if the pass-through legal/disclosure state is unresolved.

### 3.5 Post

Use `postSettlementAction` only for a statement in `approved` status with no existing journal entry.

Implemented fail-closed requirements include:

- Truck Provider legal entity exists;
- the settlement period end falls in an open accounting period;
- at most one tractor-payment line exists;
- tractor lines carry machine-readable purchase-schedule linkage;
- purchase schedule is active;
- legal characterization is `purchase_option_lease_approved` or `secured_financing_approved`;
- financing disclosure status is `management_counsel_approved` or `independent_counsel_approved`;
- contractor payment continuation is permitted;
- settlement pass-through election is continuously effective for the settlement period;
- there are no unreconciled purchase-payment events.

Posting creates posting batches/journal entries, marks freight as `settled`, marks ancillary charge events `settled`, and audit-logs the posting.

### 3.6 Reverse or correct

Use `reverseSettlementAction` when an approved/posted settlement must be corrected. Do not edit posted lines in place.

Implemented reversal behavior includes:

- reversal journal entries in an open accounting period;
- reversal of equipment-financing payment journals and purchase-credit resolution effects where applicable;
- ancillary charges return to `authorized` or are cancelled/quarantined when consent evidence is deficient;
- freight returns to `approved_for_settlement` unless superseded;
- reserve contribution corrections are inserted as reversing escrow transactions;
- original statement becomes `corrected`;
- audit event `settlement.reversed_corrected` records reversal references and reason.

After reversal, create a corrected draft through the normal draft/approve/post sequence and link the reason/evidence to the original settlement.

## 4. Final settlement handling

When `finalSettlement` is selected, the draft path looks for active purchase schedules and open purchase-credit accruals. Unless a valid direct-payment continuation election applies, it inserts a contractor-visible `purchase_credit_forfeiture` line.

Control requirements:

- the line is informational/noncash and must not reduce settlement net;
- it must never reduce escrow or reserve refunds;
- the exact dollar amount must reconcile to the purchase-credit projection/open accrual;
- final settlement execution remains blocked pending counsel decision CDM-001 in `docs/counsel-decision-matrix-rr026.md`.

## 5. Exception handling

Stop the cycle and open a corrective action if any of these occur:

- reconciliation status `exception`;
- duplicate freight or settlement source reference;
- missing deduction basis;
- funding-channel conflict on a purchase installment;
- insufficient unconsumed whole-week installments;
- legal/disclosure authorization failure;
- negative settlement without explicit handling;
- unauthorized ancillary election or quarantined consent evidence;
- any nonzero security-escrow deduction;
- unexplained ledger/settlement/reserve mismatch.

## 6. Evidence package per cycle

Retain or reference:

- freight source records and external ids;
- source control totals and reconciliation record id;
- draft calculation audit hash;
- approval actor/timestamp;
- posting batch and journal entry ids;
- settlement line ids and contractual bases;
- purchase installment allocation intents/payment events;
- reserve transaction ids;
- reversal/correction lineage where applicable;
- dispute or exception references.

## 7. Production prohibition

This workflow is synthetic. Do not use it for real contractors or real funds until launch-gate approvals exist for legal characterization, classification, Equipment Group independence, escrow/reserve accounting, security, infrastructure, integrations, contractor communications, and management go/no-go.
