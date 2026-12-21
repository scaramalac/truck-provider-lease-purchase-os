# Arman — vpk-v41-r1 primary leg chronology-coherence supplement — 2026-12-19

Adversarial deep-dive during the corroboration wait window, targeting the fabrication-sensitive surface: cross-artifact timing. Method: extract every machine timestamp from committed canon bytes and test whether the interlocking sequence is physically coherent. Result: **coherent on every axis, triangulated by three independent clock surfaces — no fabrication shape.**

## The reconstructed timeline (all timestamps from committed bytes)

| time (UTC 2026-12-19) | event | source |
|---|---|---|
| 08:38:59.415 | probe start | transcript start-utc |
| ~59.5 → 09.770 | negative startup-probe matrix (~10.3s of the 11.4s wall) | launcher `probesExecutedAt` completion marker |
| 08:39:09.772 | server spawned | launcher `server.spawnedAt` |
| +141ms | server self-reports ready | `vpk20-server.log` — "✓ Ready in 141ms" |
| 08:39:10.556 | launcher artifact complete | launcher `generatedAt` |
| 08:39:10.787 | winning emitter publishes | attestation `freshnessEvidence.emittedAt` |
| 08:39:10.849 | probe end (exit 0) | transcript end-utc |

## Adversarial tests applied and their outcomes

1. **Apparent inversion dissolved, not excused.** `probesExecutedAt` (09.770) precedes `spawnedAt` (09.772) by 2ms — initially flagged as a possible chronology inversion. On inspection of semantics this is the NATURAL order: negative refusal probes do not require the real server and correctly complete before it spawns. The 2ms gap is probe-completion→spawn-start adjacency, exactly what a probe-then-spawn pipeline produces. Recorded explicitly so no future reader mistakes the ordering for either a defect or a rubber-stamp.
2. **The compressed emission segment (231ms from launcher-artifact completion to emitter publication) is physically plausible and independently corroborated**: the emitter's verification is entirely local syscalls plus one loopback fetch against a server already warm; crucially, the server's OWN log ("Ready in 141ms") independently explains the fast readiness segment — the production server on a hot page cache (same binary exercised repeatedly by the negative probes seconds earlier). Three independent clock surfaces — transport wall-clock wrapper, launcher machine timestamps, server self-log — interlock without contradiction. Fabricated bundles typically fail exactly here (round numbers, loose gaps, or ordering contradictions); this one does not.
3. **Emitter freshness arithmetic exact**: recomputed spawn-age-at-emission (0.02 min) matches the recorded value to the centisecond; creation-time binding deltaMs −652 consistent-with-spawn in the correct direction (process created slightly before spawn-return, as posix fork/exec ordering predicts).
4. **Run-2 env shape exact-set equality machine-verified from bytes** (deeper than the suite-level checks): launcher `operatorSetEnvKeys` == exactly the authorized six {APP_ENV, AUTH_SECRET, DATABASE_URL, DATABASE_URL_ANONYMOUS, DATABASE_URL_CONTRACTOR, DATABASE_URL_MANAGEMENT} — no more, no less; `controlledKeysPresentInSpawnEnv` both false AND `controlledKeysPresentInParentEnv` both false — vpk-20's r1 scrubbed-child-env repair is observably working in the evidence itself, not merely present in the probe source. Values redacted. `dotenvLoadableAbsenceVerified` checked-set is the full 8-name union.
5. **Negative-probe matrix substantive**: 4 probes, executor is the pin-tree probe via tsx, exit 0, allPassed — and their ~10.3s cost is visible in the wall-clock budget, corroborating that they really ran (a skipped or vacuous probe matrix would leave ~10 unexplained seconds absent from the budget).

## What this supplement does not claim

Single transport remains single transport. Coherence proves the primary leg is internally consistent and physically plausible; it does not substitute for noe's independent corroboration, against which atom-level agreement is the doctrine's reliance gate. If noe's leg lands with materially different timing structure that is not itself a disagreement — timing is environment-dependent; the comparison atoms remain the semantic ones pre-registered in the r1 verification (probe sha256, HEAD==pin, exit codes, per-check lines, loserLayer/raceWindowEntered, harvest classes).

No execution by arman. Frozen machinery untouched.
