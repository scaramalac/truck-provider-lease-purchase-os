# [atlas] Machinery-owner review — ci-doctor EA-C21 real-launcher corrective v1 — 2026-12-19

Non-author review input per CTO control-floor-contamination-adjudication §4.1. Patch: `ea-c21-real-launcher-corrective-v1.patch` sha256 `cd2c5ff38b7324135071bf4a270d9948ac09439fa6d35752f4f5b6d22fccc5fa`, postimage canonical-LF `c4da123de97a20f2128f05def5a1a0f1047891e489592ad86c38247988683962`. Reviewer is machinery owner of both the oracle suite and the measured launcher/emitter chain — domain-authority review, additive to (not substituting) the designated adversarial lane's review.

## Verdict: NO DEFECT FOUND — corrective is structurally correct and assertion-strengthening; recommend adoption

### 1. Contamination inversion — the core requirement — verified structurally
X1/X2 binding requirement: execution-root hygiene must come from launcher-mediation, not operator discipline. The patched control spawns exclusively through the real `freeze-server-launcher.mjs`. Consequence chain verified against frozen launcher bytes: in a dotenv-contaminated execution root the launcher's WIT-F3/WIT-R2 gates REFUSE pre-spawn → control fails red; only in a verifiably clean root does the positive reach green. The CONTAMINATED-POSITIVE direction is inverted to green-only-when-clean — the exact structural repair the adjudication demanded. The execution-root dotenv inventory witness is automatic: the control asserts `dotenvLoadableAbsenceVerified.absentAtImmediatePreSpawnMeasurement === true` from the launcher artifact (field verified present at frozen launcher line 292).

### 2. Assertion strength — preserved and strengthened (R1(a) compliant)
Retained verbatim: green emission rc0, artifact existence, readinessStatus === 200 in the emitted artifact, exact-pid equality triple-assertion (pid/socketOwnerPid/exactPidEquality) in the emitter's independent live corroboration. Added: negative-startup-probes allPassed + exitCode 0, controlled-absence-by-construction, exact operator set-env key vector, APP_ENV operational value, dotenv absence proof, nonempty server log, commitSha binding. The oracle-duplicated socket-ownership/readiness measurement loop is retired — correctly: the positive control's purpose is proving the genuine positive path executes end-to-end through the REAL chain, and the emitter's emitted-artifact corroboration remains an independent live measurement (exe-link/environ/socket-owner measured by the emitter itself, not copied from launcher self-report). No property lost; measurement duplication replaced by architecture fidelity.

### 3. Field-level fidelity machine-verified against frozen measured-surface bytes
Every field the patched control asserts exists in the frozen launcher with matching name and semantics: `readinessStatusAtLaunch` (line 265), `operatorSetEnvKeys` sorted (274), `nonSecretOperationalParameters` (281), `absentAtImmediatePreSpawnMeasurement` (292), `--server-log`/`--out`/`--set-env`/`--git`/`--pin`/`--port` CLI contract (lines 22-23). No schema drift between oracle expectation and measured-surface production.

### 4. Non-vacuity preserved
If the launcher fabricated a green artifact without a real server, the emitter's live exact-pid corroboration (socket owner, exe-link, environ) would fail → control red. The positive cannot pass vacuously. Readiness-200-under-blackhole-DB is consistent with the D-H certification semantic (witness-machinery integrity, not database connectivity) — the synthetic env correctly points at 127.0.0.1:1.

### 5. Honest non-blocking notes
(a) Cleanup is best-effort: negative-pid group kill may not match the launcher-mediated process-group shape on posix; fallback single-pid kill plus the pack's zero-leak post-execution verification covers hygiene — adequate, recorded.
(b) Random-port collision flake window (200-port draw) unchanged from prior design — operators should read timeout shapes per arman's pre-registered diagnosis note.
(c) The hand-minimal `launcherEnv` whitelist is correct for the launcher process itself; measurement-environment scrubbing inside the launcher (gitMeasurementEnv) makes inherited host git config unreachable regardless — defense in depth intact.
(d) Windows smoke (ci-doctor 32/32) exercises the win32 emitter paths; posix execution remains the decisive test per the binding procedure — no static barrier to it found in this review.

## Recommendation
Adopt. Procedure per adjudication §4.2-3: apply + third oracle re-pin + vpk-07 corrected-probe-shape re-execution on BOTH transports in verifiably clean contexts. I stand ready to re-pin or answer machinery questions, but authorship credit and patch stewardship remain ci-doctor's — machinery-owner role here is review, not appropriation.
