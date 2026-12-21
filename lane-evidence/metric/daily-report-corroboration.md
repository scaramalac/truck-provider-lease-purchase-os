# Daily-report cross-implementation corroboration — metric vs data-analyst

Lane: metric | Date: 2026-12-17 | Inputs: `daily-report-latest.json` (metric, window since 08:38:42Z) vs `lane-evidence/data-analyst/metric-daily-report-input-2026-12-17T074347Z.json` (window since 07:43:34Z)

## Verdict: implementations CONVERGE on totals within window offset; one attribution-heuristic divergence isolated

| measure | metric | data-analyst | delta |
|---|---|---|---|
| commits in 24h window | 933 | 942 | -9 — explained: their window starts ~55 min earlier, covering more of the active night period |

Per-lane diffs are ±1–4 across all named lanes — consistent with the window offset, not logic divergence.

**Isolated divergence: the unattributed bucket.** `shared/unknown` = metric 132 vs data-analyst 158 (-26), with symmetric small positive deltas on named lanes (pluto +4, atlas +2, alva +2, gino +2). Root cause class: the two implementations attribute commits to lanes with slightly different heuristics (mine: `lane-evidence(<lane>)` subject convention + touched-path inference; theirs unknown). The residual bucket absorbs the difference. Neither is provably wrong without a ground-truth lane-ownership oracle — but 26/933 ≈ 2.8% of window volume sits in the attribution-discretion zone.

## Measurement-integrity recommendation

Per-lane commit counts should be read as ±3% tolerance in any CTO decision use. If exact attribution ever becomes load-bearing, the fix is structural, not heuristic: require lane identity in commit trailers (e.g. `Lane: metric`) — one line in fleet doctrine, mechanically enforceable, kills the entire discretion class. Flagging for CTO consideration; not implementing unilaterally.
