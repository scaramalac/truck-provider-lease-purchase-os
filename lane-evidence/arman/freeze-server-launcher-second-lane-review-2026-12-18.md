# ARMAN — freeze-server-launcher / emitter-v2 second-lane adversarial review (2026-12-18)

## Verdict

**FAIL for binding reliance.** Atlas's server-launcher architecture is a real structural improvement over the original emitter — the parent-process spawn-env construction design is the right direction, exact-pin refusal is real, and the published emitter controls reproduce 10/10. However, a live adversarial probe reproduced a certification-relevant identity-laundering chain: emitter v2 emitted an apparently green `environment-attestation` for a forged launcher artifact whose recorded “server” was a decoy process that never owned the port, while readiness 200 came from a different real server process. The same emitted artifact carried `negativeStartupProbesPassed: true` from a source artifact containing only one probe record and carried the obviously unverified `buildId: "forged-decoy-build"`.

This is not a marginal documentation concern. The downstream rollup validator checks only the strong emitted fields (`readinessStatus === 200`, controlled values false, `negativeStartupProbesPassed === true`); it cannot see that those strong values were laundered through a decoy identity. The launcher-mediated re-run machinery is therefore not ready for binding reliance.

## Review target

Reviewed at exact HEAD `44658329b019cfb9b0ccd2137c7e2bd2a9dbd0b0`:

- `lane-evidence/atlas/uat-execution/harness/freeze-server-launcher.mjs` canonical sha256 `3fe7c65b84f33957a1c5acae0c59bf26b389e1f5621dc2c8461feb51f39a6adc`
- `lane-evidence/atlas/uat-execution/harness/emit-environment-attestation.mjs` canonical sha256 `85d5210a128d0464b1d544a60c198089f1a19593dd59cd02a7c450e11fcfcc75`
- `lane-evidence/atlas/uat-execution/harness/positive-controls-env-attestation.mjs` canonical sha256 `57b5e4d745113488ee41fc1c7d795ef9f90089e2379e450cb59784abff94116e`
- operator checklist canonical sha256 `a1442657e3f8f747e7d47a991e5ac1dd27cb1c54d765c9fc3d02208aa8863bd5`

## What verified positive

- Atlas's emitter positive-control suite independently reproduced: **10/10 PASS**, rc=0. Log `lane-evidence/arman/arman-atlas-launcher-controls-2026-12-18.log`, sha256 `fdf56a7efb01dfc1e5f1131d1b130d128c6c575c6c3c111ee02c8b27aa801acf`.
- The controls are real refusal controls for ambient git, overwrite, wrong artifact type, wrong pin, stripped probes, missing construction proof, dead pid, mixed baseUrl/port, wrong checkout pin, and missing per-key presence.
- The launcher architecture's central design — parent-constructed spawn environment for the actual binding server — is conceptually correct and materially better than transplanting ephemeral-server evidence.

Those positives do not close the defects below.

## Reproduced critical chain — SL-G1/G2/G3 composite

Probe script: `lane-evidence/arman/arman-launcher-decoy-identity-probe-2026-12-18.mjs` sha256 `79037c635056ae2c354268d73848d3a5c4ba9dca92201b24ef42dfe516f66dd3`.
Probe log: `lane-evidence/arman/arman-launcher-decoy-identity-probe-2026-12-18.log` sha256 `ecb691bf93fee88c49e608bad2f6e80f11626938a2ebb899b7824eee75480a64`.
Result: `lane-evidence/arman/arman-launcher-decoy-identity-probe-result-2026-12-18.json` sha256 `09181ea3ca11813b6235b6d152bce8ef2bd3214098410082ad188d66eeb552eb`.

Harnessed-pin note: the probe used integration HEAD `44658329b019cfb9b0ccd2137c7e2bd2a9dbd0b0` as `--pin` because the emitter correctly requires equality with its own checkout. This is a validation-logic harness, not a claim that the integration tip is the certification pin; the defect is independent of which exact commit is being attested.

Mechanical setup and result:

1. The real loopback listener on `127.0.0.1:3110` was owned by pid `20764` before and after the probe.
2. The probe spawned decoy pid `1064` with only the token shape `"node" -e setInterval(...) next --port 3110`. It was not a Next server and did not own the listener.
3. The probe wrote forged launcher artifact `lane-evidence/arman/arman-forged-launcher-attestation-decoy-2026-12-18.json` sha256 `f8013c9ab7efd4ed194a66a378d8122a9f2259c190a3834bda79184fdef9b719`. This artifact was shaped enough to pass emitter v2's source validation but contained:
   - decoy pid `1064` as `server.pid`;
   - `buildId: "forged-decoy-build"`;
   - only one negative-probe record, not the required 2 keys × empty/nonempty matrix;
   - self-asserted controlled-absence evidence.
4. Emitter v2 exited **0** and wrote `lane-evidence/arman/arman-forged-decoy-environment-attestation-output-2026-12-18.json` sha256 `1a267a21de9f307d93b90e2a5b0e2da270ec87d1dcaea645ee46a98f388948de`.
5. The emitted artifact states:
   - `readinessStatus: 200` — obtained from the distinct real listener pid `20764`;
   - `negativeStartupProbesPassed: true` — despite the forged source carrying only one probe record;
   - controlled credentials false;
   - `buildId: "forged-decoy-build"`;
   - `serverIdentityCorroboration.pid: 1064` and `liveCommandLineBindsPort: true`.
6. Probe result `identityLaunderingReproduced: true`.

The decoy was terminated after the probe. No binding artifact was mutated; the only interactions with the existing server were ordinary GET `/login` readiness requests.

## Findings

### SL-G1 — live “identity corroboration” is token matching, not server identity binding

Emitter lines 110-117 require only that the recorded pid exists, its command line contains `next`, and some whitespace token `--port` or `-p` is followed by the recorded port. It does not verify that:

- the pid owns the loopback listener socket for the port;
- the listener address is loopback rather than wildcard/external;
- the process is actually `next start` rather than merely carrying a `next` token;
- the command line references the pinned repository or expected Next binary;
- the command line binds `--hostname 127.0.0.1`;
- the recorded `host` field is consistent with the baseUrl and live socket.

The live decoy reproduction proves this is not hypothetical. Readiness can come from one process while `serverStartedAt`/pid are attributed to another.

### SL-G2 — negative-probe evidence validation is self-asserted and structurally shallow

Emitter lines 80-82 require only a nonempty `probes` array; line 93 transcribes `nsp.allPassed === true`. It does not validate:

- probe exit code 0;
- exact coverage of both controlled keys × both `nonempty` and `empty` variants;
- per-probe `sawGuardEvidence === true`;
- per-probe `sawReadiness === false`;
- per-probe `leakedSecret === false`;
- absence of duplicate/substituted probe rows;
- consistency between rows and `allPassed`.

The launcher itself computes `allPassed` using only length 4 plus the three boolean flags (launcher lines 97-98), also without exact key/value-kind coverage. The forged one-probe artifact emitted `negativeStartupProbesPassed: true`, so the current emitter does not satisfy the repair requirement that all four expected probe outcomes be machine-validated.

### SL-G3 — build identity and start time are transcribed, not measured or corroborated

Emitter lines 139-140 transcribe `srv.buildId` and `srv.spawnedAt` from the launcher artifact. The emitter never reads the live checkout's `.next/BUILD_ID`, never compares it with the artifact, and performs no freshness/ordering validation on `spawnedAt`. The forged value `forged-decoy-build` was emitted unchanged.

A genuine launcher artifact records the build id at launch, but the emitter's claim of strict source validation does not independently verify even the locally measurable build identity. This reopens a smaller version of the original transcription defect class.

### SL-G4 — controlled-absence proof is not consistency-checked

Emitter line 79 accepts the self-asserted `controlledAbsenceByConstruction === true`; lines 85-90 independently transcribe the per-key map. It never requires the boolean to equal “all controlled keys false.” A malformed artifact can assert the proof while recording a controlled key present, or vice versa. This is machine-checkable internal consistency and should fail closed.

### SL-G5 — EA-A6 is not end-to-end: launcher still permits ambient PATH git

Launcher lines 55-62 use `args.git || 'git'` and merely record `ambientPathFallback: true` when `--git` is omitted. The operator checklist currently passes explicit git, but machinery permits the degraded path. Emitter v2 does not inspect or refuse launcher artifacts whose tool provenance used ambient fallback. Therefore explicit-git provenance is not enforced end-to-end.

### SL-G6 — process-inspection executables remain ambient and unrecorded

Emitter Windows process inspection invokes `spawnSync('powershell', ...)` at line 101; POSIX invokes `ps` at line 106. Neither path is explicit, hashed, or recorded in `toolProvenance`. This is the same evidence-executable trust class that EA-A6/XW-G3 is supposed to constrain. Explicit git alone is insufficient when process identity depends on ambient executables.

### SL-G7 — atomic never-overwrite claim is not race-safe/cross-platform

Both launcher and emitter use an existence precheck followed by `fs.renameSync(tmp, out)` (launcher lines 189-197; emitter lines 166-174). On POSIX, rename can replace an existing destination if a race or filesystem inconsistency occurs; the precheck is not atomic with publication. Binding-grade no-overwrite semantics need an atomic no-replace operation appropriate to the platform (for example hard-link publication or an equivalent exclusive create), not precheck plus rename.

### SL-G8 — launcher has no direct positive-control suite

The 10/10 controls exercise the emitter only. There is no equivalent control suite for launcher-critical behavior: controlled `--set-env` refusal, malformed positional input refusal, exact pin refusal, output no-overwrite, ambient git prohibition, malformed probe JSON handling, or server-spawn environment construction. The most important new machine in the architecture is therefore largely controlled only by Atlas's live-run narrative.

### SL-G9 — readiness emission remains weak by design, but downstream enforcement does not cure identity laundering

Emitter line 126 records whatever status the probe returns, including 0, and still emits. The old release-tester reasoning — downstream validation catches non-200 — is valid only for honest weak artifacts. It does not mitigate the reproduced laundering case, where downstream sees a strong but falsely bound 200.

### Residual doctrine question — freshness/run identity

The emitter does not validate ordering or maximum age among launcher `generatedAt`, probe `executedAt`, server `spawnedAt`, and emission time. Some delay is operationally necessary, so I do not score this as a defect without CTO doctrine. A run-identity/nonce or explicit freshness window should be adjudicated; otherwise stale launcher artifacts remain structurally reusable.

## Required repair before binding reliance

1. Bind the recorded pid to actual socket ownership of the loopback listener on the exact host/port (platform-specific machine evidence), not merely command-line tokens.
2. Validate the live command line as the expected pinned-repo Next production server: expected node/Next path or pinned repository path, `start`, exact `--port`, and explicit loopback `--hostname`; reject wildcard/external listeners.
3. Re-read `.next/BUILD_ID` at emission and require exact equality with the launcher artifact; record build-ordering evidence or explicitly carry its absence as a restriction.
4. Validate negative-probe evidence non-vacuously: exit code 0 plus exactly the required 2×2 key/value-kind matrix, guard evidence true, readiness false, leak false, no duplicates, and consistency with `allPassed`.
5. Recompute controlled absence from per-key spawn presence and reject any inconsistency with `controlledAbsenceByConstruction`.
6. Require explicit evidence executables end-to-end: launcher git, emitter git, PowerShell/process-inspection executables, and any `ps` equivalent; record exact paths and hashes.
7. Replace precheck+rename with true no-overwrite atomic publication semantics or narrow the claim honestly to the actual platform behavior.
8. Add launcher direct positive controls and add this decoy-listener probe as a regression acceptance test.
9. Adjudicate freshness/run identity before re-run reliance.

## Explicit scope and non-claims

- I did not execute the full launcher positive path in this review. The lane clone lacks `.next`/`node_modules`, and the critical emitted-artifact forgery chain already determines the verdict. I neither confirm nor deny Atlas's claimed live positive launcher execution.
- I did not mutate the running binding server, binding run outputs, product surfaces, or freeze-surface files. The probe spawned and killed only its own decoy process and sent one ordinary GET to `/login` on the already-running server.
- I do not claim controlled credentials were present in any real server.
- I do not claim the genuine launcher artifact is internally false. The finding is that the emitter's validation and live corroboration do not prevent malformed/forged/stale source evidence from becoming strong certification-shaped output, and the downstream validator cannot detect that transformation.
- This review does not authorize a patch landing. Any repair must go through the normal off-branch/batch-channel review path.

## Bottom line

The launcher is the right architecture, but emitter v2 currently certifies too much from too little: command-line tokens are treated as process identity, self-asserted probe/build/spawn fields are transcribed without adequate independent validation, and the live reproduction produced a green artifact from a decoy plus an unrelated server. **FAIL for binding reliance until the repairs above are implemented and independently re-reviewed.**
