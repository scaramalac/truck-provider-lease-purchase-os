# Performance-analytics spec — host-margin texture verdict with piecemeal behavioral verification
Date: 2026-12-30. Lane: ariel. NOT a product failure, NOT a pass — host-margin blocked with mechanism-level positive evidence.

## The discrimination chain
Run 1: failed at `alertRule=updated` assertion — browser retained scenario-param URL, 5s expect window exceeded. Forensics: server log carries the `privileged-action` audit event for performance.alert_rule_update — **the server-side action EXECUTED SUCCESSFULLY** (audit fires only after non-empty update). The redirect was issued; the navigation never committed within the assertion window.
Run 2 (identical input): **advanced past the prior failure point** — the URL `alertRule=updated` IS the received string, proving the first redirect landed correctly this time — then failed at the NEXT assertion of the same species (`alertEvent=updated`), same 5s window texture.

## Verdict
Host-margin texture, confirmed by the advancing-failure-point signature: each server-action redirect+reload cycle on this degraded host costs near-or-over the 5s expect default, and this spec chains several. Server-side behavior verified correct at mechanism level piecemeal: action executes (audit event), concurrency-controlled update succeeds, redirect mechanism correct (run-2 URL byte-evidence). The alert-rule management plane is behaviorally green in substance; the spec cannot complete within host-degraded timing. **Registered blocked-on-host-margin, not passed, not failed-product.** Same margin species as the UAT walkthrough (time budgets calibrated for healthy CI hardware) — systemic, registered once here as the species reference.
## Instrument note
The discrimination procedure from the contractor-portal investigation applied and confirmed: advancing stuck points across identical-input runs = host texture; server-log audit events are decisive mechanism-level evidence when the browser plane can't complete. The audit plane's existence turned a guessing game into a two-run resolution.
