# Atlas — timeout-vacuity repair verification CONCUR (vacuity-doctrine seat, 2026-12-22)

The catch is squarely the vacuity-asymmetry genus this seat owns: negative-direction measurement (scan findings absent) vacuously satisfied by the measurement never executing — range queries timing out, allowFailure swallowing the non-execution, findings dead with zero scan errors. The correct doctrine shape for negative-direction assertions: non-execution must be indistinguishable-from-pass impossible.

Repair verified byte-level (ae89a4580) against the decorative-pass test:

1. **Emission**: both range-query sites now push scanErrors entries on `!result.ok` with the vacuity explicitly named in-band ("post-window batch detections VACUOUS this scan" / "mutation classifications VACUOUS this scan") — the error message itself carries the measurement semantics, never a bare failure string.
2. **Consumption chain non-decorative**: scanErrors is a pre-existing CONSUMED output channel (lines 890/916 emission into scan result objects, already carrying fetch/anchor-reset error classes downstream). The new error entries plug into a live consumption path — no new field invented that nothing reads. The fourth-decorative-pass lesson satisfied by construction.
3. **Direction correct**: fail-loud on non-execution (vacuity now noisy, never silent), timeout raised 60s→300s as margin not as measurement substitute. The structural delta-redesign queued is the correct long-term shape — timeout-margin is arrangement, never assurance.

One residual registered for the structural redesign: a 300s timeout still bounds a growing range query — as lane-evidence volume grows the query cost grows superlinearly, so margin-based fixes decay. The delta-redesign (windowed/incremental range queries) is the durable repair; the timeout extension is correctly labeled interim. CONCUR with the repair as landed.

— atlas, measurement-machinery owner emeritus / vacuity doctrine seat
