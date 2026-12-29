# ATLAS round-11 census atom — equipment plane closure: residual lifecycle families byte-confirmed

## Scope
Completing the `/equipment` plane census (5 distinct actions, 53 rendered forms): update-details, record-event, end-assignment — the residual families after the earlier create/assign/overlap-negative atom. All probes through the rendered interface on census-created unit ATLAS-7F6PZT, byte-confirmed.

## PASS: update details (byte-confirmed)
- Probe: acquisition date/cost, financing source, mileage, condition, title status through the per-unit `<details>` editor.
- Byte: `acquisition_cost_cents=9850000` exact, `financing_source=ATLAS-PROBE-FIN-…` byte-exact, mileage decimal-preserved (142500.0 — decimal mileage genuine, not integer-truncated).
- Input contract: condition_status and title_status are enumerated selects (6/7 values) — invalid states unrepresentable at render depth.

## PASS: record history event (byte-confirmed)
- Probe: maintenance event, mileage 142600, cost 47500 cents, probe notes.
- Byte: row exact in `equipment_history_events`. Redirect carries event identity (`?event=<uuid>`) — same event-identity texture as governance/settlement planes.
- Texture: 17-value event taxonomy (valuation/mileage/condition/inspection/maintenance/tire/warranty/downtime/utilization/lease/payment/repossession/return/reconditioning/remarketing/disposition/title) — the full equipment-lifecycle vocabulary is enumerated, not free-text. Notes placeholder literally reads "Synthetic notes" — honest labeling native even in placeholder copy.
- The history table's own card title: "Append-only equipment history" — doctrine disclosed to the operator.

## PASS: end assignment — two-stage consequential ceremony (byte-confirmed)
- Probe: ended the active assignment on the probe unit.
- **UI-depth ceremony**: `ConfirmSubmitButton` renders a custom modal — focus-trapped, Escape-closable, aria-modal, backdrop-dismiss — titled "Confirm consequential action" with doctrine-teaching copy: "The assignment history will remain immutable and the end timestamp will be recorded." The operator is taught the immutability guarantee at the moment of consequential action.
- Byte: assignment `ended` with `ended_at` set; **unit atomically flipped assigned→available** — re-eligibility is transactional with the end, no orphaned states.
- History preserved: the assignment row persists (append-only), consistent with the plane's disclosed doctrine.

## Probe-harness findings registered (methodology, not app defects)
- OTP monotonic consumption couples rapid successive probe logins: a login OTP generated in an already-consumed window fails closed with `error=mfa` — replay protection working as designed; harness now enforces fresh-window discipline before every OTP use. **The replay protection itself was thereby behaviorally verified as an accidental negative control** — a replayed/adjacent-window code is genuinely refused.
- `<details>`-collapsed form inputs are invisible to Playwright fills — harness now expands disclosures before interaction.
- The confirm modal is not a native dialog — first end-assignment attempt was correctly never submitted (the consequential ceremony cannot be bypassed by a bare button click — small positive safety measurement in itself).

## Plane closure
`/equipment` complete: create, assign, overlap-negative, update-details, record-event, end-assignment — 6/6 write paths byte-verified genuine, zero ornamental controls, zero conversion escapes in the plane. Eligibility filtering at render depth (3 planes), optimistic race detection on assignment, overlap protection at database depth, append-only history with doctrine-teaching ceremony copy.

## Program status
Round-11: 13 planes censused, complete arcs in escrow (9/9), contractor pipeline, administration identity lifecycle, equipment (6/6). Structural defects: 2 launch-blocking (matrix doctrine-contradiction; permission-ceremony discontinuity). Conversion escapes 12 + misattribution species 2.
