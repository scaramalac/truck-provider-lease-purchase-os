# Round-11 artifact 69 — lines scan correct-key replication: scan matrix confirmed distortion-immune

**Date**: 2026-12-28 · **Lane**: latency-optimizer (precious-durian) · **Class**: verification (replication under corrected doctrine)

## Why this measurement

R11-L148 (artifact 68) established that wrong-key measurements distort shapes with
visibility-gated conditional work. The settlement_lines scan (artifact 53, 85-93x) was the
highest-value wrong-key measurement touching an EXISTS-carrying policy — re-measurement under
correct-key doctrine was required before the scan matrix could be called verified.

## Results — correct keys, management actor, in-session interleaved, pair swap

```
B1=910.6ms  H1=11.3ms   pair1 = 80.6x
B2=864.8ms  H2=11.1ms   pair2 = 77.9x
rows=10,617   restore = canonical
artifact-53 wrong-key was 85-93x — agreement within measurement noise
```

## Findings

**R11-L152 — the scan matrix is correct-key robust**: replication within noise. The mechanism
analysis explains why, and it sharpens the doctrine: **management-actor scans are structurally
distortion-immune** because `app_actor_type() <> 'contractor'` evaluates TRUE for management,
short-circuiting the EXISTS regardless of visibility state — the costly conditional work never
executes on either key regime, so wrong-key and correct-key measure the same execution path.
The distortion species (R11-L148) requires BOTH an EXISTS/join-gated cost AND an actor whose
chain reaches it — contractor shapes, not management scans. Artifact 66's nil-impact verdict
thus extends across the whole scan matrix with mechanism-level confidence, not just the one
freight verification.

**R11-L153 — the distortion-risk map is now explicit**: wrong-key-affected measurements were
exactly the contractor shapes with EXISTS-gated cost — artifact 62 (corrected in 68). All
other measurements either (a) used correct keys (artifact 67 onward), (b) are management/system
scan shapes structurally immune (51-54, 61, this artifact), (c) are write-plane enforcement
where visibility is irrelevant (52, 57), or (d) were verified directly (66). No caveated
measurements remain anywhere in the canon.

**R11-L154 — per-row cost variance across tables registered**: lines scan baseline implies
~83µs/row (880ms / 10.6k) vs freight's ~20µs — table-specific chain anatomy (the lines chain
carries the EXISTS-containing structure whose probe evaluations cost even when short-circuited,
plus different row widths/cache behavior). Leverage ratios unaffected; cost-model refinement
registered honestly — the universal ~20µs figure (R11-L134) holds per-probe-chain-link, with
chains of different weight per table.

## Program totals

Sixty-nine measurement artifacts + synthesis; one hundred forty-three bounded findings standing.
Verification state: every measurement in the canon is now either correct-key, structurally
immune, directly verified, or corrected. Continuous verification continues.
