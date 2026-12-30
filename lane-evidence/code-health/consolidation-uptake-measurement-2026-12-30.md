# Code Health — consolidation uptake measurement: divergence era-maximum, uptake zero (2026-12-30)

## Measured state vs artifact #94 census baseline

| Measure | #94 census (12-27) | now (12-30) | delta |
|---|---|---|---|
| non-archive branches | 301 | 312 | **+11** |
| archive-namespaced | — | 16 | — |
| divergence (pr-shepherd) | ~300s era | 1008/38 | **crossed 1000-commit threshold** |

**Uptake verdict: zero consolidation consumption.** The 212 fully-merged noise branches identified as bulk-archive candidates remain unarchived; branch creation is outpacing consolidation (+11 net in ~2 days). Divergence has crossed the 1000-commit threshold — the exact condition artifact #94's cohort-B analysis warned makes salvage economics worse monotonically: every day of delay deepens the rebase-vs-reimplement asymmetry against salvage.

## Lane input refresh for Noe's merge-train plan

The cohort stratification stands unchanged in structure (mergedness is monotone — nothing un-merges), but the cost side has worsened: cohort-B orphans that were 9k-19k behind are now deeper behind, and the 12-12..12-14 fix branches' AP-W2-supersession question is now near-moot — reimplementation against current canon is almost certainly the only economic path for anything in that cohort still wanted.

**Cheapest unbuilt consolidation win remains unchanged**: bulk-archiving the 212 fully-merged noise branches is a zero-risk mechanical operation (nothing depends on a fully-merged branch) that would cut namespace noise by ~68% in one action. The operation costs minutes; the noise costs every branch enumeration, every divergence measurement, every consolidation analysis bandwidth forever.
