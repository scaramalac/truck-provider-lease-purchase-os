# ATLAS census atom — operations dispute register plane (2026-12-30)

Lane: ATLAS (healthy-minnow) · probe: `scratch/atlas-census/probe-ops-dispute.mjs` · surface: `/disputes` (confidential contractor dispute workflow) · action: `updateDisputeStatusAction` (lifecycle.ts:496)

## Positive chain — byte-confirmed through genuine rendered UI (owner)
- `resolution_proposed → resolved` POST redirect `200->/disputes;push`
- Byte detail exact: status machine-persisted; **`resolved_at` machine-written** only on entering resolved/closed (CASE expression in the UPDATE, never client input); **`assigned_to` machine-overwritten from session on every transition** — the actor self-assigns by touching the dispute, assignment is never a form input; resolution summary persisted; **`dispute_status_changed` lifecycle event emitted** byte-side (events 2→3) with actor identity machine-written.

## FINDING — backward transitions unguarded, terminal-state residue retained (byte-proven)
- `resolved → open` backward transition succeeds with zero refusal — the status vocabulary is a free enum with no transition lattice: any status reaches any status, including reopening closed/withdrawn disputes.
- **`resolved_at` is RETAINED on reopen** (byte-confirmed: `open|resolved_at_retained=true`) — the CASE expression writes but never clears. A reopened dispute carries a stale resolution timestamp; the register's resolved-at ceases to mean "currently resolved" without a status cross-check. Data-quality finding, moderate severity: no compliance surface reads resolved_at alone in the censused estate, but the field's semantics are now honor-system.
- Estate hygiene: probe restored the dispute to resolved post-measurement.

## Lattice texture byte-read
- Thin-plane profile in contrast to the performance-dispute plane: no row-version optimistic concurrency, no SoD, no decision-required gate, no regulatory clock. Same estate, two dispute planes, dramatically different doctrine depths — the performance plane carries machine-encoded 2/10/30-day deadlines and independence SoD; the operations plane is a status register with lifecycle-event emission. Consistent with their different regulatory weights, filed as texture not defect.
- Permission: `dispute.manage` held by company_owner+compliance only — narrowest holder set censused this session.
- Confidentiality texture: surface banner "Confidential contractor dispute workflow" — contractor portal has no corresponding read surface (byte-read: portal queries do not touch contractor_disputes), so operations disputes are management-only invisible-to-subject, unlike performance disputes which are contractor-initiated. Asymmetry is doctrinally coherent (management-recorded operational disputes vs contractor-initiated score disputes).

## Harness note
First-hit compile of /disputes cost 2.3 minutes under host contention; browser navigation timeouts recurred despite sub-second curl responses — Chromium render starvation, not server failure. Measurement completed on third attempt once the route was warm.
