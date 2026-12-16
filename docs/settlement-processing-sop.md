# Settlement Processing SOP — Weekly Cycle

**Status:** operator procedure — Phase-15 draft
**Audience:** settlement preparer, settlement approver, ledger poster (three different people)
**Boundary:** synthetic/pre-production only. This SOP authorizes nothing: no production settlement issuance, no contractor charging, no equipment-payment pass-through, no forfeiture enforcement. Those remain blocked by legal, accounting, security, and launch gates (see `docs/counsel-decision-matrix-rr026.md` and `docs/phase17-launch-spec.md`).
**Sources:** `docs/runbooks/settlement-operations.md` (control truth), `docs/operator-handbook.md` (operator doctrine), `lib/actions/settlements.ts` + `app/(authenticated)/settlements/` (machine behavior), `docs/fee-deduction-taxonomy.md` (line-type catalog).

## 0. Before you start — standing rules that outrank every step

1. **Three-person rule.** Preparer, approver, and poster must be three distinct people. If you cannot staff three, stop — settlement operations pause automatically. This is not a judgment call.
2. **A reconciliation difference stops the work.** Any unexplained difference is a stop-work exception under runbook §5. Never "figure it out later."
3. **Corrections reverse — never edit.** Posted financial history is immutable. The fix path is reversal-and-correction (step 9), never mutation.
4. **`[COUNSEL]` flags.** Steps touching deduction authority are marked `[COUNSEL]`. The documented-basis field you enter is not a formality: whether that deduction may ever be enforced against a real contractor depends on open counsel decisions in the counsel matrix. Operators never improvise basis text and never treat a machine-accepted basis as legal sufficiency.

## 1. Weekly cycle steps

### Step 1 — Confirm scope and cast

- **Screen/action:** none (roster check). Confirm you know who is preparer, approver, and poster this cycle, and that they are three different people with the implemented permissions (`settlement.draft` / `settlement.approve` / `settlement.post` — runbook §2).
- **Gate:** three-person rule. **Stop-work:** one person would hold two roles.

### Step 2 — Import or enter freight (preparer)

- **Screen/action:** `/settlements` → "create freight transaction" form (`createFreightTransactionAction`): contractor, optional contract instance, external record id, freight date, linehaul cents, accessorial cents, mileage, delivery-document date.
- **Control gating the step:** duplicate external record ids are rejected (`duplicate-freight` redirect); freight must reach `approved_for_settlement` before it can enter a draft.
- **Stop-work:** duplicate detection fires; any freight row arrives through an integration adapter with an unresolved reconciliation diff (runbook §3.2a — fuel-transaction election-linkage diff or settlement-import control-total mismatch); source control totals do not tie to the source system.

### Step 3 — Record source control totals (preparer)

- **Screen/action:** none in-system — record linehaul and accessorial control totals in the cycle evidence package.
- **Gate:** totals exist before drafting. **Stop-work:** you cannot state what the source totals are.

### Step 4 — Create the settlement draft (preparer)

- **Screen/action:** `/settlements` → "Create synthetic weekly settlement draft" form (`createSettlementDraftAction`): contractor, contract, period start/end, cent amounts + basis fields for any variable deduction, final-settlement checkbox if applicable.
- **Controls gating the step (machine-enforced):**
  - contractor compensation derives from linehaul × configured contractor percentage; accessorials pass through at 100% outside the percentage split — neither is operator-editable;
  - tractor-payment pass-through is exact whole-week amounts only; the machine fails closed without proration on insufficient unconsumed installments or funding-channel conflict;
  - every nonzero variable amount requires its basis field — the machine rejects missing basis (`deduction-basis-required`);
  - `payment_due_date` computes as latest delivery-document date + 15 days.
- **`[COUNSEL]` deduction-authority fields:** fuel administration, insurance, IFTA administration, supplemental insurance, other authorized deduction, maintenance reserve, tire reserve, adjustment credit/debit — each requires documented contractual/legal basis whose sufficiency is a counsel-matrix question, not an operator question. `[COUNSEL]` security escrow: the program canon says no security escrow is used; **any nonzero escrow contribution is a control exception** (machine/canon divergence) — stop, open corrective action, do not proceed.
- **Stop-work:** missing/implausible basis; freight not approved; whole-week installment failure; funding-channel conflict; unresolved legal/disclosure authorization state; negative settlement expected without explicit handling classification ready.

### Step 5 — Verify draft against sources (preparer, before approval request)

- **Screen/action:** `/settlements/[id]` draft detail — compare source control totals to statement totals; every line to its basis; ancillary charge links/cycle numbers; reserve accounts/amounts; tractor allocation intents to exact purchase-schedule installments.
- **Control:** the draft writes a `settlement_source_to_statement` reconciliation record — status must be `matched`; `exception` blocks normal processing.
- **Stop-work:** reconciliation `exception`; any line without defensible basis; waterfall order unexpected (computation order is fixed: revenue → compensation → deductions → adjustments — see `docs/fee-deduction-taxonomy.md`; operators never reorder).

### Step 6 — Approve (approver — a different person)

- **Screen/action:** `/settlements` row action **Approve** (`approveSettlementAction`), selecting negative-handling classification when the net is negative (`carrier_receivable` or `deduct_future_settlement`).
- **Controls:** independent review required; machine transitions to `approved`, records `approved_by`/`approved_at`, audit-logs `settlement.approved`.
- **Stop-work:** purchase-credit forfeiture line present in a non-final settlement; any missing deduction basis; unresolved pass-through legal/disclosure state; negative settlement without explicit handling. `[COUNSEL]` forfeiture lines are information, never money — they never reduce cash, escrow, or reserve refunds, and whether forfeiture is ever enforceable is open counsel question CDM-001.

### Step 7 — Post to ledger (poster — a third person)

- **Screen/action:** `/settlements` row action **Post ledger** (`postSettlementAction`) — only for `approved` statements with no existing journal entry.
- **Machine fail-closed requirements:** Truck Provider legal entity exists; period end in open accounting period; at most one tractor line with machine-readable schedule linkage; schedule active; legal characterization `purchase_option_lease_approved`/`secured_financing_approved`; financing disclosure counsel-approved; payment continuation permitted; pass-through election continuously effective for the period; no unreconciled purchase-payment events.
- **Stop-work:** any fail-closed rejection — do not retry with modified inputs to route around it; escalate as a control exception.

### Step 8 — File the evidence package (preparer)

- **Content:** freight source records + external ids; control totals + reconciliation record id; draft calculation audit hash; approval actor/timestamp; posting batch + journal ids; line ids + contractual bases; purchase installment allocation intents/payment events; reserve transaction ids; exception references. Full list: runbook §6.

### Step 9 — Corrections (any cycle, when needed)

- **Screen/action:** `/settlements` row action **Reverse** (`reverseSettlementAction`) with reason — then create a corrected draft through the normal sequence (steps 4–8), linked to the original.
- **Controls:** reversal journals in open period; ancillary charges return to `authorized`/cancelled/quarantined; freight returns to `approved_for_settlement`; original becomes `corrected`; audit `settlement.reversed_corrected`.
- **Stop-work:** never edit or delete posted lines; never reverse without a written reason.

## 2. Final settlements — additional rules

Final termination settlements may display a noncash `purchase_credit_forfeiture` line. Verify it reconciles exactly to the purchase-credit projection/open accrual; verify it does not reduce settlement net, escrow, or reserve refunds. Final settlement execution itself remains blocked pending CDM-001 `[COUNSEL]`.

## 3. Escalation

Stop-work exceptions escalate per `docs/operator-handbook.md` escalation contacts-as-roles and `docs/incident-response-runbook.md` where the exception indicates a system integrity or evidence-preservation concern. If the corrective role is unstaffed, operations pause — that is the designed outcome.
