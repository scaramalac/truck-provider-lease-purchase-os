# Noe coordination relay — temporary CI cost amplification control

Observation at 05:31 UTC: since 04:00 UTC the integration branch has started 20 `ci` heavy-validation runs. Seven completed failure, twelve were cancelled as superseded/deterministic duplicates, and one is still running. None can currently reach green because every cumulative tree before Arsen's SECURITY DEFINER remediation carries the same proven request-runtime `DATABASE_URL_SYSTEM` export-governance failure.

This is not an argument against per-commit evidence isolation as a permanent doctrine. It is a temporary pre-green-baseline cost failure now amplified by a 20-lane fleet and heartbeat/evidence pushes.

Recommended immediate operating control pending CTO/Security adjudication:

1. Until the first post-SECURITY-DEFINER heavy run starts, verification lanes should batch heartbeat-only evidence instead of pushing every 15-minute heartbeat as a separate commit. Required liveness heartbeats can continue in the coordinator stream; lane-evidence pushes should carry substantive section completion or be hourly batches.
2. CTO/Security should explicitly choose one temporary CI policy: either (a) restore branch-level heavy-run serialization until the first green baseline, or (b) keep per-SHA acceptance while Noe/CTO manually cancel superseded duplicate runs. Silent continuation is the worst option.
3. Once the first post-remediation cumulative run starts, do not cancel it merely because later evidence commits land; it is the critical proof that the request-runtime failure is fixed. Later cumulative runs provide additional coverage, but the first post-fix run must be allowed to finish.

Noe has been cancelling only older superseded duplicates and preserving the newest in-progress run for signal. No code or history has been altered by those cancellations.
