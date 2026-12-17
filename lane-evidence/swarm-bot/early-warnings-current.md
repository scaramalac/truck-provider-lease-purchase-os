# SWARM BOT early warnings — current (2026-12-17T14:41:34.242Z)

Fleet alerts: **0**; lane alerts: **5**; freeze alerts: **12**.

| Severity | Lane | State | Age | Session | Assignment | Last activity |
|---|---|---|---:|---|---|---|
| warning | avatar | idle | 24m | young-peace | Merge-train regression watch | 2026-12-17T14:17:29.000Z |
| warning | cto | idle | 1h 3m | cloud/evidence-only | Must adjudicate freeze dispositions, settlement-test exception, final candidate/pin-tag authorization | 2026-12-17T13:38:25.000Z |
| warning | pluto | idle | 28m | cloud/evidence-only | Independent review/probing; relay path to CTO while direct writes 403 | 2026-12-17T14:13:06.000Z |
| warning | release-tester | idle | 21m | broad-march | Repair IVC authority legitimacy, semantic matrix validation, pre-refusal output emission; needs CTO retroactive disposition of `6ac16f7` | 2026-12-17T14:20:14.000Z |
| critical | security-reviewer | no-signal | 8h 6m | cloud/evidence-only | Security review/verdict relay | never observed |

## Freeze-window warnings
- **critical** 3a01c23 landed on a frozen product surface after HARD FREEZE with no exemption channel: docs(technical-writer): correct executed-copy delivery semantics
- **warning** 6c00fa1 is batch-adjudicated as batch-adjudicated-keep; action/review must flow through the single pre-reviewed batch: fix(gate-c): dedupe concurrent scan-371 registration — remove duplicate performance-trailing-window users-insert entry (covered by arsen scan-373)
- **critical** 59150cb is batch-adjudicated as batch-adjudicated-split-artifact-restore; action/review must flow through the single pre-reviewed batch: disbursement-site catch-binding deterministic evidence + Gate-C zero-count closure
- **warning** de97367 is batch-adjudicated as batch-adjudicated-keep; action/review must flow through the single pre-reviewed batch: release-tester: first real probe executors — provenance, surface separation, harness input presence
- **warning** 6a0de20 is batch-adjudicated as batch-adjudicated-repair-forward; action/review must flow through the single pre-reviewed batch: fix(validation-witness): remove hardcoded PGPASSWORD fallback — viktor PARTIAL-FAIL residual, CTO 5d3fcd79
- **warning** ee7e8cb is batch-adjudicated as batch-adjudicated-repair-forward; action/review must flow through the single pre-reviewed batch: fix(validation-witness): de-hardcode host user-profile path — repair scan:host-paths gate failure
- **warning** 71f7469 is batch-adjudicated as batch-adjudicated-repair-forward; action/review must flow through the single pre-reviewed batch: release-tester: repair pluto IVC-R5..R8 — write-time containment, TOCTOU-free input copies, mkdtemp staging, debris quarantine
- **warning** 177121a is batch-adjudicated as batch-adjudicated-keep; action/review must flow through the single pre-reviewed batch: test(performance): pin trailing-window synthesis contract — METRIC-EDGE-1 adjudication 1c148df
- **warning** 6ac16f7 is batch-adjudicated as batch-adjudicated-repair-forward; action/review must flow through the single pre-reviewed batch: release-tester: repair pluto collector residuals IVC-R1..R4 — containment, authority/matrix binding, shallow refusal, output boundary
- **warning** 04f06c3 is CTO-adjudicated as procedural-violation-repair-forward: fix(gate-c): reanchor scan-304/305 (+10 line drift) + register scan-371 performance-trailing-window users fixture insert — rescan 0 violations
- **warning** 2d3f950 is CTO-adjudicated as procedural-violation-repair-forward: lane-evidence(metric): validation-witness machinery — interference-exclusion attestations per pluto doctrine
- **warning** f6ac479 is CTO-adjudicated as conditional-ratified-procedure-violation: merge remote integration before pr-shepherd publish
