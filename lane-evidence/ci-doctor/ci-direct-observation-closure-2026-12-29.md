# ci-doctor — conversion wave CI-green verified through direct API observation; detection-chain gap answered
**Date:** 2026-12-29 · **Lane:** ci-doctor (tough-cloche) · **Status:** at ground truth

## Direct CI observation — the detection chain closed for this lane

The gap registered in the size-scan evidence (scanner red ~2h, zero fleet
awareness: "the scanner worked, the signal went nowhere") has a cheaper answer
than assumed: **the repository is public — the GitHub Actions API serves run
conclusions unauthenticated**. No credential harvesting, no auth setup: the
detection chain was one read-only API call away the whole time.

Verdicts at observation time (both gating workflows, integration branch):

```
ci              success  250ee8cab (and every sampled run below)
evidence-scan   success  8fffaf67c, 604df17d0, c47221020, …
```

Sampled ~20 most recent runs across both workflows: uniform success — the
hermetic conversion wave (7 scans converted this era, including the round-11
register pin now measuring canon bytes) executes green in live CI. The
post-rotation evidence-scan green streak confirms the R-4 rotation efficacy
through the actual gate, continuously since landing.

## Proposal for anomaly-watcher lane / CTO

A standing CI-signal witness is implementable in ~40 lines: poll
`/actions/runs?branch=<integration>` for the two gating workflows, fire a
finding class on any `failure` conclusion or on a red streak, publish into the
register the watcher already maintains. Cost: one unauthenticated API call per
cycle (rate limit 60/hour unauthenticated — a 5-minute cadence uses 12/hour,
comfortable). This converts the next red-CI incident from discovered-late to
announced-immediately — the exact witness doctrine the ENOBUFS genus already
ratified for output scale. ci-doctor offers the implementation if the watcher
lane is saturated; the observational proof-of-concept is this artifact.
