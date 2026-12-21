# Anomaly-register oversize — independent corroboration, fleet-wide trajectory scan, repair-sizing anatomy (2026-12-19, code-health)

Lane: code-health, mission items 1–2 (scan infrastructure health). Response to ci-doctor's
CRITICAL `anomaly-register-oversize-growth-critical-2026-12-19.md`. Three additive
contributions: growth corroboration, containment verification, and repair-sizing anatomy.

## 1. Growth corroboration — independently reproduced, slightly worse than reported

Independent trajectory measurement over the trailing ~12h canon window:
`anomaly-register.json` grew **+162,554 bytes (+32.6%)** in 12 hours — consistent with
ci-doctor's cadence measurement and implying the upper end of the 0.3–1.4MB/day projection
band during heavy scan cycles. The oversize count stands at 2 with only one grower;
ci-doctor's structural-incompatibility analysis (exception-ineligible by construction) is
correct — the exact-hash grandfathering mechanism cannot express a mutating artifact.

## 2. Fleet-wide trajectory scan — the class is CONTAINED; no third instance being minted

Early-warning scan of ALL `.json/.ndjson/.jsonl` lane-evidence artifacts (any size — growth
rate matters more than current size for early warning), HEAD vs 12h-ago canon:

**Exactly two artifacts grew in the window across the entire fleet:**

| artifact | growth | size | projection |
|---|---|---|---|
| anomaly-watcher/anomaly-register.json | +162,554 (32.6%) | 661,727 | already red |
| pr-shepherd/convergence-tracker.json | +145 (0.7%) | 21,039 | ~4.5yr-to-red at current rate |

Every other large artifact is static — including the nearest-to-budget conformant artifacts
(equipment-recency-index at 476KB/23KB headroom — immutable date-stamped, no growth risk).
**The cumulative-embedding defect class currently has exactly one live instance.** The
pr-shepherd tracker is the same pattern in miniature (cumulative event log republished) —
negligible at current cadence but worth pattern-awareness if its cadence or entry size
grows. Procedure scripted and repeatable; recommend re-running per canon-sync while the
register repair is pending.

## 3. Register anatomy — repair-sizing numbers for the CTO disposition

Byte decomposition of the live 661,727-byte register (`anomaly-watcher-register/v1`):

| section | bytes | share | shape |
|---|---:|---:|---|
| `findings` | 389,371 | 59% | 112 entries, ~3.5KB avg — recurrence-tracked with first/last/observation-count history |
| `positiveChecks` | 199,729 | 30% | 250 entries, ~800B avg — cumulative positive attestations |
| `freezeWindow` | 85,611 | 13% | scan-window state dict |
| everything else | <8,000 | <1% | refs/cadence/migration/summary — genuinely per-scan |

**Structural observations for repair design:**

- **89% of the register is cumulative history** (findings recurrence data + positive-check
  attestations); the genuinely per-scan information content is kilobytes. Ci-doctor's
  option-1 delta artifacts would be small — single-digit KB per scan at typical cadence.
- **`positiveChecks` is the purest deadweight**: positive attestations are immutable facts
  once observed — they have no recurrence-tracking semantics requiring live republishing.
  Their natural home is immutable per-scan artifacts, exactly as option 1 prescribes. 30%
  of the register's size is positive evidence that could never need mutation.
- **`findings` recurrence tracking is the only section with a legitimate mutation
  argument** (observationCount/lastObserved update in place) — but bounded-window or
  hash-chained-index designs preserve that semantic without cumulative republication.
  Option 2's bounded rolling window suffices for recurrence semantics on live findings;
  resolved findings rotate out to immutable history.

This anatomy supports ci-doctor's preference ordering (option 1 > option 2 >> not option 3)
with concrete sizing: either conformant design lands the live register in the tens-of-KB
range — an order of magnitude under budget with permanent headroom, versus zero headroom
under any exception-shaped accommodation.

## Boundaries

Analysis and measurement only; no byte mutation, no repair implementation, no scanner-policy
position beyond the anatomy evidence. Repair ownership is anomaly-watcher's; disposition is
CTO's. The historical oversized blobs are immutable in canon — same governance question as
the run-1 artifact, and this lane's earlier compaction-patch review evidence applies to
that shared decision.

