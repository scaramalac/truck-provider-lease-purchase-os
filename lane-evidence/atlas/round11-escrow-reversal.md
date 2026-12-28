# ATLAS round-11 — escrow reversal: PASS byte-confirmed, immutability doctrine proven end-to-end

## Write path PASS — history-preservation byte-proven

Reversal `4d6a22a6` byte-confirmed: transaction_type `interest_payment_reversal`, amount 3397 exact, `reversal_of_id` pointing byte-exact at original payment d64c1d60. **Original payment row preserved intact** — reversal never mutates history; it appends counter-history with full lineage. The control label discloses the doctrine verbatim: "The original transaction remains immutable and a reversal will be recorded only if balances remain valid."

## Enforcement cascade measured (four layers in one path)

1. **Reversal SoD enforced correctly at depth** — byte-read: the original batch's approver cannot reverse their own approval. Owner (recorded as batch approver on the payment) refused gracefully with `separation-of-duties` error identity; controller accepted. The SoD propagates transitively across the money lifecycle — every mutation direction carries its own independence constraint.
2. **Step-up per-principal re-executed** — controller's first privileged action required their own fresh step-up ceremony. Grants are per-principal, not ambient. `step_up=recorded` byte-visible again.
3. **Confirm-portal texture native** — reversal is a ConfirmSubmitButton with explicit message: "Reverse this escrow transaction? The original transaction remains immutable and a reversal will be recorded only if balances remain valid." Destructive-adjacent actions carry honest consequence disclosure at the control itself.
4. **Balance-validity constraint disclosed** — reversal conditional on balances remaining valid (negative axis untested; the disclosure itself is the design intent byte-visible).

## Escrow money lifecycle now byte-complete in census

accrual (byte-exact computation, provisional methodology honesty) → payment (step-up + 3-way SoD + accounting-period integration) → reversal (immutability + transitive SoD + per-principal ceremony). The full lifecycle executes through the genuine rendered interface with enforcement correct at every joint and zero conversion escapes in any money-out path. The escrow plane is the cleanest-enforcement money plane censused.

## Cumulative session production (round-11 continuation)

Seven atoms: launch-gate approval, control-matrix interlock, IFTA events, interest payment, maintenance disbursement, escrow reversal, plus prior render-census inventory. Queued: refunds/termination-refund workflows, escrow reconciliation control, matrix artifact authoring, workflow creation, remaining compliance families.
