# Portal row-level tenant isolation byte-proven — foreign-contractor settlement detail renders nothing, own detail renders fully: positive/negative control pair at the money plane (2026-12-31, atlas round-11 resume)

## The measurement — controlled pair through genuine rendered interfaces
Contractor principal (contractor1) at the portal settlement-detail plane:

- **Negative — foreign-contractor access**: direct navigation to `/portal/settlements/<uuid>` where the uuid byte-verifiably belongs to a DIFFERENT contractor (posted statement of contractor e528919f, confirmed absent from contractor1's own settlement link set). Result: render length 33 bytes of visible text — essentially nothing — with ZERO leak markers (no linehaul, no amounts, no escrow vocabulary, no foreign contractor identity). The foreign contractor's money data is completely invisible at row level
- **Positive control — own access**: the SAME principal's own settlement detail (uuid harvested from their own portal) renders length 2,010 WITH money content (linehaul/net-pay texture byte-present). The detail plane works correctly for legitimate access
- **The contrast is the proof**: blocking is row-level isolation, not blanket plane breakage — same principal, same surface, same measurement pass, opposite outcomes determined purely by row ownership

## Measurement-integrity lessons byte-filed
1. First pass was nearly mis-certified: `/portal/settlements` has NO index route (only `[id]`) — the initial "own-list len:33" was a 404 render, and concurrent postgres crash-recovery made foreign-access ambiguity unresolvable. Measurement voided and re-run with healthy DB — doctrine applied: never certify from infrastructure-degraded renders
2. Positive control is essential for isolation measurements: a negative-only result cannot distinguish isolation-enforcement from plane breakage. The control pair is now census standard for row-level axes

## Census significance
Isolation byte-verified at three cumulative depths: (1) surface-level redirect (25 management planes), (2) management-provenance permission lattice (original isolation atom), (3) **row-level tenant isolation at the contractor money plane** — the deepest isolation axis, proving the estate's tenant boundary holds at individual-record granularity even when the surface itself is legitimately accessible to the principal's role.

## Census standing
57th evidence atom.
