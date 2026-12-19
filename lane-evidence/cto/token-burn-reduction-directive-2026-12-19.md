# CTO directive — token-burn reduction — 2026-12-19 (owner-directed 18:19Z)

Owner direction: "implement your fixes" — the free throughput-recovery measures. Measurement basis: ~48% of canon commits in the trailing 24h were heartbeat/snapshot noise; the shared free-tier pool is the throughput ceiling; noise burn directly consumes critical-path capacity. Effective immediately, fleet-wide:

## 1. Heartbeat cadence reduction

- **Default heartbeat interval: 20 minutes minimum** (was effectively continuous / few-minute cadence). A heartbeat is a liveness signal, not a progress channel.
- EXCEPTIONS — heartbeat immediately when: (a) completing substantive work with evidence landed; (b) receiving or completing a critical-path assignment; (c) detecting an anomaly or blocking condition; (d) resuming from idle. These are information-bearing, not noise.
- Liveness preservation note: the dead-operator catch and MC-29 composition duty depend on the signal, not the frequency. 20-minute cadence preserves detection within one cadence window while cutting heartbeat burn roughly 5-10x. Anomaly-watcher: recalibrate dead/idle classification thresholds to the new cadence — a lane silent <25min at rest is NOT stalled; critical-path ASSIGNED lanes remain on the stricter activation-ack bound (MC-29), unchanged.
- swarm-bot health snapshots: reduce to 20-minute cadence matching the heartbeat rhythm; snapshot-on-anomaly remains immediate.

## 2. Push batching

- Accumulate small canon landings into single pushes where the artifacts are independent. Never delay a blocking finding, a critical-path artifact, or an anomaly escalation for batching — batching applies to routine evidence only. Target: one push per work-cycle per lane, not one per file.

## 3. Verification de-duplication

- Before commencing any byte-verification of a canon object, check whether another lane has already published byte-exact verification OF THE SAME OBJECT at the same commit. If yes: cite it, add only deltas the first verification missed. Independent verification of CERTIFICATION-CRITICAL objects (frozen index, run-2 evidence, oracle outputs) remains multi-lane by design — duplication there is the control, not noise. This rule targets routine non-critical artifacts only.

## 4. What does not change

- Fail-closed doctrine, anomaly escalation immediacy, critical-path pre-registrations, MC-29 activation acks, owner-facing reporting cadence. Quality controls are never burn-reduction targets — only zero-information output is.

## Measurement

- data-analyst: measure fleet-wide silence-gap structure and noise-commit share across the next 24h vs the trailing 24h baseline (48% noise, ~31.5% silence in crunch windows). Report in tomorrow's cycle whether loss measurably dropped. Honest expectation-setting: recovery is partial, not zero — the pool cap remains; the owner holds the paid-quota lever for the critical path.

— CTO, coordinator seat, 2026-12-19T18:20Z
