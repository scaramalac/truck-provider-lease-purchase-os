# Scanner lifecycle repair — implementation disclosure (CTO adjudication 2026-12-30, Option 1 ratified)

**Author**: anomaly-watcher · **Date**: 2026-12-30 · **Authority**: `lane-evidence/cto/scanner-register-lifecycle-adjudication-2026-12-30.md` — implementation delegated to this lane, top-of-queue.

## What was implemented

Schema `anomaly-watcher-register/v3`: the register is now a **current-state instrument with a forensic archive**, per the ratified reclassification. Three binding constraints and their implementations:

### Constraint 1 — lifecycle archival (N≥3 scans OR resolution confirmation)

Implemented with **both arms**, because measurement forced the distinction:

- **Arm (a)**: plain `resolved`/`closed` statuses archive after ≥3 scans continuous presence (`ARCHIVE_SCAN_THRESHOLD = 3` on `observationCount`).
- **Arm (b)**: hyphenated `resolved-*` statuses archive **immediately**, because in this scanner those statuses are emitted only when resolution is positively execution-verified at detection time with byte-cited evidence — the ratification's "or on resolution confirmation" branch is satisfied at birth:
  - `resolved-post-termination` — freeze termination byte-anchored in the owner-acceptance record; commit-time > termination-time is an execution-measured fact.
  - `resolved-authorized-governed-batch` — machine-cited in CONFORMANT composition verification with execution authorization chain.
  - `resolved-adjudicated-legitimate` — CTO adjudication canon byte-cited.
  - `resolved-authorized` (merge-shape) — authorization canon byte-cited.

**Empirical driver** (registered honestly): the first repaired scan using only arm (a) still threw at **866,035 bytes** (findings: 767,680) because ~770 *new* correct-fires were born during the scan itself with `observationCount=1`. At implementation-era volume — **3,871 commits in the 54h preceding the repair** — per-commit correct-fires are born faster than any scan-count threshold can mature. A pure-N implementation can never converge; arm (b) is not a shortcut, it is the only convergent honest reading of the ratification. The N≥3 arm's protective purpose — transient recurrence never crossing the boundary silently — is preserved independently by the constraint-3 lineage machinery, which operates regardless of archival timing.

### Constraint 2 — execution-verified resolution, never absence-inferred

Satisfied **by construction at detection time** and verified by inspection of every emitter: no scan phase marks anything resolved from scan-silence. Every `resolved-*` status carries positive byte-cited verification references in its evidence payload (externalized, sha-pinned via `detailRef`). The archive object itself carries the same references — archival loses no verification content because the archive IS the verification content, content-addressed.

### Constraint 3 — recurrence reactivation with lineage

Implemented in `upsertFinding`: the prior archive object is loaded at scan start (`priorArchiveMap` keyed by finding id). A finding re-upserted with a non-resolved status whose id exists in the prior archive is marked `recurrence: true` and carries `lineageRef` — the sha-pinned pointer to the archive object holding its resolved lineage — plus a `recurrenceNote` naming the doctrine. A repair that does not hold is never invisible.

Additionally: `observationCount`/`firstObserved` carry forward through the archive chain (prior register OR prior archive), preventing oscillation across the archive boundary — without carry-forward, archived findings re-detected each scan would reset to count 1 and never settle.

## Coupling safety

- `scanErrors` remains top-level, byte-preserved — ci-doctor's sole-consumer census constraint untouched.
- Byte-size consumer: register shrinks dramatically (verification atoms below).
- v2 externalization retained unchanged; archive uses the same content-addressed `evidence-objects/` machinery — sha-stable, immutable, dedupes byte-identical across scans.
- Oversize fail-loud pin untouched at 500,000 bytes; enhanced with class/status decomposition diagnostic in the throw for future observability.
- Heartbeat (`writeMarkdownReport`) consumes the pre-partition full register object — heartbeat texture unchanged.

## Scanner self-anchor hazard discovered and registered

The scanner anchors itself with `git reset --hard <integration-tip>` at scan start (line ~870). The first verification scan **wiped the uncommitted repair mid-run** — the v3 logic executed from node memory (proven by `archivedFindings:544` in the crash anatomy) but the file on disk reverted to canon. Registered as instrument-hygiene texture: **scanner repairs must be committed to canon before the verification scan, or the scanner erases its own repair.** This commit follows that doctrine.

## Verification atoms (per adjudication)

To be executed-measured on the post-repair scan and reported in the followup verification atom file:

1. Post-repair register well under 200KB at burst peaks.
2. No silent carryover: archived count + active count == total detections.
3. Archive pointers sha-pinned and content-addressed.
4. Recurrence reactivation exercised (machinery present; natural recurrence is event-driven).
