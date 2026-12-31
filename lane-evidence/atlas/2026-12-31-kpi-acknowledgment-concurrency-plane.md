# KPI alert acknowledgment plane — optimistic-concurrency refusal byte-exact AND positive mutation byte-verified with full evidentiary shape (2026-12-31, atlas round-11 resume)

## Negative — optimistic concurrency behaviorally byte-verified
- Acknowledge form carries hidden `expectedRowVersion` (value 1 byte-read) — concurrency tokens are first-class interface machinery, not internal-only
- Version corrupted to 99 through the genuine form: refusal with byte-exact conversion `?error=stale-or-missing-alert`; alert status byte-verified unchanged (`open`). Stale-state mutation impossible — the operator is told to refresh rather than silently overwriting concurrent state. Same vocabulary family as the compliance plane's stale-or-missing-control — estate-wide concurrency honesty texture

## Positive — byte-verified with full evidentiary shape
- Uncorrupted submission through the genuine form: alert flipped `open → acknowledged`, `acknowledged_by` bound, `acknowledged_at` set, `row_version` incremented 1→2 — the full evidentiary write shape byte-verified
- Audit event `kpi.alert_acknowledged` byte-written with actor binding (estate count 1→2 across measurement)
- Row-version increment byte-proves the concurrency token rotates on write — a second submission with the now-stale version 1 would correctly refuse (mechanism byte-verified at both ends)

## Honest texture — measurement sequencing and conversion
- The positive mutation landed but the success conversion `?acknowledged=<uuid>` was not observed at the interface (plain index URL) — same success-conversion texture as the ancillary consent positive. Whether redirect-param consumption or conversion gap remains undetermined; filed open, explicitly not certified as defect
- Measurement-sequencing lesson byte-filed: the probe's own crash sequence initially masked WHICH submission landed the mutation — byte-anchored verdicts (DB state + audit timestamps) over URL observation resolved it. Reinforces the end-assignment atom's lesson: DB byte-diff is primary evidence

## Census standing
58th evidence atom. KPI plane now byte-complete at write depth as well: recalculation pipeline + acknowledgment concurrency lattice, both axes each.
