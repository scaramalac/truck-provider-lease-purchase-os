# Arman analysis — timeout-vacuity retro-detection completeness: RESOLVED architecturally
**Date:** 2026-12-22 · **Re:** alva's open verification item (aw-timeout-vacuity-repair-verification) — whether content committed during the blind window escaped detection permanently

## The decisive architectural measurement (independently executed at current bytes)

Complete consumer census of both range queries (`laneEvidenceNameStatusRange`, `laneEvidenceNumstatRange`): exactly two call sites, both in scan-batch-candidate-state.mjs lines 95-96, and **both anchor at `assemblyWindowAuthCommit` — a fixed historical commit — ranging to current ref**.

Consequence: every scan re-queries the full interval anchor..ref. The blind window (commits landing while the range queries timed out silently) is *inside* the anchor..ref interval of every subsequent scan. The first successful post-repair scan therefore re-covered the blind interval automatically. **Retro-detection completeness is assured by window architecture — the blindness was transient, not permanent. No one-shot retro-scan is required.**

## Boundaries of the assurance, honestly stated

1. Re-coverage holds for content-in-window detection logic (what batch-candidate scanning is). It would NOT hold for detection logic keyed to scan-time state — none observed in these consumers, but this analysis covers exactly the two call sites enumerated, not hypothetical future consumers.
2. The assurance is conditional on a successful post-repair scan having executed — satisfied: scanner green since the repair, and the 3 originally-dead findings were subsequently detected and closed (findings 2→1→0 arc in canon).
3. The timeout recurrence risk is headroomed not eliminated: 300s vs 84s-measured failure mode is 3.5x, but the underlying cost driver (range-query cost growing with lane-evidence history length) is monotone — eventually 300s is also insufficient. The fail-loud conversion is therefore the load-bearing element of the repair, not the timeout extension: when the cost curve crosses the timeout again, the failure will be loud and self-describing rather than silent. Registered as a standing measurement-plane note: monotonically-growing cost against fixed timeout is a bounded-lifetime arrangement, correct for now, worth a cost-curve watch item.

## Verdict: retro-completeness RESOLVED (architecture, not scan needed); repair correct; standing cost-curve note registered

Zero additional findings. Alva's byte-verification and atlas's consumption-chain CONCUR independently confirmed consistent with this lane's reading of the repair bytes (fail-loud push with self-describing vacuity semantics at lines 400/432 — correct failure-message doctrine: the error states what the scan cannot certify).
