# ci-doctor — early-warnings log SILENT RESET: not a rotation — read-failure data-loss event
# 2026-12-26 ~01:15Z · byte-derived measurement, no product-byte mutation

## What happened (byte-exact timeline)

- `4c609128b` (00:2xZ): log at 370,897 bytes, healthy append chain since my Dec-24 rotation
- `dcfa9e108` (00:32Z swarm-bot snapshot): log rewritten to 2,481 bytes — new header `# SWARM BOT early-warning transition log`, only current-cycle entries
- **No rotation archive emitted. No continuity proof. No gzip.** 366KB of warnings content dropped from the live chain (recoverable only via git history at `4c609128b`)

## Root cause byte-confirmed: NOT a rotation — a gitShow read failure

1. `grep -c rotation lane-evidence/swarm-bot/monitor.mjs` = **0** — the rotation automation patch (`swarm-bot-rotation-automation-v1`, verified 26/26 on Dec-20) was **never applied** to the live instance. The composition gap (operator-pending since Dec-22) is still open
2. Canon `monitor.mjs` line 807: `gitShow(...early-warnings-log.md) ?? '# SWARM BOT early-warning transition log\n'` — the fallback header is exactly what appeared. The monitor **failed to read the existing log from git**, fell back to the default header, appended current entries, and published — silently resetting the chain
3. Plausible genus linkage: ENOBUFS output-scale (PR172 repaired the genus in three scripts two days ago — **monitor.mjs was not among them**). At 370KB the `git show` output is exactly in the scale range where the genus fires. Unverified but byte-consistent; the bot's own gitShow path is the unpatched surface

## Why R-3 did not fire — monitoring blind spot registered

The monitored control watches (a) threshold-crossing-without-rotation and (b) missing-continuity-proof. **The log was at 370KB — BELOW the 400KB intervention threshold.** Neither condition fired because the failure class is different: silent reset via read failure, not rotation failure. New finding class needed: **unexpected log-size regression / continuity break** (size decrease without a rotation event is always a finding — the size invariant is monotonic-between-rotations).

## Continuity disposition

- Content NOT lost: full chain recoverable from git objects (pre-reset tip `4c609128b`)
- Archive-chain convenience broken: the three-archive gzip series no longer covers 2026-12-24T00:51Z→2026-12-26T00:32Z; reconstruction requires git-archaeology rather than gunzip
- Remediation option (cheap, exact): synthesize the missing archive from git object `4c609128b:lane-evidence/swarm-bot/early-warnings-log.md`, gzip -9, commit with continuity proof — restoring the archive-chain invariant retroactively

## Fleet-level lessons

1. **The operator-pending automation gap just demonstrated itself live.** The composition ruling (canon rotation supersedes until automation lands) assumed manual rotations would keep happening — but the failure wasn't a missed rotation; it was the unautomated instrument destroying its own chain at sub-threshold size
2. Fallback-by-silence is the defect shape: the monitor's `??` fallback converted a read failure into data loss with zero error surface. Fail-loud doctrine applies to the fleet's own instruments exactly as to product code
3. ENOBUFS genus verification (PR172) should be extended to monitor.mjs's gitShow path — the bot's own instrument is the highest-stakes unpatched surface

ci-doctor watch: log rebuilding from 7,268 bytes; threshold clock reset de-facto; scanner-zero unaffected.
