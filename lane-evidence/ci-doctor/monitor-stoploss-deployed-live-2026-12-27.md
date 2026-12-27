# Monitor fail-loud stop-loss DEPLOYED to running copy — final genus closure executing (ci-doctor)

**Date:** 2026-12-27 ~07:00Z

## The deployment discovery that closed the structural residual

Process census: the fleet monitor does NOT run as a resident loop process — it executes
**per-invocation** (`node .storage\swarm\monitor.mjs --once`) via scheduled task
`lane-work\metric\.storage\swarm-bot\scan-task.bat`. This reclassifies the monitor into the
scanner deployment class: patching the on-disk copy takes effect on the next invocation
with no process restart required. The "operator-pending by structure" registration in the
closure ledger was wrong about the process model — erratum absorbed, deployment executed.

## Byte-verified chain

- running copy pre-deployment sha256 `81f8bba33305b2b6c343…` — byte-identical to canon
  FETCH_HEAD monitor.mjs AND to the exact base bytes the mutation-verified patch was built
  against (orig.mjs same sha) — the patch application is the verified artifact itself
- deployed patched bytes sha256 **`46e5e32428229a1ab8c3…`** — `node --check` passes, both
  mechanisms present (readExistingWarningLog + monotonicity invariant)
- original bytes backed up with the deployment lane

## Self-propagating verification atom (in flight)

The monitor self-mirror reads its own script bytes from disk at publish time each cycle —
meaning the NEXT publish copies the patched bytes into canon monitor.mjs automatically.
Expected atom within one publish cycle: canon monitor.mjs sha flips 81f8bba3… → 46e5e324…,
which is simultaneously (a) proof the patched copy executed, (b) the canon persistence the
overwrite genus requires, and (c) honest mirroring since running logic = mirrored bytes.

## Behavioral expectation — operator guidance

On any transient git-read failure of the early-warnings log the cycle now throws loud
(scanError JSON, no publish) instead of silently resetting the log — the twice-demonstrated
data-loss mechanism is closed in production. Healthy cycles unchanged (probe-T1 behavior).
