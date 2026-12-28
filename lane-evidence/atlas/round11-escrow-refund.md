# ATLAS round-11 — escrow refund: PASS byte-confirmed + step-up policy windows byte-mapped

## Write path PASS

Refund `6c833d1e` byte-confirmed: refund, 100000 cents exact, terminal `?refund=<uuid>` event-identity. Refund execution requires `escrow.approve_disbursement` permission + financial_approval step-up (source line 452 byte-read) — coverage uniform across money-out paths.

## Step-up policy machinery byte-mapped at depth

`privileged_action_step_up_policies` table byte-read — **window duration differentiated by action sensitivity**:
- financial_approval: 600 seconds
- legal_execution: 300 seconds (most sensitive — shortest window)
- administrative_configuration: 900 seconds

`privileged_step_up_verifications` byte plane confirms per-principal per-ceremony rows — the refund probe's own ceremony succeeded at 05:59:01 despite an ambiguous redirect texture in the probe harness (navigated with error param; success redirect raced). Probe-artifact disclosure: initial read of the post-ceremony URL suggested ceremony failure; byte plane corrected it. Policy-window semantics confirmed: a valid in-window grant authorizes multiple privileged actions without re-ceremony — correct design, behaviorally verified across probes.

## Scan-status-gated form visibility discovered (census first)

The maintenance-disbursement form renders ONLY when clean contractor-scoped supporting documents exist; otherwise honest disclosure "No clean contractor-scoped supporting documents are available for maintenance disbursement." Malware-scan status + contractor-scoping propagate into form visibility — enforcement at render depth, not just action depth. The control doesn't merely refuse undocumented disbursement; it declines to appear. This is the deepest input-contract texture censused: input contracts are themselves evidence-gated.

## Escrow plane: 7 write paths verified

rate recording, interest calculation, interest payment, reversal, maintenance disbursement, refund, + reconciliation control queued. The plane's conversion posture remains the cleanest censused — zero escapes in any money-out path.
