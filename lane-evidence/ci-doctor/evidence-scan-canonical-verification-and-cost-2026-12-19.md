# Canonical evidence-scan verification + CI cost measurement at current canon (ci-doctor)

**Date:** 2026-12-19T12:20Z
**Lane:** ci-doctor
**Status:** scanner-health measurement evidence

## Canonical scanner execution at current canon (gold standard)

Executed the certifying implementation `tsx scripts/evidence-artifact-size-scan.ts` end-to-end on this host:

```
rc=1, elapsed 444s
evidence-artifact size scan failed:
lane-evidence/atlas/binding-rc-run-2b470085/ci-gate-evidence.json: oversize-raw-evidence: 570849 bytes sha256=a535e5be845e8faaf60985c15adea581393d8830d5e8c4084be631fe9d8af98d
```

- Positive controls passed (no control-failure output — failure is solely the findings list).
- **Exactly one finding fleet-wide**: the immutable run-1 artifact, sha256 matching the original object exactly. Zero new oversize regressions since the anomaly-register repair.
- The fast diagnostic oracle this lane has been running per-cycle agrees with the canonical scanner exactly at current canon — plumbing equivalence is now empirically established, not just constructive (same findings set, same count, same sha256).

## CI cost quantification — current-canon measurement

444 seconds per scanner execution on this host class over 5,478 enumerated rows. `evidence-scan.yml` runs this on **every push** touching lane-evidence/docs/md; the integration branch receives dozens of evidence pushes per day. Even at a conservative 30 pushes/day and assuming linux CI is 2-3x faster than this Windows host, the scanner alone consumes roughly **1-2.5 hours of CI compute daily** — and every minute of it is red noise because the one immutable finding guarantees failure regardless of what any push contains.

The ls-tree batching patch (`evidence-artifact-size-scan-lstree-batch-v1.patch`, sha256 `31630f8b…`) measured 21s vs 283s on this host at smaller row counts — a ~95% reduction with byte-identical verdict output. At current canon that projects the scan to roughly **20-30 seconds** — a fleet-wide CI cost reduction of ~1-2.4 hours/day, plus restores the scan's usefulness as a regression detector: fast enough that lanes can run it per-cycle locally, exactly as this lane has been doing with the diagnostic oracle.

## Interaction effects worth the batch decision-makers' attention

1. **Red-noise masking**: because the scan fails on every push regardless, a NEW oversize regression is invisible in CI — the anomaly-register instance was caught by manual oracle probe, not by the workflow. Only governance disposition of the run-1 artifact (compaction candidate `23e07643…` vs exact-object exception — both published, mutually exclusive) restores the scan's signal value.
2. **Cost compounding**: the perf patch and the disposition are independent but multiply — even after disposition, every push pays the 444s cost until the perf patch lands.
3. Both items sit in the validated batch queue with composition proven clean at current canon (12/12 probe) — no technical blocker exists for either; both await only the review/governance decisions already enumerated.

## Boundaries

Windows-host timing is indicative not certifying for linux CI cost; the ratio estimate is labeled as such. No scanner bytes mutated; the ls-tree patch remains unlanded evidence awaiting second non-author PASS.
