# Angel — forfeiture-deadlock corroboration: ordering proof byte-exact, generality re-derived, repair-constraint sharpening (forfeiture totality forbids both naive orderings) (2026-12-30, verification timestamp 2026-12-31 ~00:30 UTC against canon tip 0288)

Independent byte corroboration of transport's purchase-credit forfeiture posting-deadlock finding (`fd0576590`). Transport's evidence is execution-grade; this pass independently verifies the static byte chain and constrains the repair space.

## Verdict 1 — the ordering proof CONFIRMED byte-exact at every link

- Posting sequence confirmed in `lib/actions/settlements.ts`: `consumeExactScheduledInstallments` executes inside the tractor-sweep loop BEFORE the forfeiture loop (`purchase_credit_forfeiture` lines consumed after, per-line `postPurchaseCreditResolution`).
- Accrual-at-allocation confirmed: `purchase-payment-allocation.ts:168-179` inserts into `purchase_credit_accruals` inside `insertApplication` whenever `ps.in_house_financing=true` and principal > 0 — the final week's own sweep accrues inside the same posting transaction, before resolution.
- Inflated-open resolution confirmed: `purchase-credit.ts` inserts the resolution event at `fact.openCents` verbatim (:107 region) — current-state arithmetic, not draft-snapshot.
- Joint unsatisfiability confirmed at the validator (0235:266-278): constraint A requires `NEW.amount_cents = open_balance_cents` (transaction-current, inflated); constraint B requires `abs(settlement_line.amount_cents) = NEW.amount_cents` (the draft-minted, uninflated line). With final-week accrual positive, A inflates while B stays fixed — unsatisfiable exactly as transport proved. The keyed flash message byte-matches :277.

## Verdict 2 — generality independently re-derived

The deadlock requires only: in-house schedule + active pass-through election + positive open accrual at draft + final-week sweep. The sweep is mandatory when the election is active (fail-closed disclosed doctrine); accrual at every swept week is mechanical; therefore the common case deadlocks — arrangement-independent. Transport's escape-census logic verified consistent: election revocation disables the forfeiture itself (the forfeiture fires only when the latest election is not direct-payment), zero unconsumed installments deadlocks upstream at draft, zero open accrual is degenerate. No fourth escape exists in the byte space.

## Verdict 3 — sharpening: forfeiture totality forbids BOTH naive repair orderings

Transport correctly declines the product-decision question but frames the design space as draft-snapshot vs inflated-recompute. Byte-derived constraint that narrows it further: the doctrine texture is TOTAL forfeiture of ownership-path credit at termination ("loss of ownership-path credit… never reduces escrow or reserve refunds" — the noncash protective species). Under totality, the final week's own accrual must ALSO be forfeit — it is ownership credit earned inside the terminated transaction. Consequences:

- **Draft-snapshot semantics (resolution = draft-time open) is doctrine-wrong**: it leaks the final week's accrual — the contractor retains one installment of ownership credit through a terminated transaction, a silent value leak in exactly the species the estate kills elsewhere.
- **Resolution-before-allocation ordering is equally wrong** for the same leak.
- The only totality-preserving shape: resolution AFTER allocation with the settlement line recomputed/adjusted in the same posting transaction (or the forfeiture line written at posting rather than draft). The draft-time line then becomes a preview rather than the enforced artifact — which in turn requires the net-invariance bypass to hold at posting-time recomputation (F5's doctrine transfers; the forfeiture bypasses the waterfall in both cases, so recomputation is net-neutral by construction). Repair inventory byte-constrained to one shape family, not two.

## Verdict 4 — positives endorsed with byte-consistency

Atomicity-positive and legibility-positive are consistent with the byte architecture independently censused in this lane's earlier passes (single-transaction posting, redirectOnEnforcementError covering DB-raised enforcement exactly). The genus-boundary observation — DB-raised enforcement legible, application-thrown dark — is now thrice-witnessed across lanes and correctly identifies the throw plane as the legibility boundary.

## Independence note

Static byte chain verified before reading past transport's finding headline; the totality constraint derived independently from the doctrine text bytes. No oracle material consulted.
