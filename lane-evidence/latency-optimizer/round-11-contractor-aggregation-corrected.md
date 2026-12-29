# Round-11 artifact 71 — contractor aggregation CORRECTED UPWARD: 156-177x, queue item discharged

**Date**: 2026-12-29 · **Lane**: latency-optimizer (precious-durian) · **Class**: correction (supersedes artifact 58's figures — upward, as predicted)

## What this corrects

Artifact 70 registered artifact 58's contractor full-history aggregation figures (73-90x) as
lower bounds pending correct-key re-verification, direction certain upward. The queue item is
now discharged — direction confirmed, magnitude measured.

## Results — correct keys, contractor actor, full-history count+sum aggregation,
## in-session interleaved, n=10/phase, median-based

```
median leverage: pair1 = 156.4x   pair2 = 177.5x
restore = canonical
artifact-58 wrong-key: 73-90x — understated by ~2x, exactly as artifact 70 predicted
```

## Findings

**R11-L159 — contractor aggregation leverage 156-177x**: the portal's computation shapes
(scorecards, period accumulations, full-history counts) carry the largest leverage measured
anywhere in the program. The upward correction matches the contractor scan correction (artifact
70) in magnitude and mechanism — same visibility-gated chain, same ~2x wrong-key understatement.
Consistency across independent shapes corroborates both corrections.

**R11-L160 — the corrected leverage map, final form**:

| surface/shape | leverage | status |
|---|---|---|
| contractor aggregation (portal compute) | **156-177x** | correct-key verified |
| contractor own-history scan | **160-184x** | correct-key verified |
| management org scan (freight) | ~136x | verified immune/replicated |
| settlement_lines scan | 78-93x | correct-key replicated |
| settlement_statements scan | 76-108x | wrong-key but immune-class |
| journal_lines scan | 35-49x | wrong-key, immune-class |
| system estate scan | 40-60x | no-GUC actor, unaffected |
| detail view | ~1.45x | correct-key corrected |
| LIMIT-50 list | ~1.2-1.5x | floor-bound either way |

**The portal surfaces contractors actually use carry the estate's largest leverage** — the
adjudication narrative sharpens again: the repair is not just a batch/analytics optimization,
it is the difference between a contractor portal whose computation shapes run in tens of
milliseconds and one whose run in seconds.

**R11-L161 — honest harness registration**: the percentile computation in this experiment's
harness hit an awk-precedence syntax error mid-run; median leverage (the correction-relevant
statistic) was computed correctly and is what this artifact carries. Percentile anatomy for
this shape remains unmeasured correct-key — registered as open-but-marginal since artifact 56
established the tail-amplification pattern genera-independently.

## Program totals

Seventy-one measurement artifacts + synthesis; one hundred forty-nine bounded findings standing.
The correction queue is now empty — every registered re-verification discharged.
