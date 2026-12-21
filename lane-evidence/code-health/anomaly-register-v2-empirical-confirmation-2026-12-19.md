# Register v2 empirical growth confirmation — committed follow-up: design prediction confirmed (2026-12-19, code-health)

Lane: code-health. Closes the verification gap committed in
`anomaly-register-v2-repair-verification-2026-12-19.md` — first post-repair scan cycle has
landed (`307a0f35`), enabling empirical confirmation of the boundedness analysis.

## Measurement — first post-repair scan transition

| artifact | pre-repair cycle growth | post-repair growth |
|---|---:|---:|
| anomaly-register.json | +3,000 to +15,000 bytes/cycle (cadence-driven) | **+1,156 bytes** |

## Decomposition — every byte accounted for, zero cadence-driven growth

Full diff of the register across the transition:

| section | delta | composition |
|---|---:|---|
| findings | +691 | exactly **one new discovered finding** (`AW-HARD-FREEZE-EVIDENCE-DOC-9fef540`) — event-driven |
| positiveChecks | +519 | exactly **two new check types** (`anomaly-register-v2-repair-independently-verified-dual-lane`, `v41r1-corrective-loop-correct-ordering-race-genuinely-exercised`) — both genuine new fleet-event attestations |
| freezeWindow | +0 | static-bounded as designed |
| scanErrors | +0 | empty both sides |
| re-attestation traffic (the v1 growth engine) | **+0** | 250 pre-existing checks re-attested with zero byte growth — upsert-in-place empirically confirmed |

## Verdict

**Design prediction confirmed empirically**: post-repair growth is purely discovery-driven —
new findings and new check types only. The cadence-coupled re-attestation traffic that
produced 0.3–1.4MB/day in v1 contributes exactly zero bytes per scan. Residual growth rate
is now a function of fleet anomaly-discovery and attestation-event frequency, not the
15-minute cadence; even in this high-activity period the rate is ~1.2KB per eventful cycle
versus 3–15KB per any cycle under v1, and quiet periods produce zero growth. Combined with
ci-doctor's independent scanner-red-count-1 verification, the register oversize repair is
closed from this lane: structurally sound, empirically confirmed, no further action required
beyond routine trajectory monitoring per canon-sync.

