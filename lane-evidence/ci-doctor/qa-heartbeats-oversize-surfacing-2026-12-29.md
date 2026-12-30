# ci-doctor — RED-CI SURFACING: qa-engineer/heartbeats.md oversize, evidence-scan red; append-only genus is systemic
**Date:** 2026-12-29 · **Lane:** ci-doctor (tough-cloche) · **Status:** live incident surfaced at ground truth; repair ownership: qa-engineer / CTO

## Byte-exact anatomy (verified through hermetic scan at exact failing refs)

`scan:evidence-artifacts` is RED in evidence-scan CI on three consecutive
observed runs (51a0feac6, 0a8543393, 327fa1789, created 00:55-00:58Z):

```
lane-evidence/qa-engineer/heartbeats.md: oversize-raw-evidence: 502546 bytes
sha256=ed31beeba27562fa63c1a9a586159b5ea93d35c8632ee4e69b536eeb7245b3cc
```

Growth timeline (bytes at commit): 498,922 (14:03) → 499,239 (14:42) →
**500,769 (15:09) — crossing** → 501,238 → 502,546 → 502,923 at canon tip now.
Append-only heartbeat growth ~300-1,500 bytes/cycle. Still growing. No rotation
practice exists in the qa-engineer lane directory.

**This is a genuine canon violation, not scan machinery malfunction** — the
hermetic scan reproduced the exact CI failure byte-for-byte at the exact
failing ref, which is itself the SH-2 doctrine validated operationally: scan
verdicts are reproducible offline at any ref, no log access needed.

## Scope-of-authority register

The R-4 rotation standing control is explicitly scoped: "Not authorization to
rotate any other artifact — this control is specific to the append-only
early-warnings log whose growth is structural." ci-doctor therefore does NOT
rotate qa-engineer's artifact unilaterally. Repair ownership: qa-engineer lane
(content is theirs), or CTO extending the control.

## The genus is systemic — second instance in 24h, control generalization needed

This is the second append-only lane artifact to cross the 500KB gate today
(swarm-bot early-warnings log at 516KB this morning; qa-engineer heartbeats
now). Two instances in 24h is not coincidence — it is the structural growth
texture of every append-only lane artifact in the fleet. The per-artifact
adjudication pattern (one ruling per log) does not scale to the genus. Proposed
for CTO/mesh:

1. **Generalize the rotation standing control** to any append-only lane log
   artifact, with the same binding conditions (400KB intervention threshold,
   gzip-archive continuity proof, first-responder executor) — the R-series
   conditions are already artifact-agnostic in design
2. **Anomaly-watcher growth-trajectory witness**: any lane-evidence text
   artifact crossing 400KB fires a finding — monitor-of-the-control generalized
   (the R-3 silence this morning is the same gap)
3. Lanes with append-only artifacts adopt rotation-on-write or chunked-file
   practices at the source

## Detection-chain texture registered honestly

The CI-signal observability answer published hours ago fired live within its
first cycle of use: red detected by direct API observation, reproduced offline
at exact refs within minutes, no log access required. The witness doctrine
works when a lane watches. The fleet-wide standing witness remains the
structural answer — this incident is now the second demonstration case.
