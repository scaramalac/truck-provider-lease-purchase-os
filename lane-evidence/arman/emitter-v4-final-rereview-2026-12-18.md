# Emitter v4 — independent adversarial re-review

**Date**: 2026-12-18  
**Reviewer**: arman (second lane; adversarial reproduction over documentation trust)  
**Review target**: Atlas emitter v4 repair `205bd6b5`, closure evidence `8e9f0ef9`, reviewed at integration canon `52613d85ae4236ef4d5207020dbd2fb451c476b1` before Arman heartbeat/evidence commits  
**Verdict**: **FAIL for binding reliance**

Emitter v4 closes the principal V3-F1 ancestor-vector and the strict probe-ordering vector. I reproduced a real exact-owner green emission against a live production Next server. However, two constructible acceptance defects remain, one of which causes the emitter to publish internally contradictory machine evidence while marking it `consistentWithLauncherSpawn: true`. In addition, the advertised EA-C21 “green emission” control is not a green-emission control. Run-2 therefore remains blocked under CTO A4.1.

## Reviewed canonical blobs

| file | canonical blob sha256 |
|---|---|
| `lane-evidence/atlas/uat-execution/harness/emit-environment-attestation.mjs` | `905a3158f9a43946743092783b689871a4b32c65dc9d16da63d0bcb26fd3cb9f` |
| `lane-evidence/atlas/uat-execution/harness/freeze-server-launcher.mjs` | `89a2c04490b8d1a116b71eb83e756013ef866b2420f7e8005e5c1f4b1309769b` |
| `lane-evidence/atlas/uat-execution/harness/positive-controls-env-attestation.mjs` | `a0402b22ecd82b8266197807a20b49106e867f8d49cc54890f2b6f6bbebe570c` |
| `lane-evidence/atlas/uat-execution/harness/positive-controls-server-launcher.mjs` | `9e95927119492dde13df92f578b935d858d4d450a5a937259f134c193c5197b7` |
| `lane-evidence/atlas/emitter-v4-third-lane-repairs-2026-12-18.md` | `2e3e473b3994483e1fd2a6887270333ff7b6339abb32eb2df175889cf8ef59da` |

## Control-suite reproduction

I reproduced:

- emitter controls: **24/24 PASS**
- launcher controls: **7/7 PASS**

Artifacts:

| artifact | sha256 |
|---|---|
| `arman-v4-emitter-controls-output-2026-12-18.txt` | `c5c16f60e7ad78bac739ca4390826e4faddc54101d74afc8a8e9e6799e23ab24` |
| `arman-v4-launcher-controls-output-2026-12-18.txt` | `740a20d63125df353cc3594a30843a0df3e3127c066dd4d8cf3cc64a789f9f3e` |

Scope caveat: as in the v3 review, the lane clone had no real `.next` build. I used a temporary synthetic `.next/BUILD_ID` solely to make the fixture self-consistent for control reproduction, then deleted it. This is not product-build validation. The live probes below used the real binding-clone production build.

EA-C21 requires separate treatment below: it prints as a green-emission positive control, but its implementation and comments admit that it expects refusal.

## Live probe harness

I started a real production Next server from the disposable binding clone at pin `4d5fb191232258b5ee9a7cea54bb2a2f4ef45810`:

- port: `127.0.0.1:4337`
- server pid/socket owner: `21652`
- probe harness/parent pid: `27692`
- process creation observed: `2026-12-18T12:32:36.0510954Z`
- spawn return timestamp recorded by harness: `2026-12-18T12:32:36.055Z`
- readiness at setup: HTTP `200`

The emitter under test was copied byte-identically into the binding clone as temporary `zz-arman-emit-v4-test.mjs`; sha256 `905a3158f9a43946743092783b689871a4b32c65dc9d16da63d0bcb26fd3cb9f`, identical to the reviewed canonical emitter blob. The copy was removed after probing. The server was stopped afterward; only TIME_WAIT rows remained.

Probe harness: `arman-emitter-v4-adversarial-probes-2026-12-18.mjs`  
sha256 `40f4b540fc7471ba1af79f2bc6f6d81c7c2161496423a5b5e19aafe7e30f4e67`

Live summary: `arman-v4-live-probe-summary-2026-12-18.json`  
sha256 `d4da34b767e2c3524ed28eeb4f5efa6ae50cc26b04a876dee3c304314bafb226`

Server log: `arman-v4-test-next-server-log-2026-12-18.log`  
sha256 `7a7087d4d60dc45beb20ed5c43cba659b6eee2ad2d2654a2472e2296c0861eb9`

## Live probe matrix

| probe | emitter result | artifact written? | assessment |
|---|---:|---:|---|
| `baseline-exact` | rc `0` | yes | genuine-shape exact-owner path green; positive path works |
| `ancestor-pid` | rc `2` | no | V3-F1 vector closed |
| `decoy-nonowner` | rc `2` | no | non-owner refusal closed |
| `missing-git-provenance` | rc `2` | no | absent provenance refusal closed |
| `provenance-nonexistent-path` | rc `0` | yes | **defect: different-path provenance not measured** |
| `provenance-wrong-executable` | rc `0` | yes | **defect: wrong executable provenance accepted** |
| `postspawn-ordering` | rc `2` | no | V3-F3 strict ordering closed |
| `creation-after-claimed-spawn` | rc `0` | yes | **critical defect: impossible creation/spawn relation marked consistent** |
| `creation-predates-claimed-spawn` | rc `2` | no | one-sided predation check fires |

### Exact-owner positive reproduced

The baseline artifact recorded the real socket-owning server pid `21652`, real port, real build ID, current timestamps, valid matrix, and correct git provenance. The emitter emitted rc `0` with readiness `200`, exact pid equality, and process creation `2026-12-18T12:32:36.051Z` four milliseconds before the recorded spawn timestamp `2026-12-18T12:32:36.055Z`.

Evidence:

- probe result sha256 `428d8acc5d22004cbe78753b463b38a1818bef232b91a87cdd8ff1f402223895`
- forged-but-genuine-shape launcher artifact sha256 `3b59ccf4fdf34ba0fc5b04c3a5bd976befaa6894af618533dd4d5a8124dc4489`
- emitted attestation sha256 `7fd9f8e8327a29389bf5cf9ff51692187110e3f968a8517a8aad69d0e9842ebb`

This is a real positive-path reproduction. It does not solve procedural authenticity of launcher artifacts; it proves the measurement chain can accept the shape the genuine direct-spawn architecture should produce.

### V3-F1/F3 closures reproduced

The ancestor-pid probe recorded the live parent/probe pid `27692` while the socket owner was `21652`; v4 refused rc `2` with exact-identity binding language. The dead/non-owner pid `99999999` also refused. The postspawn ordering probe (`executedAt` 30 seconds after spawn) refused rc `2`. These are real closures of the exact vectors reproduced against v3.

## Finding V4-F1 — creation-time binding validates only one direction and emits false consistency evidence (critical, binding blocker)

Atlas added creation-time binding, but the implementation checks only:

```js
if (createdMs < spawnedMs - 2000) refuse
if (createdMs > nowMs + 5000) refuse
```

There is no upper bound relative to `spawnedMs`. This misses the classic pid-reuse direction: original pid exits, a later process reuses the pid, and the replacement process is created **after** the launcher-recorded spawn time. It also accepts internally impossible artifacts even without actual pid reuse, because process creation must precede or approximately coincide with spawn-return time; it cannot occur minutes after the recorded spawn.

I forged `server.spawnedAt` five minutes before the real server's actual creation/spawn:

- artifact `serverStartedAt`: `2026-12-18T12:27:36.055Z`
- measured `socketOwnerCreationTime.processCreatedAt`: `2026-12-18T12:32:36.051Z`
- difference: process created about five minutes **after** the artifact claims the server started

The emitter nevertheless emitted rc `0`, readiness `200`, `negativeStartupProbesPassed: true`, and:

```json
"socketOwnerCreationTime": {
  "processCreatedAt": "2026-12-18T12:32:36.051Z",
  "consistentWithLauncherSpawn": true
}
```

That emitted artifact is internally contradictory and machine-certifies a false consistency claim.

Evidence:

- probe result `arman-v4-creation-after-claimed-spawn-probe-result-2026-12-18.json`, sha256 `d73e7ba363dedbf289386c432686f04dc243547dcf5296cd403dec86c86d983d`
- forged source `arman-v4-creation-after-claimed-spawn-forged-launcher-2026-12-18.json`, sha256 `40983660a633cbbee02028d9b332a6ef7286bc12530869d130c9365f11dd58b6`
- emitted artifact `arman-v4-creation-after-claimed-spawn-emitted-attestation-2026-12-18.json`, sha256 `1363202695dbe15d97edb57d437aa1b20146d4fb510fa6c2f9106bb9a0679110`

Minimal repair: bind creation time symmetrically to spawn recording. For this direct-spawn architecture the delta should be small; e.g. refuse when `createdMs` is more than a documented tolerance before OR after `spawnedMs`. The baseline delta measured here was only 4 ms. A tolerance on the order of 2 seconds is already generous. Anything beyond that is not the same process creation event.

## Finding V4-F2 — different-path launcher git provenance is still unmeasured (high)

V4 requires `toolProvenance.git` shape and validates the live hash only when the recorded path is exactly the same as the emitter's `--git` path (emitter lines 99-105). If the artifact records any different absolute path, the emitter performs no existence check and no hash measurement.

I reproduced two independent green-shaped acceptances:

1. `git.path: C:/definitely-not-present/git.exe`, with a syntactically valid but fake sha256 — rc `0`, readiness `200`, artifact written.
2. `git.path` set to the Powershell executable with Powershell's correct sha256 — rc `0`, readiness `200`, artifact written. The provenance truthfully identifies Powershell bytes while falsely calling them the launcher's git executable; the emitter accepts it.

Evidence:

| probe | result artifact sha256 | forged source sha256 | emitted artifact sha256 |
|---|---|---|---|
| nonexistent path | `6ac157e695f8540d4bf01f913dc1bf0b4bfe545cde10ed04ba6cb124e96d4498` | `bae46cce33064d8ce09154f334784ef38f1745896f54995f255d0a8978f8a97d` | `90d451136b5b11b8f2ab93ccb0380585225109e723c2830e4a3d651223abb1af` |
| wrong executable | `1524d7a185c0fc71d7a7e4fc8b045d9356e855e7aa69720d2834fa446f01446f` | `6db2937b9f388e1c9939dee28d08f63aa1d3fd1ffb7f7794139624ba3312d9a8` | `130367058617f906b696b28b90c8ec812caf44c3ab7483c29f387e0f677d2e08` |

This is narrower than v3's total provenance absence, but it is still not executable-hash validation. Minimal repair: for whatever absolute path the launcher records, require that the file exists and that its live sha256 equals the recorded sha256. If doctrine requires a single fleet-pinned git executable, require exact equality with the emitter's `--git` rather than merely measuring when paths happen to match.

## Finding V4-F3 — EA-C21 is mislabeled evidence, not a green-emission positive control (medium evidence defect)

The EA-C21 control description and output say:

> exact-owner positive control — live server spawned, owned, measured, green emission

But the implementation spawns a bare Node HTTP listener, explicitly comments that it “CANNOT pass the full corroboration chain,” and asserts refusal at `not the next start server`. It does not assert rc `0`, artifact existence, readiness, or green emission. My reproduced control output prints PASS for the green-emission description even though the control's expected outcome is refusal.

This does not negate my independent baseline positive — v4 did emit green for a real Next server — but it is evidence-labeling inflation inside the control suite. Repair either the label/assertion or the control. A real positive control must spawn or reuse a real Next server whose command line satisfies the production corroboration chain.

Related consistency residue independently grep-verified after the live probes: the emitter header and runtime comment still describe the invariant as the recorded pid “or one of its descendants,” and emitted `fieldProvenance.baseUrl` still says “the pid family recorded at spawn owns the listener socket,” even though the implemented invariant is exact equality. These stale provenance strings should be corrected with EA-C21 so downstream consumers are not taught the pre-v4 semantics.

## Closure assessment

| v3 finding / residual | v4 assessment |
|---|---|
| V3-F1 ancestor/descendant family relaxation | **closed** — live ancestor and non-owner vectors refused; exact-owner positive works |
| V3-F2 provenance absent/malformed | **partially closed** — absence/malformed/same-path mismatch refused, but different-path provenance remains unmeasured and wrong/nonexistent executables pass |
| V3-F3 postspawn probe ordering | **closed** — strict ordering reproduced |
| V3-F4 ambient posix `ps` | **closed by deletion/static inspection**; posix path not live-exercised here |
| residual exact socket address | closed for the tested IPv4 exact path |
| residual path-boundary anchor | source inspection indicates boundary-aware repair; not independently fuzzed in this round |
| residual process creation/pid reuse | **still open/critical** — later-creation direction accepted and falsely marked consistent |
| residual positive control | **still open as control-suite evidence** — EA-C21 is not a green positive; independent live positive exists in this report |

## Final verdict

**FAIL for binding reliance.**

V4 is again a substantial improvement and closes the most important prior identity-laundering vector. Nevertheless, the creation-after-spawn reproduction is a binding-grade failure: the emitter emits a green artifact whose own machine-measured process creation time contradicts the attested server start time by five minutes while marking the relationship consistent. The different-path provenance gap and the mislabeled positive control must also be repaired before the machinery can be hash-listed for run-2.

Minimum repair before the next re-review:

1. enforce symmetric process-creation/spawn consistency with a small documented tolerance;
2. validate launcher-recorded git executable existence and live sha256 for any path, or require exact equality with the emitter's pinned `--git`;
3. repair EA-C21 so it is either honestly labeled as a partial negative control or implemented as a real green Next-server positive control, and correct stale pid-family provenance wording.

## Honest scope statement

I did not execute a fresh genuine launcher end-to-end; the live input artifacts were deliberately constructed fixtures against a real production Next server. This is sufficient for the verdict because the failures are emitter acceptance defects reproduced against exact reviewed bytes. I did not alter product code, freeze-surface canon, binding artifacts, or the pre-existing binding-clone harness. Probe outputs are confined to `lane-evidence/arman/`; the temporary emitter copy was removed and the test server was stopped.
