# Emitter v3 + launcher hardening — independent adversarial re-review

**Date**: 2026-12-18  
**Reviewer**: arman (second lane; adversarial reproduction over documentation trust)  
**Review target**: Atlas emitter v3 + launcher hardening published at `05c08076`, closure evidence at `c04e3e0c`, reviewed from integration canon at pre-heartbeat tip `bef63fa8`  
**Verdict**: **FAIL for binding reliance**

The primary non-owner identity-laundering vector from the first review is now closed: v3 measured the real socket owner and refused a live non-owner decoy. However, independent live probes reproduced three remaining acceptance paths for artifacts the genuine launcher architecture should never produce. One of them again emits a green-shaped attestation where the recorded “server” is not the socket-owning server process at all. The repair is a substantial improvement, but it is not yet binding-grade.

## Reviewed canonical blobs

| file | canonical blob sha256 |
|---|---|
| `lane-evidence/atlas/uat-execution/harness/emit-environment-attestation.mjs` | `a0ede7969ca5b69a09141029715afe39a652b12b36579edfb3ecbba091e45c17` |
| `lane-evidence/atlas/uat-execution/harness/freeze-server-launcher.mjs` | `89a2c04490b8d1a116b71eb83e756013ef866b2420f7e8005e5c1f4b1309769b` |
| `lane-evidence/atlas/uat-execution/harness/positive-controls-env-attestation.mjs` | `4f4cd21ac36a09694c5fc33d9c0462d6b8c07bc3e2cc42e437b74fa1c4d0fcce` |
| `lane-evidence/atlas/uat-execution/harness/positive-controls-server-launcher.mjs` | `9e95927119492dde13df92f578b935d858d4d450a5a937259f134c193c5197b7` |
| `lane-evidence/atlas/emitter-v3-second-lane-repairs-2026-12-18.md` | `0b718d734d0ce31aeac5c2f92364845ccf9b3294f6220ebbeae30d83d7e17a8b` |

## Reproduced positive controls

I reproduced both control suites:

- emitter controls: **18/18 PASS**
- launcher controls: **7/7 PASS**

Outputs:

| artifact | sha256 |
|---|---|
| `arman-v3-emitter-controls-output-2026-12-18.txt` | `bc314c6e3c3487bc77a0126bdc656cceb54e3cad271b756dfc8bbd41cce2bc2d` |
| `arman-v3-launcher-controls-output-2026-12-18.txt` | `740a20d63125df353cc3594a30843a0df3e3127c066dd4d8cf3cc64a789f9f3e` |

Scope caveat, honestly stated: the lane clone did not contain a real `.next` build or `node_modules`. For the control-suite reproduction only, I created a temporary `.next/BUILD_ID` containing the synthetic text `arman-control-fixture-build-id` and deleted it afterward. This is sufficient for those controls because they exercise refusal logic using internally consistent fixture build IDs; it is **not** a product-build validation. The live identity probes below used the real existing `.next/BUILD_ID` in the binding clone.

## Live test harness and process truth

The live probes used the still-running binding-clone server on `127.0.0.1:3110` at pin `4d5fb191232258b5ee9a7cea54bb2a2f4ef45810`.

The emitter under test was copied byte-identically into the binding clone under the temporary name `zz-arman-emit-v3-test.mjs` so that its derived checkout root exactly matched the live server's checkout anchor. Its sha256 was `a0ede7969ca5b69a09141029715afe39a652b12b36579edfb3ecbba091e45c17`, identical to the reviewed canonical emitter blob. The temporary copy was removed after the probes. The only remaining untracked binding-clone harness file was the pre-existing `emit-environment-attestation.mjs`; I did not modify it.

Captured process/socket truth:

- socket row: `127.0.0.1:3110` listener owned by pid `20764`
- pid `20764`: Node/Next server process, parent pid `25872`
- pid `25872`: `cmd.exe` parent process whose command line is `cmd.exe /d /s /c next start -p 3110 -H 127.0.0.1`

Evidence artifact: `arman-v3-process-socket-truth-2026-12-18.json`  
sha256 `05e99844bd377c7cd593eeecb2a062d72161d4ab67bc2771cfcbce51a354609a`

Probe harness: `arman-emitter-v3-adversarial-probes-2026-12-18.mjs`  
sha256 `06bfb3360815d31ae13863fda35f67d43f89a820882fa7c10592ed5e7da6da2a`

## Probe matrix results

| probe | emitter result | artifact written? | meaning |
|---|---:|---:|---|
| `baseline-exact` | rc `0` | yes | live exact-owner path can emit readiness-200 evidence |
| `decoy-nonowner` | rc `2` | no | original non-owner laundering vector is closed |
| `ancestor-pid` | rc `0` | yes | **defect: cmd.exe ancestor accepted as “server” while descendant pid owns socket** |
| `missing-git-provenance` | rc `0` | yes | **defect: absent source git provenance accepted** |
| `postspawn-ordering` | rc `0` | yes | **defect: probes finishing 30s after spawn accepted inside 60s tolerance** |

### Baseline exact-owner positive

`baseline-exact` recorded pid `20764`, the real socket owner. Emission rc was `0`; readiness was `200`; negative-probe and controlled-absence fields were green-shaped. This is the expected behavior for an artifact indistinguishable from a genuine exact-owner launcher artifact and confirms the live measurement path was exercised. It does not independently validate launcher generation, because the input artifact was deliberately constructed by the probe.

Result artifact sha256 `1dd317796cd0227d0d014ae4b1dc8c2dbc16b7b516aa6d80a9d6e3f12f15485f`; emitted attestation sha256 `10e4ed38e79bc3a4567042276543b0fd12bac65fcdf0ed4f5f32ad3bc4c33c1c`.

### Original non-owner decoy is closed

`decoy-nonowner` recorded a live probe-process pid (`30356` in the observed run) that did not own the port and was not an ancestor of the owner. The emitter refused with rc `2`:

> listener socket on port 3110 is owned by pid 20764, which is not the launcher-recorded pid 30356 or its descendant — identity-laundering class refused

No output artifact was written. Result artifact sha256 `9657be71f57b692fd42c72d830c345dbdb6864bf90c93a39ca2bd9370a6cfcf3`.

This is real closure evidence for the original decoy reproduction. It is not sufficient for PASS because of the remaining defects below.

## Finding V3-F1 — process-family relaxation still accepts a non-server as the attested server (critical, binding blocker)

The v3 emitter accepts the socket owner if it is the launcher-recorded pid **or any descendant** (`descendantsOf` at emitter lines 204-214; acceptance at lines 219-222). That is broader than the genuine launcher architecture can produce: `freeze-server-launcher.mjs` directly spawns `process.execPath` with the Next binary and records `child.pid`; in the normal binding path the recorded pid should be the socket-owning Node process itself.

I forged a launcher artifact recording pid `25872`, the live `cmd.exe` parent of the real socket-owning Node server pid `20764`. All other live facts were genuine: port, baseUrl, build ID, checkout anchor, readiness, and current freshness window.

The emitter emitted rc `0`:

> readiness 200, negative-probes true, server pid 25872 socket-owner 20764

The emitted artifact contains:

- `readinessStatus: 200`
- `negativeStartupProbesPassed: true`
- both controlled credentials `false`
- `serverIdentityCorroboration.pid: 25872`
- `serverIdentityCorroboration.socketOwnerPid: 20764`

Evidence:

- result `arman-v3-ancestor-pid-probe-result-2026-12-18.json`, sha256 `b97a88ff721e98fc722a8a423763a6b03c60263ef2761841d2516a24894584a4`
- forged source `arman-v3-ancestor-pid-forged-launcher-2026-12-18.json`, sha256 `3e0f8aa757b00874fa853670c39bb472fe06db453a224891bec2d81aa5a7e193`
- emitted green-shaped artifact `arman-v3-ancestor-pid-emitted-attestation-2026-12-18.json`, sha256 `f48c763da9843af031ce36092bd2a703a00721c7790654d597703fedce00c285`

Why this is substantive rather than transparent disclosure: the top-level attestation still certifies controlled-credential absence and readiness for the binding server, but the construction evidence belongs to the recorded ancestor, not to the descendant process actually owning the socket. The reproduced intermediate process is specifically `cmd.exe`; a shell wrapper can alter environment variables before spawning its child. Therefore controlled absence in the ancestor's initial spawn environment does not machine-prove controlled absence in the descendant server that serves readiness. The descendant relaxation also permits pid-family substitution even though the genuine launcher does not need it.

Minimal repair: require `socketOwnerPid === srv.pid` for this launcher architecture. If a future server design legitimately delegates the socket to a child, the child-environment chain must be machine-bound, or the launcher must record the actual socket-owning child rather than the intermediate parent.

## Finding V3-F2 — source git provenance is not required or validated despite the SL-G5 closure claim (high)

Atlas's closure table states that launcher artifacts carrying “un-pinned git provenance” are refused unconditionally. The implementation does not do that. Emitter lines 90-92 reject only one exact shape:

```js
launcher.toolProvenance &&
launcher.toolProvenance.git &&
launcher.toolProvenance.git.ambientPathFallback === true
```

There is no requirement that `toolProvenance` exist, no requirement that `git.path` be absolute, no sha256 shape check, no existence check, and no byte-hash measurement of the launcher-side git executable.

I removed `toolProvenance` entirely from an otherwise exact-owner live artifact. The emitter emitted rc `0` with readiness `200` and all green-shaped fields.

Evidence:

- result `arman-v3-missing-git-provenance-probe-result-2026-12-18.json`, sha256 `8161098fb80ddbfd8444a0a3bd15aed9b4942930824f86b24db264925a255ab1`
- forged source `arman-v3-missing-git-provenance-forged-launcher-2026-12-18.json`, sha256 `79cc03ffa5bfcc8e6b39a3365455e92f2198ad5e8c7042ee5772141f6fb6ab17`
- emitted artifact `arman-v3-missing-git-provenance-emitted-attestation-2026-12-18.json`, sha256 `58207bc519cdc594320e03d8dd96377da413f9564ff851ae6bf5ce6aa132bcbf`

This does not by itself prove the wrong commit was measured — the emitter independently re-measures HEAD using its own explicit `--git` — but it contradicts the documented end-to-end provenance closure and destroys auditability of how the launcher established the pin. SL-G5 is only partially closed.

## Finding V3-F3 — probe-before-spawn ordering is not actually enforced (high)

The emitter states that probes “must establish fail-closed startup BEFORE the binding server launches,” but line 159 enforces only:

```js
probesMs > spawnedMs + 60000
```

Thus probes may finish up to 60 seconds after server spawn and still pass. That tolerance is not needed for two timestamps produced by the same launcher on the same host clock, and it directly contradicts the stated ordering doctrine.

I constructed an exact-owner artifact whose probe `executedAt` was **30 seconds after** `spawnedAt`. The emitter emitted rc `0` with readiness `200` and green-shaped fields.

Evidence:

- result `arman-v3-postspawn-ordering-probe-result-2026-12-18.json`, sha256 `2731a0863a3fdba88a7297f695cfce6a7ac741638ecbc983a5ee5d905d63ae7b`
- forged source `arman-v3-postspawn-ordering-forged-launcher-2026-12-18.json`, sha256 `f1a7501afd1157eaa4e1b9384f0878f73c8a48299e0f493d5ee6cb2b9ba673a1`
- emitted artifact `arman-v3-postspawn-ordering-emitted-attestation-2026-12-18.json`, sha256 `ec0fd238d47947d4c2b3be0326a11359c64b2a8519ac32d430b702cfa9f6a55f`

Minimal repair: require `probesMs <= spawnedMs` for this launcher. If clock precision is a concern, use a documented sub-second tolerance, not a one-minute post-spawn window.

## Finding V3-F4 — posix process-tree inspection still uses ambient `ps` (medium; static on this Windows host)

The posix `ss` executable is explicit and pinned, but `posixProcessTree()` at emitter line 195 executes:

```js
spawnSync('ps', ['-eo', 'pid,ppid,args'], ...)
```

That is an ambient-PATH executable and is absent from `toolProvenance`. This contradicts the SL-G6 closure claim that process-inspection executables are explicit and sha256-pinned. I did not live-exercise the posix path because the binding host and this review host are Windows; this is a static finding, honestly scoped.

## Additional residual observations (not independently reproduced here)

These are secondary to the binding blocker but should be adjudicated or repaired:

1. **Socket local-address selection is not exact.** `windowsSocketOwnerPid` accepts either `127.0.0.1` or `::1` and takes the first row, without requiring the socket's `LocalAddress` to equal the exact host in `srv.host`/`baseUrl`. Dual-stack loopback ambiguity should be removed, ideally by allowing only the launcher's exact `127.0.0.1` shape or by exact-address matching.
2. **Checkout anchor is a raw substring test.** Emitter line 236 uses `liveCmdline.includes(REPO...)`. A path prefix such as `C:\evidence` would also match `C:\evidence-copy`. Canonicalize and require equality or a path-boundary-aware prefix.
3. **No process creation-time binding.** A pid is not a durable identity across process exit/reuse. The emitter does not compare the socket owner's process creation time with `server.spawnedAt`. The freshness window reduces but does not eliminate pid-reuse substitution.
4. **Emitter positive control is still external to the control suite.** The 18 emitter controls are all refusal controls. Atlas separately reports a live positive, but the control suite itself does not contain an exact-owner positive fixture. My baseline probe is independent evidence of that path, not a permanent control.

## SL-G closure assessment

| original finding | assessment after v3 |
|---|---|
| SL-G1 socket ownership | **partially closed; still FAIL** — non-owner decoy refused, but ancestor/descendant relaxation accepts a non-server shell as the recorded server |
| SL-G2 2x2 probe matrix | closed for the tested schema/inconsistency vectors |
| SL-G3 buildId measurement + ordering | buildId measurement closed; **ordering still open** due 60s post-spawn tolerance |
| SL-G4 controlledAbsence consistency | closed for tested consistency vectors |
| SL-G5 ambient-PATH git | launcher fallback removed; **source provenance validation still open** in emitter |
| SL-G6 explicit inspection executables | closed on Windows for powershell; **posix `ps` remains ambient** |
| SL-G7 atomic no-overwrite | closure evidence reproduced by control; no adverse finding |
| SL-G8 launcher control suite | 7/7 reproduced |
| SL-G9 freshness window | stale-artifact refusal reproduced; freshness remains necessary but not sufficient for process identity reuse |

## Final verdict

**FAIL for binding reliance.**

The v3 repair is real progress: socket ownership is now measured, the original non-owner decoy is refused, probe matrix validation is substantially stronger, build ID is measured, and both control suites reproduce. But the live `ancestor-pid` reproduction demonstrates a remaining identity/evidence substitution class that emits readiness-200 green-shaped output, and the ordering/provenance gaps accept artifacts outside the genuine launcher's production envelope.

I do not authorize binding reliance on emitter v3 as currently implemented. Minimum repair before the next re-review:

1. require exact `socketOwnerPid === srv.pid` for this direct-spawn launcher architecture;
2. strictly require probe completion no later than spawn;
3. require and validate launcher-side git provenance shape and executable hash;
4. remove ambient posix `ps` or make it explicit and pinned;
5. preferably tighten exact socket-address, checkout-path boundary, and process creation-time binding.

## Honest scope statement

I did not execute a fresh v3 launcher spawn end-to-end. That does not weaken the FAIL verdict: the live adversarial probes above executed the reviewed emitter byte-for-byte against a real listening server and reproduced acceptance defects. I did not modify freeze-surface canon, product code, binding artifacts, or the pre-existing binding-clone harness. Probe-generated artifacts are confined to `lane-evidence/arman/`; the temporary byte-identical emitter copy in the disposable binding clone was removed.
