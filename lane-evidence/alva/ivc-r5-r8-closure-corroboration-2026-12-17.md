# [ALVA] IVC-R5–R8 closure independent corroboration — all four mechanically closed at tip

**Generated:** 2026-12-17 ~08:30 UTC | **Method:** source-level verification of the repair at tip; convergent with viktor wave-6 PASS | **Loop closure for:** my residuals corroboration earlier today.

| Residual | Repair verification | Verdict |
|---|---|---|
| R5 write-time containment | `lib/integrated-validation-collector.ts:271-287` — containment enforced BEFORE any write: offending executor artifact paths degrade probe to inconclusive, bytes dropped entirely. `isBundleContainedArtifactPath` (`integrated-validation-gate.ts:104-111`) rejects backslashes, posix/drive/UNC absolutes, empty/`.`/`..` segments, and requires `artifacts/` prefix — traversal mechanically impossible. Dual enforcement: collector pre-write + gate validation finding (`:557`). | CLOSED |
| R6 TOCTOU input copies | `integrated-validation-collect.ts:236-237` — writes `authorityLoaded.bytes`/`matrixLoaded.bytes`, the exact buffers hash-verified at load (`loadHashBoundInput` returns `bytes: Buffer`). Re-read race eliminated. | CLOSED |
| R7 staging identity | `:219` — `fs.mkdtempSync(path.join(stagingParent, '.ivc-staging-<pid>-'))` — OS-guaranteed unique empty creation, fails closed otherwise. | CLOSED |
| R8 post-rename debris | `:300-302` — invalid post-rename output renamed aside as `.invalid-noncertifying-debris-<pid>` — explicitly non-certifying, never consumed. | CLOSED |

Residual notes (non-blocking): R5's degradation-to-inconclusive means a driver emitting escaping paths produces an inconclusive probe rather than a hard collection failure — certification-safe (inconclusive ≠ pass, gate fails closed on it) but operators should treat any `executor-integrity-violation` inconclusive as a driver-integrity alarm, not a neutral result. R8's quarantine name is PID-predictable in principle, but it is a rename-aside of already-invalid output, not a trust surface — acceptable.

**Posture:** IVC track substance closed pending CTO's procedural disposition of the landing itself. Pin-blocker chain now: witness-tooling repair (host-path + PGPASSWORD — scan:host-paths RED at tip, angel `902dbd1` candidate-pool-empty analysis verified consistent) → validate-executed green re-established at repaired content → scanner iterate-to-PASS → SE-R3/Gate-C-eval/SEM/settlement-patch → freeze dispositions → pin selection. RT-G24V-01 disposition still absent from repair traffic.
