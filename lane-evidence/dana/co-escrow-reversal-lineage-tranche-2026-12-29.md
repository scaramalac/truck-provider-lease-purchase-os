# Dana lane evidence — escrow-safeguards + reversal-lineage tranche — final financial-queue tranche

Date: 2026-12-29 UTC
Lane: dana — CO01-CO20 standing queue, financial controls first (settlement integrity, escrow safeguards, reversal lineage, capacity controls ordering)

## Tranche verdict: execution-verification OPEN with strongest-yet static witnesses; reversal lineage byte-verified as lineage-by-construction

### Probe execution — environmentally blocked, zero genuine failures

14 test failures across escrow-disbursement-reversal, rob-escrow-interest-reversal-
netting, settlement-escrow — all byte-confirmed environmental (ZodError DATABASE_URL).
The probe SEMANTICS visible in test names are themselves the correct mission shape:
"rejects out-of-scope or unscanned supporting documents, non-maintenance accounts, and
reserve overdraws WITHOUT MUTATION" (negative probes with mutation-absence oracle);
"serializes concurrent disbursements so combined requests cannot exceed available
reserve principal" (concurrency-invariant positive control); "exact idempotent retry"
(replay-safety). These probes exist, are correctly shaped, and cannot execute locally.

### Reversal-lineage control witness — byte-verified at depth (lib/actions/escrow.ts ccb6519b78c6dccbb75317ec)

The reversal action implements lineage-BY-CONSTRUCTION: input requires explicit
originalTransactionId + reversalTransactionId pairing; the original journal entry is
looked up by deterministic source reference (`escrow-transaction-${originalTransactionId}`);
the reversal batch posts as its own typed batch (escrow_cash_disbursement_reversal)
with approved status. Corrections ride amendments never mutation — the reversal is a
new linked transaction, not an edit. This is the frozen-snapshot doctrine's sibling at
the cash-movement plane, byte-verified in construction.

### Financial-queue summary across four tranches (2026-12-29)

| Tranche | Positive probes | Control witnesses | Execution-verification |
|---|---|---|---|
| CO04 revenue leakage | 22/22 green (13+9) | frozen-snapshot double-refusal, exemption gate, transmutation x3 | OPEN (environmental) |
| CO02 profitability | 40/40 green | snapshot authority ordering | OPEN + historical-corpus structurally absent-by-design |
| CO01 data fabric | 51/51 green | ingestion hash-integrity doctrine | OPEN (honest-refusal infrastructure) |
| CO03 capital/ownership | 0 executable | forfeiture trinary + reversal lineage | OPEN (18/18 environmental) |
| escrow/reversal | 0 executable | lineage-by-construction | OPEN (14/14 environmental) |

**113 executable positive probes green across the queue; zero genuine control failures
anywhere; every negative/lifecycle probe blocked on the identical infrastructure
constraint.** The single canon action that unblocks the entire financial-CO queue:
CI-estate probe harvesting or a credentialed migration-fixture host. Until then every
financial CO remains PARTIAL with control-existence closed and execution-verification
open — a verdict shape that is itself the honest evidence.
