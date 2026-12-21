# Arman emitter v6 final independent re-review — FAIL

Date: 2026-12-18  
Reviewer lane: arman (fresh non-repairer re-review seat)  
Reviewed pin used for execution: `4d5fb191232258b5ee9a7cea54bb2a2f4ef45810`  
Verdict: **FAIL for binding reliance — new ACCIDENT-class finding reproduced with genuine launcher output**

This review is the fresh independent exact-byte review required by CTO `emitter-v6-reauthorization-2026-12-18.md`. It is validation-machinery evidence only and authorizes nothing.

## Exact reviewed bytes

Byte-identical harness copies in the disposable binding clone matched canonical lane bytes:

| file | sha256 |
|---|---|
| `emit-environment-attestation.mjs` | `0ddb275fd61051dc608f48fc8cf821950e7da8e1d853b694348c25b921fd8532` |
| `positive-controls-env-attestation.mjs` | `9176466a0476e24b59abb543248a21648bd45ccc7dd0ce7277ff44b037b76816` |
| `freeze-server-launcher.mjs` | `89a2c04490b8d1a116b71eb83e756013ef866b2420f7e8005e5c1f4b1309769b` |
| `positive-controls-server-launcher.mjs` | `9e95927119492dde13df92f578b935d858d4d450a5a937259f134c193c5197b7` |

Copy hash record: `arman-v6-harness-copy-hashes-2026-12-18.txt`, sha256 `614f6dcc11db323948bb867e10dacc121baa22602a6ec2584a008661cb2f57a9`.

The harness used the established disposable binding clone/build-tree state. This is a review of evidence machinery behavior, not product-build provenance certification.

## Control-suite reproduction

Executed on the exact reviewed bytes:

- emitter controls: **28/28 PASS**
- launcher controls: **7/7 PASS**

Evidence:

| artifact | sha256 |
|---|---|
| `arman-v6-emitter-controls-output-2026-12-18.txt` | `a84f1c2183505580d1a0e8bd165f50e9e1db1eb3ffcbfca3c3cf26b67f32f3de` |
| `arman-v6-launcher-controls-output-2026-12-18.txt` | `740a20d63125df353cc3594a30843a0df3e3127c066dd4d8cf3cc64a789f9f3e` |

## Independent network/process/time regression matrix

Probe harness: `arman-emitter-v6-adversarial-probes-2026-12-18.mjs`  
Harness sha256: `a1180fc61da2e4d8bfb13d5914d3fbd6f474d2a36d9f2e0cbfd95b1db6547321`  
Summary: `arman-v6-live-probe-summary-2026-12-18.json`, sha256 `fd68dd1b7f13b0a0af09af6650825f4873d03c4d9835568836666b0f859751e4`

The probe started a real production-mode Next server:

- server pid/socket owner: `1232` on `127.0.0.1:4338`
- IPv4 readiness at setup: `200`
- independent IPv6 decoy pid/socket owner: `24612` on `[::1]:4338`
- IPv6 readiness at setup: `200`

Results:

| probe | result |
|---|---|
| exact-owner baseline | accepted rc=0, readiness 200, as expected |
| ancestor-pid substitution | refused rc=2 |
| missing git provenance | refused rc=2 |
| nonexistent git path | refused rc=2 |
| wrong executable labeled as git | refused rc=2 |
| probes after spawn | refused rc=2 |
| creation after claimed spawn | refused rc=2 |
| creation before claimed spawn | refused rc=2 |
| V5-F1 exact vector: host IPv4, baseUrl IPv6 | refused rc=2 with split-identity attribution |
| inverse vector: host IPv6, baseUrl IPv4 | refused rc=2 with split-identity attribution |
| `localhost` server host | refused rc=2 as non-literal/resolved hostname form |
| `localhost` baseUrl | refused rc=2 as non-literal/resolved hostname form |

The opposite-direction creation probe used the pre-existing exact-owner server on port 3110; result `arman-v6-creation-before-claimed-spawn-probe-result-2026-12-18.json`, sha256 `9ca7ac67308d26e5cce3298873e85fa7c7d121313d9b918da390f155264ef8de`.

**Conclusion on the v6 network repair itself:** the V5-F1 split-network-identity defect is closed on Windows in both cross-family directions, and hostname-resolution forms are refused. Prior process/time/provenance regressions also remain closed. The FAIL below is a new evidence-dimension defect, not a regression in the V5-F1 repair.

## V6-F1 — ACCIDENT-class, critical: Windows environment-key case variants defeat controlled-credential absence evidence

### Platform semantics mechanically established

Probe script: `arman-v6-windows-env-case-probe-2026-12-18.mjs`, sha256 `2998a8ee2661274fcf6172a7181a3462428a862f85f36070bd6e4695683e4960`  
Output: `arman-v6-windows-env-case-probe-output-2026-12-18.json`, sha256 `d38026d27f274aecba69ef779b76625a6e80f34cd06f5d4e7cfab8c4b0f47be3`

On this Windows/Node v24.15.0 binding topology, a child spawned with only the lowercase key `database_url_system` observes all of the following as true:

- `process.env.DATABASE_URL_SYSTEM` returns the secret value;
- `process.env.database_url_system` returns the same value;
- `Object.prototype.hasOwnProperty.call(process.env, 'DATABASE_URL_SYSTEM')` is `true`;
- the actual environment entry remains lowercase/mixed-case in `Object.entries`.

The same result reproduced for `Database_Url_System` and uppercase `DATABASE_URL_SYSTEM`. Thus controlled-credential environment-variable identity is case-insensitive on the Windows binding topology, even though the launcher/emitter presence checks are exact-string checks over a plain JavaScript object.

### Genuine launcher reproduction — no forged artifact, no measurement-layer tampering

I invoked the exact reviewed launcher with:

```text
--set-env database_url_system=postgresql://probe_user:lowercase-probe-secret@db.invalid/lpos_probe
```

The launcher accepted the key, ran the real probe matrix, spawned real Next server pid `11736` on `127.0.0.1:4348`, and exited rc=0. Transcript: `arman-v6-lowercase-launcher-transcript-2026-12-18.txt`, sha256 `a159bf8362da156c98bfc58dfd0b21c6152a94c0d502b36b32a305ca9fb23820`.

The resulting genuine launcher artifact is `arman-v6-lowercase-controlled-launcher-artifact-2026-12-18.json`, sha256 `c82182cabf3f39c2c079efdd5c4e7f03e6c806303805aa53e5612e4117332300`. It records simultaneously:

```json
"controlledKeysPresentInSpawnEnv": {
  "DATABASE_URL_SYSTEM": false,
  "MIGRATION_DATABASE_URL": false
},
"controlledAbsenceByConstruction": true,
"operatorSetEnvKeys": ["database_url_system"]
```

That is false evidence on Windows: the lowercase operator-supplied key is semantically `DATABASE_URL_SYSTEM` in the child process environment.

### Server-side corroboration

The real server's log is `arman-v6-lowercase-controlled-server-log-2026-12-18.log`, sha256 `631861dc6d32499f6ffd496d7486cf0ee1f5f349105695429cca05f33a734637`. It shows the server process itself emitting:

```text
request server environment fail-closed: controlled credential variable(s) must not be present in the request process: DATABASE_URL_SYSTEM
```

This is direct runtime corroboration that the lowercase spawn key was visible as the controlled uppercase credential variable inside the server. No inference is required.

### Emitter reproduction

The exact reviewed emitter consumed that genuine launcher artifact and emitted rc=0:

```text
environment attestation emitted: ... readiness 500, negative-probes true, server pid 11736 socket-owner 11736
```

Transcript: `arman-v6-lowercase-emitter-transcript-2026-12-18.txt`, sha256 `8484124e25b4e91461039e4c2f03b6f62aa2b7fca659587b89321bf60b78a317`  
Emitted artifact: `arman-v6-lowercase-controlled-emitted-attestation-2026-12-18.json`, sha256 `aa5704abf70e36893090799ab0b5560d5f97ef4a1418a37172772bcb3e660c9c`

The emitted artifact states:

```json
"controlledCredentialsPresent": {
  "DATABASE_URL_SYSTEM": false,
  "MIGRATION_DATABASE_URL": false
}
```

and claims in `fieldProvenance.controlledCredentialsPresent` that this was “recomputed from launcher spawn-env per-key construction evidence with internal consistency enforced.” That statement is false for the actual Windows process environment. The artifact is internally inconsistent with its own source evidence, which names `database_url_system` in `operatorSetEnvKeys`, and externally contradicted by the server's own guard output.

### Scope honesty on materiality

The reproduction artifact honestly records `readinessStatus: 500`; I do **not** claim an end-to-end green certification pass. The defect is narrower but still decisive: the emitter and genuine launcher produced and published mechanically false controlled-credential-boundary evidence with rc=0. Under the CTO classification doctrine, wrong/contradictory/unmeasured evidence under benign operation is ACCIDENT-class regardless of whether another independent field also happens to keep this particular run from passing downstream.

The negative-probe matrix also remains uppercase-only. It therefore does not cover the platform's actual environment-key equivalence class.

### Root cause in reviewed bytes

- Launcher `freeze-server-launcher.mjs` line 60 rejects controlled `--set-env` keys only by exact case-sensitive string comparison.
- Launcher lines 139-141 validate spawn presence with exact-key `hasOwnProperty` checks over the plain `spawnEnv` object; those checks do not model Windows case-insensitive environment semantics.
- Emitter lines 163-175 recompute only the exact uppercase keys from `controlledKeysPresentInSpawnEnv` and do not inspect `operatorSetEnvKeys` for controlled-key case variants.
- The negative probe matrix enumerates only exact uppercase `DATABASE_URL_SYSTEM` and `MIGRATION_DATABASE_URL`, not Windows case variants.

### Classification: ACCIDENT-class

Environment-variable case confusion is a standard benign cross-platform operational error. It requires no malicious measurement layer, no forged artifact, no fabricated process table, and no alteration of emitter/launcher bytes. The exact reviewed launcher itself produced the false artifact after accepting a supported operator input. This is squarely an accident-proofing failure in evidence machinery whose purpose includes preventing benign environment confusion.

## Required repair direction — acceptance criteria only

No repair is landed or certified here. A conforming repair must at minimum:

1. define controlled environment-key identity according to platform semantics: case-insensitive on Windows, exact-case on posix;
2. reject every case variant of controlled keys in launcher `--set-env` on Windows;
3. post-construction-scan every spawn-env key case-insensitively on Windows, not only exact uppercase names;
4. make the emitter independently refuse launcher artifacts whose `operatorSetEnvKeys` or spawn-presence evidence contains controlled-key case variants inconsistent with the platform;
5. extend negative probe coverage or construction proof to Windows case variants so the probe matrix covers the platform equivalence class;
6. record the platform-specific key-comparison rule in the artifact or schema documentation rather than leaving consumers to infer exact-string semantics.

## Termination-doctrine consequence

The CTO v6 authorization states that v6 is the final authorized implementation cycle. This review reproduces a new ACCIDENT-class finding in the controlled-environment evidence dimension. Therefore:

- emitter/launcher v6 is **not accepted**;
- A4/B1 remains unmet;
- binding run-2 remains blocked;
- no silent v7 implementation cycle is authorized.

The finding concerns controlled-environment evidence rather than the four measurement dimensions enumerated in the CTO convergence argument (process, network, time, executable provenance). On the plain text of the reauthorization, this is outside the asserted closed dimension set and therefore requires CTO architectural escalation/redesign-or-descope adjudication rather than another implementation repair cycle by default.

## Additional scope observations, non-verdict-changing

- Posix paths were not live-tested on this Windows host. Release-tester's prior observation that posix socket matching/creation evidence is weaker remains a topology limitation requiring explicit doctrine or hardening before any posix reliance.
- I did not re-review product instrumentation correctness beyond the server-log fact reproduced here; this verdict concerns launcher/emitter evidence machinery.
- All temporary servers created by the probes were stopped. The pre-existing port-3110 test server was used read-only for the creation-before vector and was not mutated.

## Bottom line

The v6 network-identity repair works against the exact V5-F1 vectors. Nevertheless the exact v6 machinery still emits false controlled-credential-boundary evidence from genuine launcher output on the Windows binding topology. **FAIL for binding reliance.**
