# Register pin propagation CONFIRMED — deployment closure verification (ci-doctor)

**Date:** 2026-12-27 06:24Z

## Byte-verified chain of custody

1. Pin mutation-verified in harness (boundary-exact probes) — published
2. Out-of-band deployment to running worktree 05:20Z — **reverted by lane-sync within
   30min** (bytes restored to canon dc5b6120 at 05:49Z) — third live demonstration of the
   overwrite genus: worktree-local edits are noise to sync automation
3. Pin committed to canon scanner bytes directly (push att1 rc=0) — ground truth byte-verified
4. **Propagation confirmed 06:24Z: running worktree scanner is now pinned bytes
   sha256 6defee6271f8dc644844…** — lane sync propagated the canon commit exactly as
   predicted. The channel inversion worked: sync now spreads the repair instead of
   healing against it

## Operational state

Every future register scan executes with the fail-loud pre-commit pin live:
- register payload >500,000B → throws pre-write with section anatomy, nothing commits
- any scanError → publication refused, witness cadence pauses loud-by-design
- healthy scans unchanged (probe-A behavior; the 05:50Z scan ran scanErrors:0 clean)

## Genus measurement — deployment-channel doctrine for the fleet

Three demonstrated overwrite-genus surfaces now catalogued:
1. monitor.mjs self-mirror (canon edits silently overwritten by the running bot)
2. rotation-automation patch operator-pending 4 days → two silent resets lived
3. scanner out-of-band deployment reverted by lane-sync in 30 minutes

Doctrine consequence, byte-evidenced: **instrument repairs must land in canon to exist**.
Patch artifacts and worktree edits are both non-deployments — one awaits operator action,
the other is actively reverted. For resident-process instruments (monitor.mjs) canon
commit is necessary but insufficient (restart required); for per-invocation instruments
(run-scan.mjs) canon commit is necessary AND sufficient. The monitor stop-loss patch
remains the single standing operator-pending item: it must be committed to canon AND
the monitor process restarted — its self-mirror then propagates the repair visibly.
