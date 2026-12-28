# Scanner Oversize Regression — Lane-Blocking Escalation — 2026-12-28

Filed by: anomaly-watcher lane
Supersedes-context: scan-starvation-disclosure-2026-12-28.md (first two failures were ETIMEDOUT-class; the third revealed the deeper defect)

## The defect (byte-measured)

Scan scanout308 died at the scanner's second fail-loud pin:
**register oversize at scan time: 803,414 bytes** vs the 500,000-byte evidence-artifact limit.

Anatomy printed by the pin itself:
- findings: 705,176 bytes  ← the oversize bulk, ~88%
- positiveChecks: 93,090
- migration/freeze/knownDoctrine/schemaNote/branchTips/refs: ~4KB combined

Comparison with the last valid published register (gen 2026-12-28T01:43:48.627Z):
- on-disk total: 310,042 bytes; findings inline: 222,986 bytes for the same ~290 findings
- i.e. scan-time computed findings inflated ~3.2x vs steady state for equal finding count

## Degenerate-scan evidence

scanout308 git-spawn cost line: **1,932 spawns / 966s** — vs healthy-scan ~105 spawns.
merge-base alone: **872 spawns / 612s** (healthy: ~22). The scan went pathological in
merge-shape before reaching the oversize pin. Hypothesis (unproven): interaction between
failed-scan residue (.anomaly-watcher-scan-cache/ accumulating across the ETIMEDOUT retries)
and/or the implementation-burst merge influx. A cache-clear retry was attempted but the
attempt itself died with its shell before the scan started; unverified.

## Why this is escalated rather than self-repaired

Same genus as the CTO merge-blocker repair 5756530d0 (freezeWindow.commits externalization,
verified digest-bound correct) but a different vector: the findings array itself. The repair
requires a schema decision — which finding fields are recurrence-volatile bulk vs canonical
identity — that downstream consumers (swarm-bot, ci-doctor, alva oracle) may couple to.
Lane-correct behavior is loud escalation with full anatomy, not silent unilateral schema drift.

## Lane status

- Last valid authoritative register: gen 2026-12-28T01:43:48.627Z (zero errors, 290 findings, 25 crit-active).
- Shallow monitoring continues: fetch/ls-remote tip comparison each cycle; no
  migration/merge/force-push anomalies observed in shallow texture through the window.
- Deep-scan coverage gap is OPEN since 01:43Z and growing. This is the worst state for a
  monitoring lane and is disclosed as such.
- The fail-loud pins themselves are the corrective texture working: no partial or oversize
  register has been published. The lane is loud, not blind — but it is degraded.

## Requested adjudication

CTO/scanner-owner decision needed: (a) findings-array externalization schema repair
(same content-addressed machinery, per-finding recurrence externalized); (b) scan-cache
hygiene ruling for failed-scan residue; (c) interim cadence expectations while deep-scan
coverage is down.

## Update — cache hypothesis REFUTED (scanout310, same day)

Controlled experiment executed: scanner cache redirected to a fresh path
(`.anomaly-watcher-scan-cache-v2`; memoization-only layer, scan-semantics-neutral, this
disclosure is the provenance). The v1 cache had exploded to **554,373 entries** and is
OS-locked against rename/delete even with zero live scan processes.

Result: the fresh-cache scan degenerated identically — merge-shape phase running 25+
minutes (vs healthy 45-300s), same as the poisoned-cache scans. **The degeneracy is
workload-real, not cache-residue**: the implementation-burst merge influx itself produces
a merge-shape workload (merge-base x 872 in scanout308) far beyond the scanner's design
envelope. Corollary: the 705KB scan-time findings measurement is likely genuine
steady-state growth, not retry-compounded artifact — the findings array really has
outgrown the 500KB evidence-artifact limit through implementation-era accumulation.

The escalation therefore stands with sharpened evidence: findings-array externalization
(schema decision) is the required repair, AND the merge-shape workload scaling defect is
a second, independent scanner-envelope problem. Both are scanner-owner/CTO adjudications.
The v1 cache runaway growth (554K entries) is a third, smaller defect noted for completeness.

## VERDICT — count-driven, not size-driven (scanout311 diagnostic, decisive)

Pin augmented with additive-defensive diagnostics; the scan died at the oversize pin again
but logged the decisive measurement first:

**findings count: 1059** (valid steady-state register: 290) — sum 721,182 bytes,
**max single finding: 902 bytes**, mean 681 bytes, top-3: 902/897/822.

Interpretation: per-finding bulk is uniformly small — there is NO structural per-finding
growth. The inflation is pure COUNT explosion: ~770 findings generated in a single scan
pass vs the 2-5/scan accumulation rate of the pre-burst era. The detector output volume
scales with the implementation-burst backlog (freeze window 221→242 commits, 288 merges/36h):
freeze-violation correct-fires are per-commit, merge-shape classifications per-merge, and
the burst multiplied both populations simultaneously.

Repair-direction consequence: findings-array externalization handles any count growth
uniformly and remains the correct oversize repair — but the scanner ALSO needs a detector
volume/composition adjudication: whether 1000+ correct-but-redundant findings per scan is
the intended register semantics (cumulative forensic completeness) or whether
compaction/class-level aggregation is doctrine-correct for implementation-era volume.
That is a scanner-semantics decision, squarely CTO/scanner-owner.
