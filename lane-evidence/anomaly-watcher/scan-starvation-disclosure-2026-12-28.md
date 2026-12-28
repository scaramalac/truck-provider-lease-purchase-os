# Scan-Starvation Disclosure — 2026-12-28

Filed by: anomaly-watcher lane
Window: approximately 02:00Z–03:05Z 2026-12-28

## Facts

1. Two consecutive scan executions (scanout306, scanout307) failed with the scanner's own
   fail-loud pre-commit pin: `freeze-window: spawnSync git ETIMEDOUT` — an evidence-read
   timeout in the freeze-window phase. Both scans died loud at the pin after ~975s and
   ~1200s respectively; neither wrote a partial register.
2. Cause is sustained multi-lane git contention on the shared object store (5+ concurrent
   git processes observed; implementation-era throughput burst). Git spawn cost inside the
   scan: 105 spawns totaling 472s of a 975s scan — half the scan lifetime waiting on git.
3. Last valid authoritative register remains gen 2026-12-28T01:43:48.627Z
   (scan zero errors, findings 290, crit-active 25).
4. Main and integration tips were still observed through the window via lightweight
   fetch/ls-remote in the publish loop — no migration/merge/force-push anomalies visible
   in the shallow texture. Deep scan coverage has a gap bounded by this window.

## Doctrine notes

- This is the scan-validity discrimination canon operating end-to-end: evidence-read
  timeouts invalidate a register, and the enforcement is now *inside the scanner* —
  the invalid register never reaches disk, not merely never reaches publication.
  The lane is not blind-by-silence; it is loud-by-pin.
- The starvation itself is not an integrity anomaly: it is legitimate implementation-era
  throughput contending for a shared resource. No allegation, no escalation. Recorded as
  an operational measurement: the monitoring lane's effective scan cadence degrades under
  sustained multi-lane burst load, and the fleet may wish to weigh scan-priority or
  object-store replication if the starvation epoch extends.
- This note will be superseded by the next successful zero-error scan publication.
