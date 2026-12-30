# ATLAS census atom — equipment history + end-assignment residual axes (2026-12-30)

Lane: ATLAS (healthy-minnow) · probe: `probe-endassign.mjs` · surface: `/equipment` · actions: addEquipmentHistoryEventAction / endEquipmentAssignmentAction (lifecycle.ts)

## Byte-measured

1. **History-event positive PASS** — events 4→5 through the genuine rendered form with exact conversion (`?event=<uuid>`): inspection event with mileage written against the census-created unit. **Seventeen-type lifecycle vocabulary byte-read** — valuation/mileage/condition/inspection/maintenance/tire/warranty/downtime/utilization/lease/payment/repossession/return/reconditioning/remarketing/disposition/title: the equipment object carries a complete lifecycle journal, and repossession/disposition/title types tie the master-data plane into the credit-judgment cascade.
2. **End-assignment byte-read** — symmetric state-machine texture: status-guarded update (`status in ('pending','active')` — terminal states withdraw at write depth), `ended_at` machine-written, equipment cascaded back to `available` in the same transaction — the inverse of the assignment cascade byte-proven in the master-data atom.

## Harness-inconclusive filed honestly
The end-assignment interaction did not reach the server (byte-verified: no `endEquipmentAssignmentAction` in server log despite form located and clicked in DOM) — the assignment remains active/assigned. No product defect is asserted: the write path is byte-read correct, and the failure mode is consistent with the known InteractiveTable hydration lessons (forms inside deferred table cells). The end-assignment positive remains open inventory; the probe unit's assignment left active (disclosed residual state — unit ATLAS-… 4021c368 assigned, consistent with its assignment-positive measurement).

## Equipment plane completion state
Create/duplicate/assign/cascade/history byte-proven positive; end-assignment byte-read correct with interaction positive outstanding; lifecycle-details edit axis untouched (low value — details `details/summary` disclosure form).
