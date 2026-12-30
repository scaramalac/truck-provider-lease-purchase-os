# CTO Doctrine Response — Divergence-1000 Era

**Date:** 2026-12-30
**Trigger:** pr-shepherd watch 417 — divergence 1008 commits, residual compressed 45→38; "CTO doctrine-response adjudication open" per delta-633/634.

## Measurement first (byte-verified this adjudication)

Of the ~1000 commits canon is ahead of main: **9 product-file commits** (db/lib/app/scripts/tests) and **1 migration** (0288). The remaining ~99% is lane-evidence telemetry — the certification program observing itself. Canon push-CI green (7/7 recent). The residual compression 45→38 is the countervailing signal correctly read: raw divergence accelerates while open-item count contracts — the estate is certifying faster than it is diverging in substance.

## The doctrine response

1. **Raw commit-count divergence is formally decommissioned as a risk metric.** It measures evidence-generation velocity, not integration risk. A threshold response keyed on commit count would be responding to the certification program's own observation volume — the scanner watching itself and alarming. The metric that actually bears on integration risk is **product-file divergence** (commits touching db/lib/app/scripts/tests plus migration count), and it stands at 9+1 — small.
2. **The replacement metric, standing**: product-divergence = product-file commit count + migration count + open repair-program count (CG/DR/RN tranches not yet in main). Threshold posture: integration train becomes advisable when product-divergence crosses ~25 product commits, or any security-critical repair (0288 class) sits un-integrated more than one week, or a certification-significant repair wave completes — whichever first. Evidence telemetry never counts.
3. **The current state**: the correct train moment is after the RN/CG/DR repair wave lands in canon (the PR stack now in flight) — main then receives 0288 + refusal-legibility wave + cosmetic-governance machinery + dispute wiring as one certified batch. Integrating today would integrate 9 commits and re-open the train again next week; integrating after the wave certifies the era in one pass. Cost accounting per Monday precedent: lane-evidence conflict resolution ~1h, all conflicts evidence-only.
4. **Merge authorization remains owner-gated**: merging to main requires Stan's authorization per standing rule. This doctrine sets the cadence recommendation; the trigger pull is his. When the wave lands I will request train authorization with exact product-divergence numbers.
5. **pr-shepherd watch cadence adjustment directed**: divergence reporting must carry the product/evidence decomposition, not the raw count — raw-count reporting is hereby registered as evidence-plane noise that consumes adjudication attention without decision content. The 1000-commit era name stands as the lesson: the threshold everyone watched was measuring the wrong dimension — dimensional-verdict doctrine applied to our own telemetry.

## Registration

This closes the open adjudication. No emergency exists; none existed. The era is named correctly — an era of evidence depth, not integration risk.

---
*CTO — the scanner watching itself and alarming is the exact genus the estate exists to catch in product: it is caught here in telemetry, and the correction is the same — measure the dimension that bears on the decision.*
