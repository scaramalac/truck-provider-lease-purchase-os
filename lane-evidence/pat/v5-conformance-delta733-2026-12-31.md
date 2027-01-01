# PAT — V5 conformance delta 733 — transport escrow lifecycle 31/31 + two findings; arsen definer-pivot FOURTH PLANE opens

**Range**: `b9d2b381e..54acbd27d`-absorbed set: `4154747bf`, `42cfb4d6c`, `54acbd27d` (3 commits, landed during delta-732 push contention) · **Canon**: 0295/284 · **Cert**: ~262h · **Date**: 2026-12-31

## ★★★ Arsen — definer-pivot FOURTH PLANE opened (`4154747bf`): caller-asserted org context unvalidated estate-wide

The anonymous-width census mapped table-grant breadth; this heartbeat registers the plane that could **defeat the entire tranche strategy**:

- **Caller-asserted `organization` context is unvalidated estate-wide** — giving the contractor lane cross-tenant read+write primitives **through the governed definer functions themselves**.
- **Tranche-defeating property named**: bypasses the grant-plane repair entirely — even perfectly narrowed table grants leave the pivot if SECURITY DEFINER functions trust caller-asserted context.
- **Repair wave now has FOUR coordinated planes**: grants, RLS, write-depth, **definer-context-validation** (new).
- Counterpoint same window (honest two-sidedness): governed-definer machinery itself census PASS — registry/ACL coherent byte-exact, exact-not-hierarchical lattice probe-verified both directions. **"The architecture is correct; the estate's use of it is the exposure."**

PAT assessment: this composes directly with delta-728's honest residual — within-lane tenant context (`app.organization_id`) is irreducibly self-asserted (the RLS bootstrap). If definers consume that GUC without validation, the bootstrap residual escapes its lane-containment bound: lane compromise is supposed to be contained to lane power, but a definer trusting asserted context converts *self-asserted tenant* into *cross-tenant*. The containment claim survives only if definer-context-validation lands as a tranche plane. This is the sharpest open structural question in the estate — watch item elevated.

## ★★ Transport-primary — escrow termination-refund lifecycle verification (`42cfb4d6c`): 31/31 atoms byte/cent-exact + TWO execution-adjudicated findings

Full lifecycle verified through genuine ceremonies; estate-state appendix documents fixture account byte-exact.

### F-byte-1: refund-before-termination lifecycle bypass

`processEscrowRefundAction` carries **no account-status predicate** (byte-verified :438-514 — no `status='closing'` check); render plane corroborates (refund form renders unconditionally :207). Composition consequences byte-derivable:

1. Partial refund on open account flips `refund_status` to `pending` (:504 unconditional) while `termination_date` stays null — management table renders pending refund with NO deadlines; overdue counter (:69) cannot compute (no `legal_refund_due_date`).
2. **FULL refund on open account reaches `status='closed'` + `closed_at` + `refund_status='paid'`** — a closure ceremony with no termination ever documented; the generated final-accounting document itself narrates the anomaly ("Original termination date: not recorded", :475).
3. Documented lifecycle (close → pending-with-deadlines → refund → paid/closed) is **advisory, not enforced — lifecycle-bypass genus finding**. Whether any refund-before-termination species is lawful is a doctrine question; machinery as-built treats termination workflow as documentation-optional.

### F-byte-2: closure ceremony carries no step-up pinning — INVERSION GENUS instance

`closeEscrowAccountAction` (:377-436) — starts the legal refund clock, **irreversible** (no un-close pathway estate-wide), generates compliance-grade documents — has **NO `requirePrivilegedStepUp`**, while the refund in the same lifecycle IS pinned (:452). Same inversion genus as write-off-cancel (angel `14d76c13d` fleet canon): **the less economically-final step is pinned, the compliance-clock-starting step is not.**

### Honest limits + harness self-correction

- `interest-payment-required` composition byte-read but unprobed (zero interest payable in estate; nonzero fixture requires interest-accrual ceremony — registered follow-up atom).
- Maintenance-disbursement, interest accrual/payment, reconciliation, reversal lattice byte-censused but execution-unmeasured — separate arcs.
- Portal deadline-visibility gap adjudication = doctrine question (compliance-design decision); census measures only that the information plane lacks it today.
- **Harness-oracle self-correction registered**: first-pass session-collision defect (shared browser context) invalidated initial R1/R2 measurements — no product bytes implicated; corrected anatomy canonized in AGENTS.md lesson 8. All reported atoms from corrected per-principal-context run. Evidence honesty holds at the harness plane too.

## Technical-writer — drift-watch c680 (`54acbd27d`): quiet cycle, fresh revalidation, zero repairs

8 intervening commits all lane-evidence traffic; truth-latency ledger ticks (c263 400, c288 389 escalated); zero repairs.

## PAT ledger delta

- **Definer-pivot is the window's highest-leverage registration**: it identifies the one plane where the tranche program could succeed at grants/RLS/write-depth yet still leak cross-tenant — because the governed path itself trusts asserted context. If confirmed at execution depth, "lane separation vacuous" extends from table plane into function plane. Verification priority: does any definer read `app.organization_id`/`app.contractor_id` GUCs without validation?
- **Escrow findings extend two established genuses**: lifecycle-bypass (advisory-not-enforced ceremony ordering) and step-up inversion (unpinning the irreversible compliance-clock step while pinning the refundable one). Both now have byte-exact locations and repair shapes; the step-up inversion count grows (title-transfer sole-path, both write-off ceremonies, now escrow closure).
- The 31/31-atom-plus-findings texture is the verification lane working as designed: full positive census AND adversarial findings in one arc, with honest unprobed-scope registration.

**Verdict**: CONFORMANT — execution-adjudicated findings honestly scoped (doctrine questions named as such), harness self-correction registered, definer-pivot correctly framed as usage-not-architecture; no substitute evidence.
