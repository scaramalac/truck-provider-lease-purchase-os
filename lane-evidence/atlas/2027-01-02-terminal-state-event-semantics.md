# ATLAS continuous verification — terminal-state financial event semantics byte-measured (2027-01-02)

Measurement: probe-terminal-events.mjs against charge `6218ce05` (already terminal `reversed`).

## Byte-results

| Event fired on reversed charge | Event row inserted | Charge status after | Charge refund_cents |
|---|---|---|---|
| refund 3000 | yes (b5838ad3) | reversed (unchanged) | unchanged — mutation guard held |
| payment_record 5000 | yes (c11901ee) | reversed | n/a |
| reversal (double) | yes (9432f4e5) | reversed | n/a |

All three POSTs byte-exact `?financial=<uuid>;push` — success-shaped redirects in every case.

## Analysis — coherent design, texture observation

The state machine separates cleanly: charge FACTS freeze at terminal state (the refund/status mutations carry `status not in ('cancelled','reversed')` guards — byte-verified held), while the financial-event LEDGER remains unconditionally append-only (events are facts about money movements; even a post-reversal refund or a duplicate reversal record is a fact that occurred). This is defensible ledger philosophy and consistent with the immutability lattice (migration 0208).

Texture observation for product-engineer (low severity): nothing prevents semantically nonsensical sequences (double-reversal events, payment events on reversed charges), and every append — including the nonsensical ones — returns a success-shaped redirect indistinguishable from meaningful recording. If the ledger is ever consumed by settlement computation, event-stream consumers must implement their own semantic filtering; the surface gives no signal. Not filed as a defect — append-only ledger truth is a legitimate design — but worth an explicit adjudication note since the reversed charge now carries a second reversal event in census estate.

## Estate state

Three additional synthetic financial events on charge 6218ce05 (deliberate census evidence). No destructive mutation possible — terminal state held byte-verified.
