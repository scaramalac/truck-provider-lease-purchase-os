# Settlement Processing SOP — Weekly Cycle

Status: operator-facing standard operating procedure, synthetic/pre-production only
Sources: `docs/runbooks/settlement-operations.md` (authoritative control detail), `docs/operator-handbook.md` §3 (plain-language rhythm), `lib/actions/settlements.ts` + `lib/settlements.ts` (verified machine behavior), `docs/fee-deduction-taxonomy.md` (line-type catalog)
Boundary: this SOP documents the implemented synthetic system. Nothing in it authorizes production settlement issuance, real contractor charging, real funds movement, equipment-payment pass-through enforcement, or forfeiture enforcement. Those remain blocked pending the counsel decisions and launch gates referenced below.

## How to use this document

Each numbered step is one operator action. For every step: the exact screen or action, the control that gates it, and the stop-work conditions that forbid proceeding. If a stop-work condition is hit, the cycle stops — there is no operator discretion to continue. Escalation roles are in `docs/operator-handbook.md` §8.

The three-person rule outranks every step below: the preparer, approver, and poster must be three distinct people. If you cannot staff three distinct people, settlement operations stop automatically (operator handbook rule 1).

---

## Phase A — source data preparation (early week)

**A1. Open the settlement workspace.**
Screen: `/settlements`.
Control: access requires an active management session; write actions require the per-operation permissions in runbook §2.
Stop-work: you are asked to use another person's session or shared credentials — never proceed; shared sessions destroy the three-person control.

**A2. Confirm the contractor, contract instance, settlement period, and equipment/program election for this cycle.**
Screen: `/settlements` creation form (contractor/contract selects).
Control: contractor and contract instance must be correct UUIDs; period end must not be before period start (machine-validated in `createSettlementDraftAction`).
Stop-work: any uncertainty about contractor identity or period — resolve before any entry, not after.

**A3. Enter the week's freight records.**
Screen/action: `createFreightTransactionAction` on `/settlements` — contractor, optional contract instance, external record id, freight date, linehaul cents, accessorial cents, mileage, delivery-document date. All fields required as marked.
Control: duplicate external record ids are rejected by the machine (`duplicate-freight` redirect).
Stop-work: a duplicate rejection occurs. Do not force the record in or alter the external id to bypass the rejection — investigate why the duplicate exists first.

**A4. Confirm freight rows reach `approved_for_settlement` before drafting.**
Control: the draft path validates freight status; unapproved freight cannot enter a draft.
Stop-work: freight stuck in a non-approved state with no explanation.

**A5. Record source control totals.**
Write down total linehaul and total accessorials before drafting. These are compared against statement totals at step B3 — the comparison is mandatory, not optional.

**A6. Integration check — only if freight, fuel, or settlement data arrived through an integration adapter.**
Control: fuel-deduction election linkage is checked unconditionally — every derived fuel transaction must reconcile to exactly one signed affirmative election at the exact contractor/service grain with exact amount equality. Settlement-import control totals reconcile as explicit diffs. Reconciliation is read-only; it never auto-corrects.
Stop-work: ANY unresolved reconciliation diff — missing linkage, amount mismatch, control-total mismatch, malformed rows. This is a stop-work exception under runbook §5, not a warning. Do not draft from diff-producing data until the diff cause is identified and dispositioned.

## Phase B — draft creation and validation (mid week)

**B1. Create the settlement draft.**
Screen/action: `createSettlementDraftAction` on `/settlements`.
Controls verified before drafting (runbook §3.2): correct UUIDs; valid period; freight approved; exact whole-week purchase installments available if tractor-payment pass-through is requested; ancillary charges authorized and tied to active elections; every deduction basis field complete.
Machine behavior you will see: contractor compensation derives from linehaul × configured percentage; accessorials pass through at 100% outside the percentage split; tractor payments are exact whole-week amounts with no proration; `payment_due_date` computes as latest delivery-document date + 15 days.
Stop-work: insufficient unconsumed whole-week installments; a funding-channel conflict on the earliest unpaid installment (direct-payment activity requiring reconciliation first).

**B2. [COUNSEL] Verify every deduction line has documented contractual or legal basis.**
Screen: draft line review on `/settlements` detail.
Control: the machine trigger enforces negative amounts and documented-basis presence on deduction/reserve/forfeiture lines, but the *defensibility* of the basis text is an operational review, not a machine check. The contractual authority for each line type is cataloged in `docs/fee-deduction-taxonomy.md` (TP-LP citations per line).
[COUNSEL] flag: deduction authority is a counsel-decision area (CDM linkage per line in the taxonomy). If any line's authority is uncertain — including whether a charge type is permitted at all under open counsel questions — stop and escalate; do not treat machine acceptance as legal approval.
Stop-work: any deduction without documented basis; any deduction whose basis you cannot defend line-by-line.

**B3. Compare the draft against source control totals.**
Control: the draft path writes a `settlement_source_to_statement` reconciliation record; approval requires every linked reconciliation row in `matched` or `approved_exception` status. Rows in `open` or `exception` hard-block approval — this is adjudicated doctrine and machine-enforced in `approveSettlementAction` (CTO settlement-approval adjudication 2026-12-16).
Stop-work: any reconciliation row in `open` or `exception` that has not been dispositioned. Disposition path: an authorized reviewer moves `exception` → `approved_exception` with a mandatory written reason; the row then carries human attribution (`approved_by`) and is the ONLY legitimate override lane. Never proceed past an undispositioned exception. Also stop on any discrepancy versus your handwritten control totals from step A5 even if the machine record says matched — investigate before proceeding.

**B4. Check reserve and escrow lines.**
Control: maintenance/tire reserve contributions post to contractor-owned liability accounts (never carrier revenue — taxonomy §2.2).
Stop-work — security-escrow canon control: the program does not use a security escrow. The settlement calculator and database now fail closed against new security-escrow deduction typing; historical pre-migration rows are retained only as immutable `legacy_security_escrow_contribution` evidence and must never be treated as an operational deduction authority. Any attempted new security-escrow deduction or unexplained legacy row is a control exception requiring corrective-action disposition before proceeding (runbook §3.2).

**B5. Ancillary charge verification. [COUNSEL]**
Control: ancillary charges must tie to active affirmative elections; the machine links every `ancillary_service_charge` line to a charge event.
[COUNSEL] flag: elective-service deduction authority ties to CDM-007 (anti-preselection). Never elect on a contractor's behalf or backfill election evidence.
Stop-work: ancillary charge without active election; quarantined consent evidence.

**B6. Negative settlement classification.**
Control: if net settlement is negative, approval requires explicit `negativeHandling` classification — `carrier_receivable` or `deduct_future_settlement` (machine-enforced at approval: `negative-handling-required` redirect otherwise).
Stop-work: negative settlement with no defensible classification rationale.

**B7. Final-settlement forfeiture line — information only. [COUNSEL]**
Control: when `finalSettlement` is selected, a contractor-visible `purchase_credit_forfeiture` line may appear. It is informational/noncash: it must never reduce cash settlement, escrow, or reserve refunds, and its amount must reconcile exactly to the purchase-credit projection.
[COUNSEL] flag: forfeiture enforceability is CDM-001 — the top open counsel question in the program (FMCSA equity capture). Operators never act on forfeiture lines as money.
Stop-work: forfeiture line that reduces any cash amount; forfeiture amount that does not reconcile exactly.

## Phase C — approval (late week, second person)

**C1. Independent review then approve.**
Screen/action: `approveSettlementAction` on `/settlements` — approve button with negative-handling select where applicable.
Control: the approver must be a different person than the preparer; machine records `approved_by`/`approved_at` and audit-logs `settlement.approved`.
The approver personally verifies: every line has a basis; no unresolved legal/disclosure state; negative settlements carry explicit classification; every reconciliation record is `matched` or carries a reasoned, attributed `approved_exception` disposition (review the disposition reason — a rubber-stamped exception is not a disposition).
Stop-work: purchase-credit forfeiture line present in a non-final settlement; any missing deduction basis; unresolved pass-through legal/disclosure state.

## Phase D — posting (third person)

**D1. Post the approved settlement.**
Screen/action: `postSettlementAction` on `/settlements` — "Post ledger" button, visible only for `approved` statements with no existing journal entry.
Control — the machine fails closed on every one of these (verified in posting code, runbook §3.5):
- Truck Provider legal entity must exist;
- settlement period end must fall in an open accounting period;
- at most one tractor-payment line, with machine-readable purchase-schedule linkage;
- purchase schedule active;
- legal characterization `purchase_option_lease_approved` or `secured_financing_approved`;
- financing disclosure status `management_counsel_approved` or `independent_counsel_approved`;
- contractor payment continuation permitted;
- settlement pass-through election continuously effective for the period;
- no unreconciled purchase-payment events.
Machine effects: posting batches/journal entries created; freight marked `settled`; ancillary events marked `settled`; audit log written.
Stop-work: any posting failure. These failures are protections — never look for a workaround, never edit data to make a failure disappear.

## Phase E — corrections (any time, as needed)

**E1. Reverse, never edit.**
Screen/action: `reverseSettlementAction` on `/settlements` — reversal reason required, confirm-submit.
Control: reversal creates reversal journal entries in an open accounting period; original ledger history remains immutable; ancillary charges return to `authorized` or are cancelled/quarantined when consent evidence is deficient; freight returns to `approved_for_settlement`; original statement becomes `corrected`; audit event `settlement.reversed_corrected` records lineage and reason.
Prohibition: editing or deleting posted financial records is prohibited absolutely (operator handbook rule 3).
After reversal: create the corrected settlement through the normal draft/approve/post sequence (phases B–D), linking reason/evidence to the original.

**E2. Void pre-posting settlements, never abandon them.**
Screen/action: `voidSettlementAction` on `/settlements` — void reason required, confirm-submit, `settlement.correct` authority; available while a settlement is `draft`, `pending_review`, or `approved` and has no posted journal (`journal_entry_id IS NULL`).
Control: protected-floor deferral facts persist at draft time as intent records with full lineage, but they are economically inert until the origin settlement posts — the open-balances view admits only posted-origin deferrals, and recoupment ledger events are written exactly once inside the posting transaction, reconstructed from the persisted recoupment settlement lines with `:posting-activation` source references. Abandoning or superseding a draft without voiding leaves the period occupied (overlapping periods are prohibited) and strands freight and ancillary linkage. Voiding cancels every deferral the draft originated exactly at its outstanding balance (`deferral_cancellation`), releases freight rows back to their pre-settlement selectable state with linkage nulled, unwinds ancillary charge events to their pre-draft state, and marks the statement `void` so the period becomes reusable for reissue. Lines and reconciliation rows stay immutable as evidence — nothing is deleted.
Ordering: overlapping settlement periods for the same contractor are prohibited while any overlapping statement is active. To reissue a corrected period, void the defective draft first, then create the replacement draft for the same period.
Stop-work: void blocked because an originated deferral already has unreversed recoupment events from later posted settlements — correct those settlements first, in reverse chronological order.

**E3. Protected-floor deferral disputes freeze collection, never edit history.**
Action: `transitionFloorDeferralDisputeAction` (management correction permission) — target status and documented reason required.
Control: dispute state is append-only lifecycle evidence, never a column edit. Recording `disputed_frozen` evidence freezes the deferral immediately: the database rejects every later recoupment against it while the dispute is pending, and the open-balance view derives the frozen state for management and contractor visibility. When the dispute process concludes, recording `finally_determined` ends the freeze and is terminal — no further transitions are possible. The lawful chain is exactly `not_disputed → disputed_frozen → finally_determined`; every other transition fails closed.
Stop-work: any recoupment attempt against a frozen deferral; any dispute transition without documented evidence.


## Phase F — evidence filing (every cycle)

**F1. File the cycle evidence package.**
Required contents (runbook §6): freight source records and external ids; source control totals and reconciliation record id; draft calculation audit hash; approval actor/timestamp; posting batch and journal entry ids; settlement line ids and contractual bases; purchase installment allocation intents/payment events; reserve transaction ids; reversal/correction lineage where applicable; dispute or exception references.

## Master stop-work list (any step, any time)

Stop the cycle and open a corrective action if any of these occur (runbook §5, verbatim):

- reconciliation status `exception`
- duplicate freight or settlement source reference
- missing deduction basis
- funding-channel conflict on a purchase installment
- insufficient unconsumed whole-week installments
- legal/disclosure authorization failure
- negative settlement without explicit handling
- unauthorized ancillary election or quarantined consent evidence
- unresolved integration reconciliation diff (fuel linkage or import control totals)
- any nonzero security-escrow deduction
- unexplained ledger/settlement/reserve mismatch

## Production prohibition

This workflow is synthetic. Do not use it for real contractors or real funds until launch-gate approvals exist for legal characterization, classification, Equipment Group independence, escrow/reserve accounting, security, infrastructure, integrations, contractor communications, and management go/no-go (runbook §7).
