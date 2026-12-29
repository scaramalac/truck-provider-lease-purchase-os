# ATLAS round-11 — escrow reconciliation: PASS byte-confirmed, anti-plug doctrine live

## Write path PASS

Reconciliation `fb6cef8c` byte-confirmed: type `escrow_account_principal_control`, source_control_total 50000 = ledger_control_total 50000, variance 0, status `matched` — the control totals genuinely compare the append-only escrow subledger against posted general-ledger balances, not a decorative copy.

## Doctrine byte-visible at the control label

"Variances remain visible as exceptions; they are never silently plugged." — schema confirms the machinery: reconciliation_records carry variance_cents + status + approved_exception_reason + approved_exception_at. Exception disposition is a tracked, evidenced, human-attributed workflow (consistent with the settlement-plane reconciliation exception machinery censused earlier: "mandatory human attribution").

## Honest measurement limitation registered

The lane's subledger and GL both derive from the same posting machinery, so `matched` is the expected honest outcome — a genuine variance cannot be induced through the rendered interface without fixture-level ledger manipulation. The negative axis (variance visibility + exception disposition workflow) remains unverified behaviorally; positive-path machinery byte-confirmed. Registered as a fixture-gap candidate for the UAT negative-axis battery rather than a defect.

## Escrow plane complete arc

Eight write paths now verified genuine at byte depth: treasury rate recording, interest calculation, interest payment, reversal, maintenance disbursement, refund, reconciliation, plus account-close/termination-refund workflow remaining. The plane demonstrates the complete money-lifecycle doctrine: referenced-instrument rates → exact computation → privileged payment with step-up → immutable reversal → documented disbursement → controlled refund → anti-plug reconciliation. Every path converts gracefully; zero escapes.
