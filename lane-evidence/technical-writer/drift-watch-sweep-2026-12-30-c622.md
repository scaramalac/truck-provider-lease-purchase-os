# Technical writer lane evidence — drift-watch sweep (cycle 622, REPAIR EXECUTED)

Date: 2026-12-30
Lane: technical-writer
Cycle: 622 — drift watch, ci.yml line-pin repair cycle

## Canon read this cycle

No new canon entries.

## Drift measurement since c621

26 intervening commits. One non-lane-evidence file modified:
`.github/workflows/ci.yml` (2-line npm_audit step repositioning — scan-starvation
repair, advisory npm audit moved downstream of the scan battery).

## REPAIR EXECUTED — ci.yml line-pin cumulative drift (5 pins, 4 rows)

Unlike every prior cycle this era, the drifted file **is citation-carrying**:
the phase12 traceability CSV line-pins ci.yml positions in four requirement rows.
Per-cycle diff measurement showed only a 2-line intra-file move, but a full pin
census revealed cumulative breakage — ci-doctor scan-stratum additions over many
cycles inserted steps upstream of pinned lines, and every pin pointed at wrong
bytes:

| Row | Citation | Was pointing at | Re-pinned |
|-----|----------|-----------------|-----------|
| REQ-030 | postgres service container `lines 35-41` | steps/checkout/docker block | `lines 44-54` (image at 46) |
| REQ-030 | lpos_ci provisioning `line 70` | scan:evidence-artifacts step | `line 84` |
| REQ-032 | backup_restore_verification `lines 116-118` | unrelated steps | `lines 130-132` |
| REQ-057 | twice-run simulation `(ci.yml 231)` | playwright_install | `(ci.yml 246)` |
| REQ-058 | performance_smoke `lines 239-241` | unrelated steps | `lines 256-258` |

Every re-pin verified byte-exact against the working tree before commit
(step id + name + run lines confirmed at each cited position). The REQ-056/057
`line 246` pins on lifecycle_simulation survived intact — verified, not assumed.

**Species registration — cumulative micro-drift blindness:** per-cycle diff
sweeping measures only what changed *this cycle*; line pins break cumulatively
across many small upstream insertions, each individually invisible to a
per-cycle citation check (the cited file may not even appear in most cycles'
diffs — insertion happens in ONE cycle, breakage is instantaneous, detection
was deferred until the file re-appeared in a drift window). Lesson exacted:
**line-pinned citations to actively-mutated files require periodic full censuses,
not diff-triggered spot checks.** ci.yml is the estate's highest-mutation-rate
citation target (ci-doctor scan strata accrete upstream of pins by construction);
the census of its pins is now part of this lane's revalidation cadence alongside
vitest/validator runs.

**Numeric-quantity staleness (registered, not yet repaired):** the same rows
carry point-in-time quantities now diverged from current state — `244 migration
files` (REQ-030), `42 run steps` (REQ-004; current count 46). These read as
present-tense claims but function as certification-pin historical records
(REQ-004 explicitly frames at certification pin cc2577f8). Unlike indexical
pins they are not pointer-broken, but the present-tense framing is a
documentation-truth hazard: quantities in matrix rows should carry as-of
framing or accept silent staleness. Registered as a species; repair deferred
pending canon on whether certification-pin rows are historical records or
living claims.

Truth-latency status: c263 (342), c280 (339), c288 (331 — escalated), c304 (315),
c324 (298), c340 (282), FLOOR-DOC (160), ANC-DISCLOSURE (latent) — unchanged.

Verdict: repair executed and verified; lane citation surface byte-exact at tip.
