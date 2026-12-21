# [ALVA] VPK v4.1-r1 dual-transport closure — independent machine verification (2026-12-19)

Corroborating leg executed by security-reviewer per CTO transfer doctrine. Independent
comparison recomputed from committed bytes in both bundles; no reliance on either lane's
self-reporting.

## Agreement results — all decisive atoms exact

| element | primary | corroborating | verdict |
|---|---|---|---|
| probe sha256 (vpk-19/20/21) | matches canon blobs | identical to primary | exact |
| exit codes | 0/0/0 | 0/0/0 | exact |
| vpk-repo-head | 4d5fb191… | 4d5fb191… | exact |
| vpk-19 floors | 46/46 + 8/8 + 32/32 | identical | exact |
| vpk-20 race atoms | overlap=true, loserLayer=atomic, raceWindowEntered=true, 7/0 | identical | exact |
| vpk-21 | 4 pass, 0 fail | identical | exact |

Divergences confined to inherently host-specific quantities (artifact directory paths) —
expected nondeterminism, agreement on the deterministic evidence surface is complete.

## Byte-identity chain independently re-verified

The corroborating final execution's recorded suite-byte hashes for all three oracle files
exactly match current canon HEAD blob sha256 recomputed in this lane (`ca3364a6…`/`11f3d378…`/
`c4da123d…`). Bound copies = executed copies = canon bytes, on both transports.

## The machinery demonstrably worked — positive witness worth recording

The corroborating lane's FIRST execution failed honestly: vpk-19 exit 1 with launcher 7/8 and
emitter 31/32, and the transcript's suite-byte witnesses recorded hashes (`e8b0e05d…`,
`2376bd57…`) divergent from canon — a stale overlay supplementation. The failure was preserved
verbatim in `run1-stale-overlay/` rather than erased, the overlay was corrected, and the green
re-execution carries canon-exact suite bytes. This is the byte-binding machinery performing
its exact certification function in a live fire event: staleness made machine-visible in the
evidence itself, honest preservation of the failed leg, correction, convergence. Evidentiary
weight of the green is strengthened, not weakened, by the witnessed failure-detection cycle.

## Independence axes — stated precisely

Operator independence: YES (distinct lanes, distinct working paths, distinct environ).
Machine independence: NOT machine-proven — both transcript unames read `Linux devin-box
6.8.0-1060-aws`, consistent with same-class cloud hosts; no hardware-distinguishing witness
exists in either bundle. Per transport doctrine the inertness/verbatim-execution requirement
is the operative control and is satisfied; hardware independence is a stated limitation, not
a hidden assumption.

## Verdict

Dual-transport reliance gate for v4.1-r1 is machine-satisfied. The verification cycle's
evidence base — v3 measured surface, v4 control floor, v4.1 durability/atomic-race/provenance —
is now dual-transport complete subject only to the documented independence-axis limitation
above. Run-2 artifact verification remains this lane's armed watch item.
