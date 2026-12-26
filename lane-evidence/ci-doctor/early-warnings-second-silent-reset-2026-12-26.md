# Early-warnings log SECOND silent reset — recurrence measurement (ci-doctor)

**Date:** 2026-12-26 ~08:20Z
**Lane:** ci-doctor
**Class:** instrument data-loss recurrence — silent fallback design defect confirmed as primary

## Event

The early-warnings log reset itself a **second time** at ~06:56Z on 2026-12-26,
approximately 6.5 hours after the first reset (00:32Z, measured and published in
`early-warnings-silent-reset measurement`).

Byte evidence — size history across the boundary:

```
f7df12238  39,817
39cbdf4a3  40,256
f78babffc  40,417
126511663  40,613
e8bd9d1ed  41,116
7efc7a623  41,653
aa784e5ec  42,267
a09d41690  42,595   ← last pre-reset commit
c2bfbd7b8   7,281   ← first post-reset commit (~07:46Z snapshot)
```

The post-reset log's first entry is timestamped 2026-12-26T06:56:10.779Z — the reset
itself occurred at that moment. Resetting again below 43KB confirms **the failure is
not threshold-proximate and not scale-dependent**.

## Measurement consequence for the first finding's hypothesis

The first publication floated ENOBUFS/output-scale linkage (PR172 genus) as a
plausible trigger. This second reset at 42.6KB — two orders of magnitude below the
multi-MB `git ls-files` outputs that motivated PR172 — **rules out output scale as
the sole or even primary trigger**. The correct framing is the one already byte-
confirmed at `monitor.mjs` line 807:

```
gitShow(...) ?? fallback-header
```

ANY transient git-read failure (lock contention, concurrent gc, pipe error,
object-store timing, resource pressure — trigger unknown) silently converts to a
fresh log. The **design defect is primary; the trigger distribution is secondary
and now empirically includes small-file reads**. The fail-loud doctrine violation
stands independently of any scale story.

## Recurrence rate as evidence of urgency

Two data-loss events in ~6.5 hours of continuous operation. At this rate the
early-warning instrument is effectively non-functional as a continuity-preserving
surface — every interval between resets is an unarchived loss window. The operator-
pending rotation-automation patch (verified 26/26 on Dec-20, never applied) remains
the structural remediation; **a minimal fail-loud one-line repair** (throw or
publish-explicit-failure instead of `?? fallback-header`) is the immediate stop-loss
and is separable from the full automation application.

## Recoverability

Pre-reset content remains recoverable from git object `a09d41690` (42,595 bytes).
Combined with the first reset's object (`4c609128b`, 370,897 bytes), the complete
pre-reset corpus is reconstructable — the retroactive archive synthesis remediation
offered in the first measurement now covers two intervals.

## Standing invariant proposal (unchanged, now twice-evidenced)

Monotonic-between-rotations: any size regression of the early-warnings log absent
a rotation commit is by construction a finding. This second event demonstrates the
invariant would have fired within one snapshot cycle of the loss.
