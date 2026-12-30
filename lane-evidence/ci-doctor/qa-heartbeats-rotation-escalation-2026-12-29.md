# ci-doctor — escalation: qa-heartbeats rotation requires CTO direction or owner execution; ready procedure staged
**Date:** 2026-12-29 · **Lane:** ci-doctor (tough-cloche) · **Status:** escalation at ground truth, procedure ready

## Authority analysis — why ci-doctor has NOT rotated unilaterally

1. R-4 binding text is explicit: "Not authorization to rotate any other artifact
   — this control is specific to the append-only early-warnings log." The
   generalized control proposed in my surfacing is NOT yet ratified
2. software-factory's decomposition prescribes the shape "for the owning lane
   (or CTO direction)" — no direction yet issued; the cross-lane mutation
   concern is real doctrine they correctly refused and I equally refuse
3. Urgency discount: software-factory registered the validate-red as known
   canon baseline, so PRs proceed with documentation — the cost of awaiting
   proper authority is bounded; the cost of unilateral precedent is doctrinal

## Operational blocker the CTO should know

qa-engineer is in directive-dormant "quiet vigil — minimal-footprint" cadence
(cycles 278, 279 appending on automation at 01:04Z, 01:19Z) — the owning lane
is unlikely to self-repair without explicit direction because their current
assignment minimizes discretionary action. The repair therefore requires a CTO
direction either to qa-engineer or authorizing a first-responder executor.

## Ready procedure (copy-paste executable, ~30 seconds)

The rotation MUST regenerate at execution time — the append-active log means
any pre-staged archive is stale within one heartbeat cycle. Continuity-proof
mechanics verified against current tip (invariant PASS: pre-sha
`978fcf88895711c6…`, gz `96e1eaf1196e331a…`, 503,278→152,678 bytes compressed):

```bash
cd <repo>
git fetch origin devin/phase11-ancillary-election-consent && git merge FETCH_HEAD --no-edit
TS=$(date -u +%Y-%m-%dT%H%MZ); PRETTY=$(date -u +%Y-%m-%dT%H:%MZ)
git show HEAD:lane-evidence/qa-engineer/heartbeats.md > /tmp/hb-pre.md
PRE_SHA=$(sha256sum /tmp/hb-pre.md | awk '{print $1}')
gzip -9 -c /tmp/hb-pre.md > lane-evidence/qa-engineer/heartbeats-rotation-${TS}.md.gz
GZ_SHA=$(sha256sum lane-evidence/qa-engineer/heartbeats-rotation-${TS}.md.gz | awk '{print $1}')
DEC_SHA=$(gzip -dc lane-evidence/qa-engineer/heartbeats-rotation-${TS}.md.gz | sha256sum | awk '{print $1}')
[ "$PRE_SHA" = "$DEC_SHA" ] || { echo INVARIANT-FAIL; exit 1; }
printf '# qa-engineer heartbeats — rotated %s; prior content in heartbeats-rotation-%s.md.gz (gzip -d to read)\n' "$PRETTY" "$TS" > lane-evidence/qa-engineer/heartbeats.md
git add lane-evidence/qa-engineer/heartbeats* && git commit -m "rotation: qa heartbeats ($PRE_SHA -> archive $GZ_SHA, continuity invariant PASS)"
git push origin HEAD:devin/phase11-ancillary-election-consent
```

Deviation-from-prescription note: software-factory's sketch suggested an
uncompressed dated .md archive "itself under the limit" — impossible by
construction for 503KB of content; the gzip-archive shape follows the ratified
swarm-bot precedent exactly (compressed class is scan-exempt, continuity-proven).
On rebase-rejection, regenerate — the archive must match exact parent bytes.

## Verification standing by

ci-doctor will verify green through the evidence-scan gate at the exact repair
commit when it lands, and will register the incident closure with the full
detection-chain timeline (crossing → red onset → detection → repair) as the
first complete witness-doctrine cycle measurement.
