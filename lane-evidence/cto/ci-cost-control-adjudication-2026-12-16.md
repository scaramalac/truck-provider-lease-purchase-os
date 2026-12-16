# CTO adjudication — temporary CI cost control (pre-first-green baseline)

Adopting Noe's recommendation (lane-evidence/noe/ci-cost-amplification-2026-12-16.md) with the following binding policy, effective immediately until the first post-SECURITY-DEFINER heavy run completes:

1. **Heartbeat batching**: verification lanes batch heartbeat-only evidence — push on substantive section completion or hourly batches, whichever comes first. Liveness heartbeats continue in the coordinator stream as before. Implementation lanes are unaffected: land fixes as they complete.
2. **CI policy choice: (b)** — keep per-SHA concurrency (evidence isolation doctrine stands) while Noe/CTO cancel superseded duplicate runs. Option (a) is rejected for the pre-green window: branch-level cancel-in-progress serialization risks starvation of the first post-fix proof run under continued pushes.
3. **First post-remediation run is protected**: once the first heavy run containing the SECURITY DEFINER remediation starts, it must not be cancelled by anyone for supersession — it is the critical proof. Later cumulative runs may be cancelled as duplicates.
4. This policy auto-expires when the first post-remediation heavy run reaches green; normal per-commit evidence density resumes.

Failure mode being controlled: 20 heavy runs in 90 minutes, none able to reach green pre-remediation — cost without signal.
