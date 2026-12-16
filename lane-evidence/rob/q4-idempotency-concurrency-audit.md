# ROB — Q4 idempotency/concurrency coverage audit

Verifier: cumbersome-fluorine (Rob)
Subject: `devin/phase11-ancillary-election-consent` @ `a48b6cf`
Method: enumerated all ~120 exported `lib/actions/*Action` mutations; classified
each as (a) keyed dedup, (b) natural-unique + conflict mapping, (c) row-lock +
conditional write, (d) uncovered. Deep-read every consequential (financial /
ledger / workflow-state) path.

## Reference standard (verified fully covered)

`recordPurchasePayment` (`lib/lifecycle/purchase-payments.ts:67-137`) —
canonical input validation, `for update of ps` schedule lock, idempotency-key
replay detect with exact-vs-conflict discrimination (`samePayment`), 23505 →
`payment_conflict_rejected` evidence path. Same caliber: `processMaintenance
DisbursementAction` (escrow.ts:436-503 — account `for update` + caller
idempotencyKey→source_reference + `posting_batches_source_unique` mapping),
`processEscrowRefundAction` (escrow.ts:377-434 — account `for update`),
document-upload identity-scope idempotency (0141-0143), freight transactions
(provider/external_record_id unique + dup-catch), settlement drafts
(prior-open check + `-reissue-N` derivation + freight `for update`),
treasury rates (source_record_identifier unique + dup-catch), escrow period
overlap exclusion (0003), append-only trigger on escrow_transactions, auth
control-plane idempotency columns (0225), signature webhook dedup,
datatruck-import dedup, integration `executeIdempotentIntegrationOperation`
(runExclusive + requestHash conflict).

## Findings

### I-1 (medium) — `payEscrowInterestAction`: no lock, no key, non-atomic balance check
`lib/actions/escrow.ts:240-275`. Sibling disbursement/refund actions take
`select … from escrow_accounts … for update` and accept an idempotency key;
this action does neither. The accrued-interest check (:253) and per-period
paid-sum check (:255-262) are non-atomic — two concurrent payments both pass
and `escrow_interest_postings` accrues paid > accrued (overdraft). Sequence
allocation `max(sequence_number)+1` (:263) races concurrent writers; the
`unique(escrow_account_id, sequence_number)` constraint preserves ledger
consistency but the loser gets a raw 23505 — no catch at all in this action.
Fix shape: same `for update` on escrow_accounts + posting-source dedup as the
disbursement path.

### I-2 (medium-low) — `calculateEscrowInterestAction`: unlocked period insert + seq alloc
`escrow.ts:180-238`. No account lock; two concurrent calcs for the same period
are stopped by the overlap-exclusion, but two calcs for *disjoint* periods on
the same account race `max(seq)+1` (:216) → raw 23505 (catch maps only
'overlapping escrow interest period'). Account `for update` closes it.

### I-3 (medium) — `assignEquipmentAction`: duplicate active assignment race
`lib/actions/master-data.ts:77-89`. `insert into equipment_assignments`
guards only contractor status (`where exists(…)`), with **no** `and not
exists(active assignment for this unit)` — `equipment_assignments` has no
unique constraint (0001:355). The companion `update equipment_units set
status='assigned' where id=$1 and organization_id=$2` (:88) lacks a
`status='available'` precondition and takes no lock. Two concurrent assigns →
two active assignment rows for one unit, both flips succeed.

### I-4 (medium-low) — `submitLaunchGateApprovalAction`: dup approvals + status downgrade race
`lib/actions/launch-gates.ts:35-42`. No dedup on (gate, approver_role,
approver_user_id) → double-submit writes a second identical approval row plus
duplicate `workflow_instances`/`workflow_events`/audit rows (:45-56). The gate
status update `update launch_gates set status=$1 … where id` (:42) is
unconditional — a conditional-conditions approval arriving after full approval
regresses status to `approved_with_conditions`/`evidence_submitted`.

### I-5 (low) — `recordTitleTransferEventAction`: undeduped event + unconditional status
`lib/actions/lifecycle.ts:321-329`. `insert into title_transfer_events` appends
on every submit; `update purchase_schedules set title_transfer_status=$3` has
no state predicate — a stale event (e.g. documentation_started after
completed) regresses `title_transfer_status`.

### I-6 (low) — `submitContractorApplicationAction`: count+1 number race, no contractor dedup
`lib/actions/lifecycle.ts:37-42`. `SYN-APP-${count(*)+1}` application_number is
a max+1 allocation with no lock/unique → duplicate numbers under concurrency.
No natural-key check on contractor (email) → double-submit creates duplicate
contractor + application rows.

### I-7 (low) — `reviewContractorApplicationAction`: no status precondition
`lib/actions/lifecycle.ts:54-62`. `update contractor_applications set
status=$3` unconditional; 'approved'/'onboarding' re-runs re-insert the
onboarding-task batch (:60+) → duplicate tasks on double-submit/race.

### I-8 (info) — admin update class: `where org+id` without predicates
`performance-operations.ts` (:28,:55,:80,:105), `performance-analytics.ts`
(:22,:42), `performance.ts` (:82,:143), `governance.ts` (:87,:137),
`supplemental.ts` (:84,:107), `financial-scenarios.ts` (:27),
`decisions.ts` (:31) — all update with `organization_id`+`id` scope but no
current-status predicate or optimistic version → last-writer-wins lost
updates. Plausibly accepted for the single-admin synthetic domain; registered
as a class for adjudication, not per-site defects.

## Bottom line

The hardening lineage covered the money-movement spine correctly (payments,
disbursements, refunds, uploads, settlement draft, freight, auth/webhook
control plane). The residual gap is a *consistent-inconsistency*: the escrow
interest-pay/calc actions predate the account-lock+key pattern used by their
siblings, and a cluster of lifecycle/admin actions assign state or allocate
identifiers without preconditions or locks. No finding is a silent
corruption path today — `unique` constraints and the append-only trigger keep
the ledger consistent — but I-1's overdraft window and I-3's duplicate
assignment are real semantic races worth scheduling fixes for.
