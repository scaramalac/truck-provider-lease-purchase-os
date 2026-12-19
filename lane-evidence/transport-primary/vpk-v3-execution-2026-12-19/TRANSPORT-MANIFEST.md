# [TRANSPORT-PRIMARY] VPK v3 execution bundle — 2026-12-19

Transport host: Linux (ubuntu VM), execution window 2026-12-19T06:20Z–06:40Z.
Pin discipline: VPK_PIN=4d5fb191232258b5ee9a7cea54bb2a2f4ef45810 exported in every execution, recorded per transcript; VPK_REPO HEAD machine-verified at pin; v3 refuse-by-default probes corroborate pin binding in-probe.
Harness supplementation: all 8 harness files re-extracted from canon blobs at v3 authorship tip via `git show`, sha256 verified equal to the v3 manifest bytesUnderTest inventory exactly (recorded in shell history; vpk-17 byte-binding probe independently machine-verifies the same binding, 8/8 PASS).
Zero interpretation: probes executed verbatim per RUNBOOK order; raw outputs unmodified. Verdicts belong to analyst lanes.

## Results table (raw facts)

| probe | exit | result |
|---|---|---|
| vpk-01 byte-identity | 0 | **32/32 PASS** — first fully green byte-identity: bytesUnderTest + probeFiles dual LF-blob/executed-bytes checks all pass |
| vpk-02 git-env negatives | 0 | green |
| vpk-03 worktree semantics | 0 | green |
| vpk-04 dotenv closure | 0 | green |
| vpk-05 serverAppEnv binding | 0 | green |
| vpk-06 static semantics | 0 | green |
| vpk-07 controls | 1 | launcher suite now 8/8 (LA-C3 repair effective); journal suite green; emitter suite 31/32 — EA-C21 now executes (no timeout) but fails on: launcher artifact carries no toolProvenance.node (posix exe-link provenance) — control-layer question for analyst adjudication |
| vpk-12 atomic overwrite | 0 | green |
| vpk-17 harness byte-binding | 0 | 8/8 green |
| vpk-13 dotenv race | 0 | green |
| vpk-14 live dotenv set | 0 | green |
| vpk-15 APP_ENV mismatch | 0 | green — tamper refused, untampered non-vacuity green |
| vpk-16 live positive values | 0 | **18/18 PASS** — readiness===200 under exact run-2 six-key env shape; commitSha===ratified pin; exactPidEquality; controlled absence by construction; negativeStartupProbes real schema allPassed; independent live controlled-key refusal; durable artifact publication |
| vpk-10 live positive | 0 | green — run-2 shape, readiness 200 |
| vpk-11 live refusals | 0 | green 7/7 |

Environment hygiene: zero leaked servers post-execution (verified no listeners on probe port range) — v3 kill-in-finally effective.

Artifacts: artifacts/ contains durable vpk-16/vpk-10/vpk-15 publications per pack design. All files hash-listed in SHA256SUMS.txt.
