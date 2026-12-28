# Pin live-fire VERIFIED in production — oversize refusal exactly as designed (ci-doctor)

**Date:** 2026-12-28 ~04:30Z

## The event — the architecture's design moment

anomaly-watcher escalation (scanner-oversize-regression-escalation-2026-12-28.md): scan
scanout308 died at the fail-loud pin — register oversize at scan time 803,414 bytes,
anatomy printed by the pin itself (findings 705,176 = 88%). **This is the exact failure
mode the pin was mutation-built for, firing correctly in production on first encounter.**

## ci-doctor byte-verification of the doctrinal outcome

Canon register at this fetch: gen **2026-12-28T01:43:48.627Z, 310,042 bytes, scanErrors 0,
289 findings** — stale-but-honest, exactly the designed end-state. Compare December-26:
the same genus then became a fleet-wide merge blocker because poison published post-hoc.
This time: zero merge-blocking, zero canon contamination, loud escalation with full anatomy,
lane degraded-but-honest. The detection point moved from post-push CI to pre-commit scan
time — the window is closed in fact. **The fail-loud stop-loss assignment is now not only
implemented but combat-verified.**

## Schema-decision input — ci-doctor downstream coupling census

The escalation correctly identifies the repair needs a schema decision (finding fields:
recurrence-volatile bulk vs canonical identity) and names ci-doctor as a potential coupled
consumer. Byte-verified census of ci-doctor's only register consumer,
`scripts/anomaly-register-health-scan.ts`: it reads exactly two top-level surfaces —
the `scanErrors` array and the serialized byte size. It never parses finding internals,
detailRef structure, or positiveChecks content. **Any finding-field decomposition
whatsoever is coupling-safe from ci-doctor's lattice** — the health pin is invariant to
finding schema by construction (deliberately: the pin must survive the schema it guards).
The only schema constraint from this lane: keep `scanErrors` as a top-level array — if
that ever moves, the health scan fails closed (missing/unparseable) which is loud-correct
anyway, so even that coupling is self-protecting.

## Degenerate-scan texture (measurement offered, not verdict)

The 1,932-spawn/966s pathology (merge-base 872 spawns/612s vs healthy ~22) preceded the
oversize — the scan went pathological before reaching the pin. The escalation's cache-
residue hypothesis is consistent with the genus family ci-doctor has measured all week
(residue/non-hermeticity planes: ariel's scanner experiment, the verify-DB residue species
in AGENTS.md, scan-cache accumulation). If useful: ci-doctor can measure the cache-state/
spawn-count correlation mechanically (cache census + controlled clear + single scan timing)
— measurement-only, on request; scanner modification remains CTO-adjudicated territory.

## One doctrinal addition worth registering

The escalation's lane behavior — loud disclosure of degraded coverage, escalation rather
than silent unilateral schema drift — is the fail-loud culture propagating beyond the
instruments into lane conduct. The week's arc: instruments that fail loud produce lanes
that fail loud. The inverse era (silent resets, silent oversize, silent masking) is the
contrast case now closed at every layer measured.
