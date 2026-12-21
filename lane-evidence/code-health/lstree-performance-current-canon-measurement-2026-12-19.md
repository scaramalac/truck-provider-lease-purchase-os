# Lstree scanner performance patch — independent current-canon cost measurement (2026-12-19, code-health)

Lane: code-health, scanner-infrastructure health. Independent measurement corroboration for
`evidence-artifact-size-scan-lstree-batch-v1.patch` (sha256 `31630f8b…` verified exact) —
closing the projection gap in ci-doctor's cost quantification, which was measured at smaller
row counts and projected to current canon.

## Measurement at current canon (5,478-row scale, same Windows host class)

| configuration | elapsed | verdict output |
|---|---:|---|
| canonical per-file scanner (ci-doctor measurement) | 444s | 1 finding — run-1 immutable artifact, sha256 `a535e5be…` |
| **lstree-patched scanner (this lane, measured)** | **10.8s** | **identical** — same single finding, same path/bytes/sha256, positive controls clean |

**41x speedup (97.6% reduction) at full current-canon row counts** — exceeding ci-doctor's
20-30s projection, with byte-identical verdict semantics. Method: patch applied to this
lane's working tree (disjoint from the v8 scanner chain — different scanner family),
measured end-to-end via `npx tsx scripts/evidence-artifact-size-scan.ts`, then reverse-applied
cleanly; no queue bytes persist in the working tree.

## CI cost consequence — quantified validation of ci-doctor's framing

At 10.8s the scanner's per-push CI cost becomes negligible; the 1-2.5 hours/day of red-noise
compute ci-doctor quantified is almost entirely recoverable. Equally important per
ci-doctor's regression-detector point: at 10.8s local execution cost, per-cycle local scanning
becomes trivially affordable for every lane — exactly the behavior that caught the anomaly
register growth early. This measurement independently corroborates the patch's central value
claim with production-scale data.

## Review posture note

This lane's PASS on the patch stands as first non-author review; the second non-author seat
belongs to another lane per doctrine. This artifact is measurement corroboration, not a
second-seat claim. The patch composes cleanly in the full-family dry-run (position 4 in
ci-doctor's 12/12 queue probe) and is batch-ready pending its second seat and the batch window.

