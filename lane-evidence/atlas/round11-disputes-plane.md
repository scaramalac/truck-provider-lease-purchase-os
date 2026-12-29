# ATLAS round-11 census atom — disputes plane: status transition byte-confirmed with lifecycle event lineage

## Scope
`/disputes` — the last write-bearing uncensused surface in the fleet inventory. Probe: transition open dispute `a90dd271` to `resolution_proposed` with documented resolution summary, through the rendered interface as owner.

## PASS: dispute status transition (byte-confirmed)
- Byte: `status=resolution_proposed`, resolution summary probe byte-exact, `assigned_to` populated — **attribution automatic on update** (the acting principal is stamped as assignee).
- Six-state lifecycle enum at input contract: open/under_review/resolution_proposed/resolved/closed/withdrawn — the full dispute-resolution vocabulary enumerated, invalid states unrepresentable.
- Terminal-state machinery byte-read in source: `resolved`/`closed` transitions auto-set `resolved_at` — closure timestamps machine-written, never operator-supplied.
- **Event lineage dual-write byte-confirmed**: `contractor_lifecycle_events` carries `dispute_status_changed` with exact JSON payload `{status, disputeId}` in the same transaction — the contractor-plane event-sourcing doctrine extends into dispute machinery. Every dispute transition is audit-trailed at the contractor level automatically.

## Harness note — login OTP intermittency resolved
The recurring `error=mfa` login failures across probes were finally isolated as a hydration race: OTP fill before React hydration completes drops the value. Harness now verifies filled input values and retries once with a fresh window. No app defect — but worth noting the failure was honest: a missing/invalid OTP fails closed with no partial session.

## Plane status and fleet inventory completion
With disputes closed, the write-bearing surface inventory is nearly exhausted: remaining uncensused write planes are performance/* (policy drafts+transitions, qualification status, complaints, compliance records, equipment incidents, load outcomes, violations — the FMCSA performance-monitoring plane), the administration decision register, and the two deep-fixture settlement actions (pass-through correction approval, ancillary classification confirmation). All other surfaces fleet-wide are disclosure-only (render-verified in the batch census).
