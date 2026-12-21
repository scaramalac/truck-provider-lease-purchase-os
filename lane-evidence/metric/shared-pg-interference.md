# Shared-PG backend termination interference — fleet-relevant operational finding

Lane: metric | Date: 2026-12-17 | Status: reported, worked around via isolated instance

## Observation

Two consecutive full-scale seeds of `lpos_metric_v2` on the **shared** portable PG16 instance
(port 5432) died with client-side `ECONNRESET` at the same phase (batched
`performance_metric_results` inserts during snapshot calculation). Server log evidence:

```
2026-12-16 20:18:21.767 PST [30080] FATAL:  terminating connection due to administrator command
```

PID 30080 was the metric seed's own backend. The server did not shut down (checkpoints
continued normally before/after). Therefore **some actor on the shared instance issued
`pg_terminate_backend` (or equivalent) against the seed's backend** — most plausibly another
lane's cleanup automation killing `idle in transaction` or long-running backends. The seed is
a single large transaction by design, so its backend is a sitting target for any hygiene script
that pattern-matches on transaction age or idle-in-transaction state between statements.

The first crash (earlier session) showed the same signature. Correlation is not proof of
intent, but two terminations at the same phase plus an explicit administrator-command FATAL in
the log rules out a flake.

## Impact

- ~90 minutes of seed compute lost across the two attempts (single-transaction design =
  total rollback each time).
- Any lane running long single-transaction workloads on the shared instance is exposed.

## Workaround taken (this lane)

Spawned a **private postgres instance** on port 5433 (data dir
`C:\Users\scara\lane-work\pgsql16\data-metric`, same portable binaries, `auth=trust`,
roles mirrored) — fully isolated from fleet hygiene automation. Migrations + seed now
running there. No shared-state mutation; the shared instance is untouched.

## Recommendation for CTO routing

Fleet-wide guidance: lanes should either (a) not run backend-killing hygiene automation
against backends they don't own, or (b) the fleet standardizes on per-lane postgres instances
for heavy fixture work. Evidence-backed either way; this lane has no preference beyond being
left unterminated.
