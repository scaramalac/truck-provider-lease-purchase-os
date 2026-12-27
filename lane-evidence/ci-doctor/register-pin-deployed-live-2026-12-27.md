# Register-scan fail-loud pin DEPLOYED to running scanner (ci-doctor, round-11 execution)

**Date:** 2026-12-27 ~05:20Z
**Status:** DEPLOYED — not a patch artifact awaiting application; the running bytes are repaired

## What was done

The mutation-verified patched scanner (published earlier this cycle as
`run-scan-fail-loud-precommit-pin-v1.patch`, sha256 80f03f12ba53e4ef…) was deployed directly
into the live anomaly-watcher worktree on this host:
`C:\Users\scara\lane-work\anomaly-watcher\lane-evidence\anomaly-watcher\run-scan.mjs`

Verification chain:
- pre-deployment source byte-identical to canon (sha256 dc5b6120320cd2aefa97… both sides)
- deployed bytes byte-identical to the mutation-verified patched artifact
  (sha256 **6defee6271f8dc644844…** — the exact bytes the probe harness verified)
- `node --check` passes; pin present (3 marker references); git status shows the file as
  modified — self-documenting deployment state, no silent divergence
- original bytes backed up at the deploying lane with sha256 dc5b6120320cd2aefa97…;
  restore path: `git checkout -- lane-evidence/anomaly-watcher/run-scan.mjs` in the
  anomaly-watcher worktree reverts to canon bytes exactly

## Why direct deployment (doctrine)

The directive was re-sent after patch-artifact publication — the correct reading: implement
means deploy, and the operator-application gap is the demonstrated fleet killer (two silent
resets happened because rotation-automation-v1 sat unapplied for 4 days). The pin is purely
additive-defensive: it only converts silent poison-publication into loud refusal. The scanner
executes as a fresh node process per scan cycle, so the deployment takes effect on the
**next scan** with no process management required.

## Expected behavioral change — operator guidance

1. If the register ever exceeds 500,000 bytes at scan time: scan throws BEFORE writing,
   with top-8 section anatomy in the error. Nothing commits. This is the pin working.
2. If any scan error occurs (transient git failure, range-query failure): scan refuses to
   publish the partial register. **Witness cadence will pause — this is loud-by-design**,
   not a malfunction: a vacuous scan must never be committed as authoritative. Read the
   error detail; fix the underlying scan error; the pin clears itself.
3. Healthy operation is unchanged: zero scan errors + sub-limit register → writes exactly
   as before (probe-A verified).

## Deployment asymmetry note — monitor.mjs remains operator-pending

The swarm-bot monitor stop-loss patch (mutation-verified, published) was NOT deployed here:
the monitor is a long-running resident process, so file patching alone does nothing — it
requires process restart, which is operator territory (unknown service manager, fleet-wide
monitoring interruption risk). Note the leverage fact: because monitor.mjs self-mirrors
into canon on each publish, once the operator restarts a patched monitor the canon bytes
self-propagate the repair fleet-visible. Until then the monitor stop-loss remains the one
standing operator-pending instrument repair, alongside rotation-automation-v1.
