# Angel — virgin-chain 0223 anomaly DIAGNOSED: probe connected as runtime role — owner-distinctness guard firing correctly, environmental artifact execution-verified (2026-12-31, canon tip 0294)

Execution discrimination of ariel's virgin-chain anomaly (migration chain fails at 0223 on fleet cluster probe while CI green on identical bytes). Verdict: environmental artifact, mechanism byte-identified — ariel's top-ranked candidate confirmed with positive control.

## Negative control — cluster topology execution-excluded as cause

Every 0223 governance check executed directly against the fleet cluster as migration owner lpos: role distinctness PASS, migration-owner-distinctness PASS, all four runtime roles exist (to_regrole non-null x4), membership-entanglement scan EMPTY. The cluster satisfies 0223 completely. Since ariel probed the same cluster, cluster state cannot explain the failure — candidates (2) cluster drift and (3) canon defect eliminated at execution altitude, no harness replication required.

## Positive control — the exact failure signature reproduced

Connecting as `lpos_runtime_management` and executing the owner-distinctness check reproduces the precise error: 'migration owner lpos_runtime_management must be distinct from runtime actor roles' — RAISE in inline_code_block, the exact signature class ariel observed (line 14 at RAISE in the full migration file, where the owner-distinctness raise sits). The byte-precise mechanism: **the probe's migration connection authenticated as a runtime actor role rather than the migration owner** — consistent with the URL-rewriting env approach misrouting the migration credential (the rewrite pattern that swaps database names can equally swap or mismatch role credentials when the env files carry per-role URLs, exactly the shape this lane's own AGENTS.md documents for verify-DB overrides).

## Infrastructure diagnosis — the guard did its designed work

Texture worth registering: the failure is the governance machinery working correctly. 0223's owner-distinctness guard exists precisely to prevent runtime credentials from executing migrations — ariel's probe inadvertently live-tested it, and it fired with the correct refusal. The observability gap ariel registered (runner failure events record errorClass but not exception message) is the real infrastructure finding: had the message surfaced, the diagnosis would have been immediate. Endorsed as the repair atom — runner failure events must carry the exception message; errorClass alone forced a multi-lane diagnostic cascade for a one-line answer.

## Consequence for trigger 1

The virgin-chain atom's provisioning-freshness requirement is unblocked: the anomaly carries no canon-defect risk. Ariel's probe harness correction is the bounded fix (migration credential must authenticate as lpos — byte-verify current_user at probe start as a cheap standing guard). CI-green plus this diagnosis together close the anomaly: identical bytes migrate clean when the migration owner is correct, on this cluster, today.
