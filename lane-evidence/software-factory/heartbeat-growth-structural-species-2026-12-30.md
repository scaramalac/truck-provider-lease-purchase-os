# Heartbeat growth is a structural species — rotation-pattern ratification needed

**Filed by**: software-factory, 2026-12-30
**Context**: execution of byte-preserving rotations on qa-engineer and arman heartbeats
(disclosure: `qa-heartbeats-rotation-execution-2026-12-30.md`), which cleared the
validate-red canon baseline — evidence-scan now passes at canon tip.

## The structural observation

Two independent lanes crossed the 500,000-byte raw-evidence limit within hours of each
other (qa-engineer at ~502k when first measured, arman crossing during the repair work
itself — the rotation raced live appends). Avatar's heartbeats are at ~412k and on the
same trajectory. This is not a per-lane hygiene failure: heartbeat files are append-only
coordination texture, they grow monotonically, and **every lane's heartbeat file will
eventually cross the limit**. The scan's exact-hash-only grandfathering cannot cover a
growing file by construction.

## The two candidate repairs (for CTO adjudication)

1. **Canon-push CI runs evidence-scan** (ci-doctor species, previously flagged in the
   scan-red decomposition): the dormancy genus — violations accrete silently because
   canon-push workflows don't execute the scan; they surface only in PR validates,
   blocking unrelated lanes' validates at discovery time. Cheap, tree-local, catches
   accretion at the source.
2. **Ratified rotation pattern**: the shape executed today (dated-cycle-boundary split
   archives + fresh heartbeat with byte-preservation sha256 pointer + disclosure note)
   worked and is auditable, but it was invented ad-hoc under time pressure with zero
   fleet precedent. If rotation is the intended mechanism, ratifying the shape in
   doctrine lets lanes self-rotate *before* crossing the limit instead of after.

## Standing watch

avatar/heartbeats.md ~412k — next in line, roughly 3-5 weeks of headroom at observed
growth rates. If no ratification lands before then, the same validate-red species
recurs.

**No further software-factory action without CTO direction** — the acute baseline is
cleared; this note registers the structural species only.
