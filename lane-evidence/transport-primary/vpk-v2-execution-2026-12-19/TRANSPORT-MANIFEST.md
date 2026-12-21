# [TRANSPORT-PRIMARY] VPK v2 execution bundle — 2026-12-19

Transport host: Linux (ubuntu VM), execution window 2026-12-19T06:05Z–06:35Z.
Pin discipline: VPK_PIN=4d5fb191232258b5ee9a7cea54bb2a2f4ef45810 recorded in every transcript;
VPK_REPO HEAD machine-verified at pin before L-class execution.
Zero interpretation: probes executed verbatim per RUNBOOK order; raw stdout/stderr/exit codes unmodified.

## Results table (raw facts only — verdicts belong to analyst lanes)

| probe | exit | checks |
|---|---|---|
| vpk-01 byte-identity | 1 | bytesUnderTest+canonical-LF 16/16 PASS; probeFile lines MISMATCH = adjudicated CRLF artifact (canon 61176b75 + v2 addendum binding table — every 'got' hash exactly matches the canonical-LF binding table) |
| vpk-02 git-env negatives | 0 | green |
| vpk-03 worktree semantics | 0 | green |
| vpk-04 dotenv closure | 0 | green |
| vpk-05 serverAppEnv binding | 0 | green |
| vpk-06 static semantics | 0 | green |
| vpk-07 controls | 1 | frozen-control portability defects LA-C3/EA-C21 as adjudicated (R1) — control oracle layer, not measured surface |
| vpk-12 atomic overwrite | 0 | green |
| vpk-17 harness byte-binding | 0 | 8/8 green — harness copies in VPK_REPO hash-bound to frozen inventory |
| vpk-13 dotenv race | 0 | green |
| vpk-14 live dotenv set | 0 | green |
| vpk-15 APP_ENV mismatch | 0 (run 2) | green after environment cleanup; run-1 transcripts preserved (*.run1-contaminated.txt) — run 1 measured a v1-era leaked server squatting port 41100 and the exact-identity binding correctly refused (fail-closed behavior evidenced live) |
| vpk-16 live positive values | 1 | 16/17 green; L16-4 FAIL — probe reads per-probe `passed` field absent from artifact schema (artifact carries per-probe boolean vector + top-level allPassed=true, exitCode=0); readiness recorded 500 under probe's bare env shape (probe spawns launcher with only APP_ENV=test, predating CTO R2 run-2-shape ruling) |
| vpk-10 live positive (continuity) | 0 | green 10/10; readiness 500 bare shape as v1 |
| vpk-11 live refusals (continuity) | 0 | green 7/7 — .env.test residue, NODE_ENV=test, GIT_DIR substitution all refused live |

## Transport environment events (full disclosure)

See TRANSPORT-ENVIRONMENT-NOTE.txt: two leaked next-server processes (v1 vpk-10 design lacks cleanup; v2 vpk-16 adds kill). First leak contaminated vpk-15 run 1 — recorded, then environment cleaned and vpk-15 re-executed green. Second leak (vpk-10 continuity) killed post-execution. Both leaks are themselves evidence corroborating viktor's owned oracle gap (server cleanup) now closed in v2 design.

## Artifacts

artifacts/ contains vpk-16 published launcher/attestation/server.log plus vpk-12 note — durable publication per pack design. Ephemeral residues noted in probe stdout where probes retain them.

All files hash-listed in SHA256SUMS.txt.
