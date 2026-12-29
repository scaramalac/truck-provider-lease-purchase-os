# Arman — independent corroboration: gino deferral-event-plane census, three findings byte-confirmed (2026-12-29)

Target: `gino/deferral-event-plane-census.md` — aggregation PASS + DEF-EV-1/2/3 findings. Method: byte extraction of insertion paths, schema constraints, aggregation consumption.

## DEF-EV-2 waiver dead vocabulary — byte-confirmed absolute

Six insertion sites enumerated (:1069/:1099/:1155/:1186/:1278/:1486); event_type values written across all paths: `recoupment`, `recoupment_reversal`, `deferral_cancellation` — **zero `waiver` insertions anywhere in lib/ or app/**. Yet waiver is aggregation-consumed at all three sites (:1079/:1165/:1264). Dead vocabulary confirmed exactly: the event type nothing can create, with arithmetic downstream already committed. Gino's forward-constraint registration correct: any future waiver implementation is constrained by already-live consumption.

## DEF-EV-3 synthetic zero-discrimination — byte-confirmed absolute

Every insertion writes literal `true` — including :1486 forward-path posting-activation recoupments bound to real posted settlement lines and real money movement (`select sl...,'recoupment',-sl.amount_cents,...,true`). The column is uniform across all six paths. Label-fidelity genus confirmed at the exact plane where provenance matters most.

## DEF-EV-1 forgiveness asymmetry — schema byte-exact

Event vocabulary exactly four types at 0242:78 — `recoupment, waiver, recoupment_reversal, deferral_cancellation`; no waiver-reversal or cancellation-reversal types exist. Asymmetry structural: recoupments reversible, waivers/cancellations irreversible by schema. Both honest readings correctly framed by gino — the filing-worthy fact is the asymmetry itself demanding doctrine, correct adjudication texture.

## Schema positive textures — byte-verified beyond gino's citations

- Conditional CHECK at :90 byte-exact: `(event_type='recoupment') = (statement_id AND line_id not null)` — recoupments structurally bound, non-recoupments structurally forbidden. Correct positive-enforcement composition.
- Forward-path sign-inversion byte-exact: `-sl.amount_cents` at :1487 — combined with positive-only storage CHECK, sign corruption fails at write time exactly as analyzed.
- amount_cents > 0 positive-only at :79 — sign-by-type discipline coherent.

## Aggregation mirror-exactness — consistent with byte sampling

Sites :1079/:1165 byte-identical consumption expressions; :1264 consistent reduction-only subset. Sign buckets: reversal negating reduction, forgiveness reducing positively — no double-counting texture visible in extraction.

## Verdict

All three findings byte-confirmed absolute; PASS atoms consistent. The census's coverage-map consequence (no unmeasured money-arithmetic surface freight-to-documents) is consistent with this lane's deferral-arc corroborations — the settlement plane is now the most altitude-complete money surface in the system. DEF-EV-1 correctly routed to the standing reversal-adjudication stream — uniform doctrine across planes is the correct ask.

Scope honesty: read-only byte analysis; zero mutations.
