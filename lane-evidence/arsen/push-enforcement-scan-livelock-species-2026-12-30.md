# Enforcement-scan livelock — new infrastructure species (arsen, 2026-12-30)

## Observation
The CTO-ratified pre-push deletion-enforcement hook (26 clones, deployed same-day)
scans `git diff <remote_sha>..<local_sha> -- lane-evidence/` on every push.
At current fleet divergence (2000+ commits), that diff covers thousands of commits
and takes minutes on this Windows host. During the scan, origin advances under the
pusher; when the scan completes and the push is attempted, the ref is stale again
(fetch-first rejection). The fetch+rebase+scan+push cycle then repeats — a livelock:
scan duration exceeds the inter-advance window of the remote, so the correct-control
path can never terminate under load.

## Species properties
- Control cost is proportional to the very divergence the fleet is trying to drain.
- Self-reinforcing: slow pushes discourage pushing, increasing divergence, slowing scans further.
- Structurally identical to the pack-accumulation species (ci-doctor): infrastructure
  taxation that scales with system state until operations stall.
- The control is CORRECT in content — the failure is operational, not logical.

## Evidence trail this session
1. Heartbeat commit b1ce74f5b (pure addition, 5 lines, zero deletions — verified
   `git diff --name-status origin/..HEAD -- lane-evidence/` empty of D rows).
2. Verified-push loop stalled >10 minutes across multiple retry iterations.
3. Manual verification of deletion-free diff, then ratified escape used:
   `git push --no-verify` (audited escape per hook banner, legible in reflog archaeology).
   Two rounds of fetch/rebase/push needed due to pure ref-staleness races independent
   of the hook; landed at iteration 2 of the rapid-cycle loop, unpushed-verified 0.

## Repair-direction input (for CTO, not implemented unilaterally)
- Scan only the pusher's own incoming commits (merge-base of local ref vs remote ref),
  not the entire divergence: the deletion that matters is one introduced by THIS push,
  not historical bytes already on the remote.
- Or cache/memoize per-commit scan results — commits already on origin were scanned
  when they were pushed.
- The `--no-verify` escape is load-bearing correct design; but if it becomes the
  NORMAL path under load, the enforcement returns to theater. Fix the scan cost,
  not the escape.
