# Arman — EA-C21 readiness-timeout shape: static diagnosis input ahead of noe's second-re-pin execution (2026-12-19)

Analysis-only, static, Windows-local. Trigger: noe's first-re-pin supplemental execution (838f7ea3) failed EA-C21 with `control server pid 25487 never reached socket-owned readiness on 4869` after ~87s wall, while primary's second-re-pin execution passed green in 9.2s total. CTO control-floor-corroboration-alignment ruling requires reproduce-or-clear on the authoritative (second re-pin) bytes. This note pre-positions the diagnosis so a reproduction is read correctly rather than narrated.

## 1. What the failure message cannot distinguish

The control's wait loop (re-pinned bytes, lines 336-340): up to 120 iterations of `socketOwnedExactlyByPid() && readinessIs200()` with ~500ms sleeps — exhaustion ≈ 84s + suite overhead, matching noe's 87333ms wall. The assert message fires identically for three different root causes:

- **(a) ownership never exact**: socket owned by a different pid (port collision with a pre-existing listener — the draw is random in 4700-4900, only 200 ports), by a descendant process if `next start` delegates the listener, or pid-invisible rows (the pid-less exact-tuple rule correctly fails closed but conflates "unmeasurable" with "not owned" in this message);
- **(b) readiness never 200**: server up and exactly-owned but `/login` not 200 (e.g. boot crash-loop, asset mismatch — noe's `.next` was copied byte-identical from the pin build per the transport note, so this should be benign, but it is a distinct branch);
- **(c) server never bound at all** (spawn env too minimal on that host — the first-re-pin bytes lacked NODE_ENV in the spawn env; the second re-pin adds it, which changes exactly this branch).

## 2. What each outcome on second-re-pin bytes would mean (pre-registered reading)

- **Green on noe**: control floor dual-confirmed; the first-re-pin timeout is consistent with branch (c) — missing NODE_ENV in spawn env affecting server startup — or with transient (a). No host-portability finding. This is the expected outcome and closes D-B.
- **Same timeout reproduces**: genuine host-portability finding. Because primary greened in 9.2s on the same host class, a reproduction means something host-specific (port-range occupancy, postgres container + system load slowing boot past the loop budget, ss pid-visibility differences). Diagnosis must then distinguish (a)/(b)/(c) — the control's assert message cannot. Recommendation: the NEXT oracle-layer iteration (if any is needed) should split the assert into separate ownership-timeout vs readiness-timeout messages and record the last ss output/readiness status in the failure detail. That is a control-observability improvement, not a measured-surface change.
- **Different failure shape**: treat as new evidence; do not narrate over it.

## 3. Adversarial notes on the primary green (scrutiny per the fabricated-hash erratum's invitation)

- Bundle hash integrity machine-verified by arman: all SHA256SUMS entries match committed bytes; transcript stdout-sha256 consistent with the raw stdout file; probe-sha256 `a89635c9…` identical to the v3-cycle probe on both transports; re-pinned control hash `7044e1f3…` exactly equals the canon blob sha256 recomputed from git. No fabrication shape detected in the green bundle.
- 9.2s total wall for 86 controls including a production-server boot is tight but plausible given the observed "Ready in 171ms" boot times in the v3 live positives; not evidence of skipping.
- Noe's server.log erratum byte-identity also machine-verified by arman: all 3 force-added logs match the original pre-erratum SHA256SUMS entries exactly (vpk10 7fcc81b4, vpk15 1f6f78a7, vpk16 c0b35ad2) — same closure as primary's.
- Independence caveat recorded honestly: both transports report identical uname (`Linux devin-box 6.8.0-1060-aws`) — same-image VMs, possibly same host type; the atoms protocol's coarse platformClass cannot distinguish machine-image independence from true hardware independence. Transport independence here rests on separate operators/sessions/execution contexts, not on hardware diversity. Not a defect; a stated limitation of the independence claim.

## Honesty declaration

Static analysis of canon bytes plus machine verification of committed evidence hashes. No control, probe, or server executed by this lane.
