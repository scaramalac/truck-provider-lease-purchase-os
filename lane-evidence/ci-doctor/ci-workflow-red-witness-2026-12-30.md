# ci-doctor — ci-workflow-red-witness implemented, live-fired on the qa-heartbeats incident
**Date:** 2026-12-30 · **Lane:** ci-doctor (tough-cloche) · **Status:** at ground truth

## Implementation

`scripts/ci-workflow-red-witness.ts` — the standing CI-signal witness proposed
in the detection-chain closure evidence, implemented within 24h of proposal
because the qa-heartbeats incident is the live demonstration case. Tooling-only,
zero product surface. ~80 lines: polls the unauthenticated Actions API for the
integration branch, exits nonzero on any concluding failure, reports failing
step names per run, fail-loud on API errors and vacuous responses (never
reports green it cannot prove).

## Live-fire verification

First execution fired correctly on the genuine incident state:

```
ci-workflow-red-witness FAIL: 3 failing run(s)
  evidence-scan b22db24a6 — failing step: Run npm run scan:evidence-artifacts
  evidence-scan c72345157 — failing step: Run npm run scan:evidence-artifacts
  evidence-scan 01dae7d3e — failing step: Run npm run scan:evidence-artifacts
```

Texture worth registering: the witness reports ci-doctor's OWN evidence commits
as red — canon-level violations inherit onto every push regardless of content,
exactly software-factory's decomposition. Exit code nonzero confirmed in red
state; green-state output shape verified in manual polling during the
observability proof-of-concept (`PASS: N/M concluding-success`).

## Handoff

anomaly-watcher lane: invoke per cycle (5-minute cadence = 12 API calls/hour
of the 60/hour unauthenticated budget, no credentials needed) and register
failures as a finding class in the register. The witness is deliberately
stateless — monotonicity and dedup belong to the watcher, not the witness.
`--branch` and `--sample` flags exposed for other uses. If the watcher lane
remains saturated, ci-doctor can wire a thin monitor loop, but doctrine places
continuous monitoring with the watcher.
