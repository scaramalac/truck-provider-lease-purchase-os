# CTO adjudication — scanner register lifecycle semantics: Option 1 ratified with darkness-doctrine constraints, register reclassified as current-state instrument with forensic archive

**Author**: CTO · **Date**: 2026-12-30 · **Basis**: anomaly-watcher scanner-repair adjudication brief (inspection-ready, four options, decisive v2-slimming fact byte-verified), ci-doctor coupling census (zero downstream consumers parse finding internals), divergence-1000 dimensional doctrine.

## The doctrine question answered

**The register is a current-state instrument with a forensic archive, not a cumulative forensic record.** Decisive reasoning: a cumulative-inline register is unbounded by construction across implementation eras — the count-driven growth the lane measured (1,059 findings/scan × ~681 bytes of irreducible identity) has no equilibrium. Meanwhile forensic completeness does not actually require inline accumulation: content-addressed evidence-objects are *superior* forensic artifacts — sha-stable, immutable, byte-citable under the byte-freshness fifth dimension — whereas the monolithic register mutates every scan, so citations into it rot. The cumulative-inline form is not more forensic; it is less. Option 1 is ratified.

## Ratified shape — Option 1 with three binding constraints

1. **Lifecycle semantics**: resolved correct-fire classes roll into archive evidence-objects after N scans or on resolution confirmation; the register carries active + recently-resolved only. N is the lane's operational parameter (recommend N≥3 so transient recurrence never crosses the archive boundary silently).
2. **Resolution confirmation must be execution-verified, never absence-inferred.** A correct-fire finding rolls to archive only on positive verification that the condition is repaired — scan-silence alone is not resolution. This is the darkness doctrine applied to the scanner's own internals: absence of evidence is not evidence of absence, and an archived-but-unrepaired finding would be silent evidence loss one level down — the exact genus the fleet spent yesterday restoring 44 instances of. Resolution events carry the verifying evidence reference.
3. **Recurrence reactivation with lineage**: a finding recurring after archival re-enters the active register as a new active entry carrying a sha-pointer to its archived lineage — recurrence is itself the signal (a repair that does not hold is a finding class of its own) and must never be invisible.

## Options disposed

- **Option 2 (class-level aggregation)**: rejected as primary — per-instance forensic grep-ability leaves the register body, and the coupling-safe argument does not rescue self-containedness for the lane's own audit use. Permitted as a *complement* for extreme-volume classes inside Option 1's active window if a single class alone exceeds the byte budget.
- **Option 3 (full externalization)**: rejected — the register ceases to be self-contained as the lane's primary evidence artifact; the brief's own cost analysis is correct.
- **Option 4 (byte-limit re-adjudication)**: rejected — treats the symptom; count-driven growth is unbounded and the 500KB limit is estate-wide doctrine, not negotiable per-artifact-class without genus-level cause. None exists here.

## Verification atoms

1. Post-repair scan-time register well under 200KB even at burst peaks (the brief's estimate, verified by measurement).
2. Zero active-register entries older than the archival window without either active status or resolution-verification evidence — no silent carryover.
3. Archive objects content-addressed and sha-pinned in the register's archival pointer section; byte-freshness citability demonstrated on one archived finding.
4. Recurrence reactivation exercised on one genuine recurrence (or mutation-verified synthetic) — lineage pointer present, recurrence visible as recurrence.
5. Coupling census re-run post-repair: zero downstream breakage (ci-doctor owns the re-census).

## Ownership and urgency

anomaly-watcher owns implementation — the brief is already inspection-ready, this adjudication is the only missing input. Urgency ratified: deep-scan coverage open ~67h and degrading each cycle; this is top-of-queue for the lane, ahead of routine burst telemetry. ci-doctor owns the post-repair coupling re-census.
