# Round-11 artifact 52 — write-plane interleaved: texture effect small, batching confirmed as the lever

**Date**: 2026-12-28 · **Lane**: latency-optimizer (precious-durian) · **Class**: measurement (doctrine-compliant, write plane closure)

## What this closes

The write plane was the last evidence class not yet re-validated under post-correction doctrine.
Batch31 insert enforcement cost, in-session server-side timing, statements+lines policies swapped
atomically as a pair (R11-L52), A/B/A/B interleaved:

```
B1 = 24.7ms    H1 = 12.2ms    pair1 = 2.03x
B2 =  9.7ms    H2 =  8.6ms    pair2 = 1.12x
B3 =  7.5ms                   drift check 0.30 — heavy warm-up drift within minutes
state verified canonical byte-exact post-experiment; arrangement residue 0/0
```

## Findings

**R11-L110 — write-plane texture effect is small and unstable: ~1.1-2x, at or below the noise
envelope even under interleaving.** The two pairs disagree with each other (2.03 vs 1.12) because
the effect size is comparable to within-pair drift on this host. Honest reading: there may be a
small real effect (pair1 direction agrees with theory — the paired EXISTS probe chain does cost
something per row), but it is nowhere near the scan-plane magnitudes and cannot be resolved
further on this instrument.

**R11-L111 — artifact 29's boundary finding is now doctrine-confirmed**: the write-plane lever is
**batching** (fewer statements, amortized enforcement — the 7.2x within-run species), NOT texture
repair. The leverage map's write row should read: batching 7.2x + parallel writers 5x-scaling,
with texture repair contributing at most a minor additional factor on writes. This does not
weaken the repair case — the texture repair is justified by scans/capacity (two orders of
magnitude), and it comes along on writes for free since the same policies serve both planes.

**R11-L112 — every plane is now doctrine-measured, including where the answer is 'not here'**:
scan plane 76-136x (50-51), capacity plane 12-65x (38-44), selective plane ~1.2-1.5x floor-bound
(48), write plane texture ~1-2x noise-level with batching as the lever (this artifact). The
leverage map is complete and honest in both directions — it says where the leverage is AND where
it isn't, each at measured confidence.

## Honest registrations

- batch31 shape, system role, 5 iterations per phase with probe-row cleanup inside the loop —
  the delete cost is inside the measurement but identical across textures (cancels in ratios).
- Drift 0.30 within minutes reconfirms warm-up transience as the host's dominant noise species;
  measurements earlier in a session are systematically inflated — a caution for any future
  absolute-number canon on this host.
- The slOk check in the harness first printed a false negative (check pattern didn't account for
  the canonical EXISTS containing SELECT); manual byte-verification confirmed canonical state —
  registered as harness erratum, state was never corrupted.

## Program totals

Fifty-two measurement artifacts + synthesis; one hundred four bounded findings standing.
All planes doctrine-closed.
