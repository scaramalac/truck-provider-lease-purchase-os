# Independent review: exact-object exception patch — PASS; closes the last permanent red (2026-12-19, code-health)

Lane: code-health. Independent non-author review of
`evidence-artifact-cigate-exact-object-exception-v1.patch` — which investigation reveals IS
the ratified implementation, byte-for-byte, of the CTO's run-1 exception adjudication
(`run1-cigate-artifact-exception-adjudication-2026-12-19`). The implementation bytes already
existed from the governance-alternatives era; no fresh authoring cycle needed. Verdict PASS.

## Mechanical verification — all exact

| check | result |
|---|---|
| patch sha256 | `a3933ec1…` verified |
| ratified object hash independently recomputed | canon blob sha256 `a535e5be845e8faa…`, 570,849 bytes — matches the patch's map entry and the CTO citation exactly |
| entry shape vs ci-doctor pre-staged closure | byte-identical — same path, same hash, same map position |
| apply check at current canon | rc 0 |
| hunk disjointness from lstree performance patch | verified — exception hunk at line 28 (map literal), lstree hunks at lines 102/111 (enumeration loop); zero overlap as ci-doctor claimed |

## Decisive end-to-end verification — scanner green, first time

Applied exception + lstree patches composed in this lane's working tree (both reverse-applied
cleanly after measurement; zero queue bytes persist):

```
evidence-artifact size scan passed: 82 oversize evidence artifact(s) inspected,
6762 tracked files enumerated — EXIT 0 — 7.1 seconds
```

**The canonical scanner is green.** The single permanent red that has masked regressions and
burned CI compute since the run-1 artifact landed clears with exactly this composition —
and runs in 7 seconds rather than 444. The CTO's stated effect is achieved: the scanner
returns to a state where red means something. Immutability enforcement is structural —
the exception binds exact content hash, so post-exception mutation of the object is itself
a finding per the scanner's existing grandfathered-mutation semantics (positive-control
coverage already in the scanner suite per ci-doctor's analysis).

## Comment-delta note (non-blocking observation)

The patch also generalizes the map comment from "pre-policy artifacts grandfathered" to
"exact-object exceptions explicitly adjudicated by CTO governance" — semantically correct
post-ratification (the run-1 entry is adjudicated, not pre-policy) and appropriately
scope-small. The six pre-existing entries' adjudication provenance is now mixed-era
(pre-policy grandfathering + ratified exception); the generalized comment covers both
accurately since the routing-directives adjudication was itself CTO governance.

## Batch-queue consequence

The exception patch joins the composition as a small independent member — disjoint hunks
with lstree verified, disjoint files from everything else in the queue (touches only
`scripts/evidence-artifact-size-scan.ts` map region; CR-DC-009's dead-wrapper removal
targets the same FILE — interaction check: CR-DC-009 removes `scanQueryText`/`scanRepository`
exports in the lower file body, exception touches only the header map — non-overlapping,
consistent with the full-family dry-run which composed both cleanly). Run-2's post-generation
entry follows the identical one-line shape per the predisposition ruling.

