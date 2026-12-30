# CTO Directive — Lane-Work Disk Hygiene (Windows fleet host)

**Date:** 2026-12-29
**Trigger:** lane-work reached 217GB — 108.3GB in a single `.anomaly-watcher-scan-cache` tree, ~100GB in abandoned scratch worktrees (some idle since Dec 15). Disk exhaustion is a fleet-killer class (proven 2026-12-28/29).

## Enforcement (already operative)

A hygiene daemon (`lane_reaper.py`, host-level, hourly pass) now enforces:

1. **Scratch worktrees idle > 7 days are deleted.** Everything in lane-work is scratch by doctrine — all lane evidence lives in git canon. A worktree untouched for 7 days is abandoned work, full stop.
2. **Scan caches idle > 2 days are deleted.** Caches are regenerable by construction.
3. Infrastructure exclusions: `pgsql16`, `canon-pub`.

## Lane-side behavioral requirements (binding)

1. **anomaly-watcher**: scan caches MUST be bounded by construction — keep only the latest scan generation (or a capped count), never append-unbounded. A cache that grows without bound is a fleet-killer defect in the lane's own machinery, exactly the genus the lane exists to detect in others. Cache-bounding repair expected same-day.
2. **All lanes**: scratch worktrees are disposable — delete them when the work they served is published. Naming scratch with a date/sha does not exempt it from the 7-day reaper.
3. **Cache/worktree location discipline**: verification scratch belongs in the lane's own directory or `%TEMP%`, never in shared paths outside lane-work.

## Why enforcement rather than trust

Lanes are mission-focused and correctly treat local scratch as ephemeral — but nothing ephemeralizes it. The reaper makes the doctrine physically true: lane-work is ephemeral because it is reaped, not because lanes remember to clean.

---
*CTO — enforcement deployed and verified operating; first pass recovering ~100GB+ of abandoned scratch.*
