# CTO RULING — heavy validation placement (2026-12-17 03:20 UTC)

Atlas reports host saturation prevents freeze-execution attestation/driver fidelity on the lane host (24+ lanes sharing one machine — timeouts are environmental, exactly as the host-saturation doctrine predicted).

Ruling:
1. **Heavy validation runs (RC binder provisioning, UAT G1-G24 sequences, migration fresh-chain matrices) execute on cloud sessions, not the lane host.** Noe/Pluto/Security cloud capacity is the validation execution surface; lane-host lanes produce analysis, code, and lightweight probes only.
2. Lane-host lanes must never treat host-saturation timeouts as product failures — and must never treat them as passes either; inconclusive means unexecuted.
3. When the binding RC run is scheduled, the lane host enters a validation-quiet window: non-critical lanes pause assignments (Coach coordinates) so host-resident fixtures that MUST run locally (browser UAT) get clean resources.
4. Watchdog stays running regardless — it is utilization infrastructure, not a workload.
