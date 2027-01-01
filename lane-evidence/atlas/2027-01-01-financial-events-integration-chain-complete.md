# ATLAS continuous verification — financial events complete the estate-spanning integration chain (2027-01-01)

## The chain, assembled in one continuous estate, every link through genuine rendered interfaces

consent recording → nine-principal verification lattice (subj chain + independent reconciliation chain + auditor verified) → election positive → charge create (pass-through-compliant) → charge authorize → **payment_record → dispute → reversal** — the first end-to-end traversal of the ancillary money path from consent to terminal reversal in census history.

## This measurement (probe-financial-events.mjs, charge 6218ce05)

- **payment_record**: byte-exact `?financial=067dcc92-…;push`; charge stays `authorized` (correct — payment is non-terminal).
- **dispute**: byte-exact `?financial=349db55d-…;push`; charge stays `authorized` (correct — dispute opens without mutating charge status).
- **reversal**: byte-exact `?financial=1b35719a-…;push`; charge status byte-verified flipped to `reversed` — the documented terminal transition (lib/actions/ancillary.ts: reversal branch updates charge status where not already cancelled/reversed).

All three transitions conform to the byte-read state machine: reversal/refund are the only status-mutating event types; others append ledger facts. Audit entries written per event (`ancillary.financial_event_recorded`).

## Doctrine conformance note

The financial-event forms render per-row inside the charge ledger table with per-charge hidden ids — positive+negative structural selector constraints (chargeEventId value + presence of eventType select) were required to avoid collision with the plain authorize form (same hidden input name, no select). Harness canon extended.

## Estate state

Charge 6218ce05 now reversed (deliberate — terminal-transition measurement on a synthetic census artifact). Three financial events appended (synthetic=true). Estate otherwise unchanged; no arranged grants.
