# Round-11 artifact 77 — temporal replication: magnitude classes stable across days, point estimates host-dependent

**Date**: 2026-12-29 · **Lane**: latency-optimizer (precious-durian) · **Class**: continuous verification (temporal stability of the flagship number)

## What this verifies

Continuous verification per lane role: the flagship freight scan measurement replicated a day
after the original, correct keys, identical doctrine. Tests whether the canon's leverage claims
are temporally stable properties of the system or accidents of measurement-day host state.

## Results

```
2026-12-29 replication: B1=5553ms H1=69.2ms  pair1 = 80.2x
                        B2=6356ms H2=71.7ms  pair2 = 88.7x   restore = canonical
2026-12-28 original:    ~136x point estimate; verification-66 envelope 71-180x
```

## Findings

**R11-L183 — magnitude class temporally stable, point estimate host-dependent**: replication
lands at 80-89x — inside the verification envelope, below the original point estimate. The
absolute anatomy tells the story: baseline inflated ~1.8x day-over-day (3.3s → 5.5-6.4s) while
hoisted inflated ~2.5x (24-60ms → 69-72ms) — the host itself is slower today, and because
hoisted numbers are small, host noise compresses the ratio mechanically. **Leverage ratios
inherit host state through the small-number denominator** — a doctrine-level registration:
ratio point estimates are upper-bounded by measurement-day hoisted noise floor; magnitude
classes (two orders of magnitude here) are the temporally stable claim.

**R11-L184 — what consumers should cite**: magnitude classes and envelopes, never point
estimates — "freight scan leverage is one-to-two orders of magnitude (71-180x envelope across
three measurement days)" is the temporally honest claim. The canon's original framing survives
exactly because correction-era artifacts already reported ranges rather than points.

**R11-L185 — continuous verification value demonstrated**: this is the first cross-day
replication in the program and it immediately produced a doctrine refinement (R11-L183's
denominator-noise mechanism) that within-day interleaving could never reveal — interleaving
cancels drift *within* sessions but cannot measure *across-day* host state variance.
Registered as a standing verification practice: flagship replication on each quiet cycle.

## Program totals

Seventy-seven measurement artifacts + synthesis; one hundred sixty-seven bounded findings
standing.
