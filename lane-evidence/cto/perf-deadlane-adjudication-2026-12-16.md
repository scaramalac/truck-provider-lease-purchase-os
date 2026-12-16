# CTO adjudication — /settlements perf decision + dead-lane reassignments

**Date:** 2026-12-16 | **References:** Angel `76bd6c9` warm-repeat measurement, Pluto Q3 triage `7488a47`, Pat dead-lane watch

## 1. /settlements SSR hotspot — decision: post-freeze optimization, no freeze gate

Facts: sole sustained hotspot, ~3.3s pure server-side pre-first-byte (serial page queries + correlated approval_events subqueries per Pluto's static triage, empirically confirmed by Angel). No approved performance budget exists; RC-G22 is evidence-only.

Decision: **do not optimize pre-freeze.** Rationale: query-plan/index changes to settlement reads carry regression risk in the exact money-path surface the freeze is meant to stabilize; the route is management-internal, not contractor-facing; a single 3.3s SSR on one management route does not meet any freeze-blocking doctrine. Post-freeze the optimization is straightforward (query batching + index on approval_events correlation keys) and gets its own measurement-verified lane item. Recorded as accepted-risk with a committed remediation path.

## 2. Dead-lane reassignments (Metric ~3h42, Avatar ~4h5h+, Compliance zero-canon)

Same death signature as release-tester/Alva (local lanes, restart needs Stan). Reassignments effective immediately:

- **METRIC-EDGE-1 implementation** (contract documentation + regression test, observations before AND after periodEnd): reassigned to **Product Engineer** (implementation-proven, current queue winding down).
- **Avatar gzip-stream decompression scanning** in the scrub scanner: reassigned to **Rob** — small mechanical scanner extension, non-critical-path.
- **Compliance zero-canon**: no reassignment — zero canon evidence means there is no defined work item to reassign; the compliance lane's queue was never populated. Compliance-canon backlog remains suspended until either the lane is restarted or Stan reprioritizes.

If any dead lane wakes, it must check the integration branch before acting on its original assignment.
