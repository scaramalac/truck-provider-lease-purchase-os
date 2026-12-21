# Emitter v4 — ci-doctor independent adversarial re-review

**Date**: 2026-12-18  
**Reviewer**: ci-doctor (fresh non-repairer lane)  
**Review target**: atlas emitter v4 at repair commit `205bd6b5`, closure evidence posted at `8e9f0ef9`, reviewed from integration canon tip `a1f8cdb0`  
**Verdict**: **FAIL for binding reliance**

The central V3-F1 identity repair is real: exact socket-owner pid equality is implemented and the live ancestor-pid reproduction now refuses. The ordering and missing-provenance reproductions also refuse. However, two live probes still emit readiness-200 green-shaped attestations for launcher-artifact shapes outside the genuine launcher production envelope. One of them causes the emitted artifact to assert `consistentWithLauncherSpawn: true` when the measured socket-owner process was created **30 minutes after** the claimed launcher spawn. That is affirmative false machine evidence, not merely missing disclosure.

## Reviewed canonical blobs

| file | canonical sha256 |
|---|---|
| `lane-evidence/atlas/uat-execution/harness/emit-environment-attestation.mjs` | `905a3158f9a43946743092783b689871a4b32c65dc9d16da63d0bcb26fd3cb9f` |
| `lane-evidence/atlas/uat-execution/harness/freeze-server-launcher.mjs` | `89a2c04490b8d1a116b71eb83e756013ef866b2420f7e8005e5c1f4b1309769b` |
| `lane-evidence/atlas/uat-execution/harness/positive-controls-env-attestation.mjs` | `a0402b22ecd82b8266197807a20b49106e867f8d49cc54890f2b6f6bbebe570c` |
| `lane-evidence/atlas/emitter-v4-third-lane-repairs-2026-12-18.md` | `2e3e473b3994483e1fd2a6887270333ff7b6339abb32eb2df175889cf8ef59da` |

Probe harness: `lane-evidence/ci-doctor/emitter-v4-independent-probes-2026-12-18.mjs`, sha256 `1e0668e8bc98e1e835d9bf6ce358838b1bc20ce688574f2a0b69b3fbb760d8af`.  
Machine report: `lane-evidence/ci-doctor/emitter-v4-review-live-probe-report.json`, sha256 `5f38068a557fa2626c4aa1295e94a18c3be5b1c0fbb0f50ba1195c984457e70a`.  
Artifact hash inventory: `lane-evidence/ci-doctor/emitter-v4-review-artifact-hashes.json`.

## Reproduced control suites

- emitter controls: **24/24 PASS** — output `emitter-v4-review-controls-output.txt`, sha256 `c5c16f60e7ad78bac739ca4390826e4faddc54101d74afc8a8e9e6799e23ab24`
- launcher controls: **7/7 PASS** — output `emitter-v4-review-launcher-controls-output.txt`, sha256 `740a20d63125df353cc3594a30843a0df3e3127c066dd4d8cf3cc64a789f9f3e`

Scope caveat: the ci-doctor clone lacked a real `.next` build, so emitter controls were run with a temporary synthetic `.next/BUILD_ID` fixture and it was deleted afterward. This is sufficient for those refusal controls. Live probes below used the real binding clone build.

## Live process/socket truth

The live binding-clone server remained available throughout review:

- checkout: `C:\Users\scara\lane-work\rc-binding-repo`
- pin: `4d5fb191232258b5ee9a7cea54bb2a2f4ef45810`
- listener: `127.0.0.1:3110`
- socket owner: pid `20764`
- parent: pid `25872` (`cmd.exe` wrapper shape)
- owner command line: `"node" "C:\Users\scara\lane-work\rc-binding-repo\node_modules\.bin\\..\next\dist\bin\next" start -p 3110 -H 127.0.0.1`
- owner creation time: `2026-12-18T09:33:48.445Z`
- buildId: `AVgWOHr9cZ06ITWMSkgzt`

The emitter under test was copied byte-identically into the binding-clone harness path under a temporary `zz-ci-doctor-emit-v4-review.mjs` name so its derived checkout anchor matched the live server. The copy was removed after the probes; the probe report records `temporaryCopyRemoved: true`.

## Probe matrix

| probe | result | artifact written? | assessment |
|---|---:|---:|---|
| baseline exact owner pid `20764` | rc `0`, readiness `200` | yes | exact-owner measurement path works live |
| arman ancestor pid `25872` | rc `2` | no | **V3-F1 closure reproduced** |
| missing `toolProvenance` | rc `2` | no | V3-F2 absence closure reproduced |
| probes 30s after spawn | rc `2` | no | **V3-F3 closure reproduced** |
| process created 30min before claimed spawn | rc `2` | no | implemented predate direction refuses |
| process created 30min after claimed spawn | rc `0`, readiness `200` | yes | **new V4-F1 defect reproduced** |
| nonexistent different-path git provenance with zero hash | rc `0`, readiness `200` | yes | **new V4-F2 defect reproduced** |

## Confirmed closures

1. **V3-F1 ancestor/descendant identity laundering: closed for the reproduced vector.** The family walk is deleted; exact `socketOwnerPid !== srv.pid` refusal fired live against the real `cmd.exe` parent pid. No artifact was written.
2. **V3-F3 post-spawn probe ordering: closed.** The exact 30-second post-spawn vector now refuses with no artifact.
3. **V3-F2 missing provenance: partially closed.** Complete absence of `toolProvenance` now refuses. A different-path unmeasured provenance shape remains open as V4-F2 below.
4. **V3-F4 ambient posix `ps`: closed by deletion.** The process-tree walk is gone; posix command-line corroboration reads `/proc/<pid>/cmdline` directly. I did not live-exercise posix on this Windows host.
5. Exact-address matching, path-boundary anchoring, atomic no-overwrite, probe matrix validation, controlled-absence consistency, buildId live measurement, and freshness controls showed no adverse finding in this review.

## Finding V4-F1 — creation-time binding is one-sided and accepts the impossible post-spawn process shape (high; binding blocker)

The v4 repair checks only:

```js
if (createdMs < spawnedMs - 2000) refuse
if (createdMs > nowMs + 5000) refuse
```

It never rejects the equally impossible shape `createdMs > spawnedMs`. In the genuine launcher architecture, `spawnedAt` is recorded after `spawn()` returns; process creation cannot postdate that record by minutes. The valid relation is a narrow window around `createdMs <= spawnedMs`, not merely “not more than two seconds before.”

I constructed a launcher-shaped artifact claiming spawn at `2026-12-18T09:03:48.445Z`, thirty minutes before the real socket owner's measured creation time `2026-12-18T09:33:48.445Z`. All other live facts were genuine. The emitter emitted rc `0`, readiness `200`, `negativeStartupProbesPassed: true`, controlled credentials false, exact pid equality true.

The emitted artifact is the important evidence: it contains

```json
"serverStartedAt": "2026-12-18T09:03:48.445Z",
"socketOwnerCreationTime": {
  "processCreatedAt": "2026-12-18T09:33:48.445Z",
  "consistentWithLauncherSpawn": true
}
```

That is internally contradictory and affirmatively false: the process was created 30 minutes after the attested server start, yet the artifact marks the relationship consistent. This is exactly the stale-artifact/pid-reuse class the residual-3 repair was intended to close: an older launcher artifact can be reused after the original process exits if a later next-server process reuses the pid and matches port/checkout corroboration. The probability is low, but the control was added precisely to make that class machine-detectable. As implemented it detects only one temporal direction.

Evidence:

- input: `emitter-v4-review-creation-after-claimed-spawn-launcher.json`, sha256 `05450f5093253aae0158b74f7f436732e23e1d7a446889764a91f10fd97d3119`
- emitted green-shaped artifact: `emitter-v4-review-creation-after-claimed-spawn-emitted.json`, sha256 `2851d16b72f8e3b42819cf95614973e8b9eca4899632dc369aff1b90e3be33ae`
- opposite-direction control input: `emitter-v4-review-creation-before-claimed-spawn-launcher.json`, sha256 `70c872b2c2ca749486d2d9f5c2f70a2aa69c2fdfe9b60e02f0ed9601b85c2ebf` — correctly refused

Minimal repair:

1. reject socket-owner creation times materially after `server.spawnedAt` as well as materially before it, using one documented narrow tolerance and explaining the direction of the genuine launch-time ordering;
2. emit `consistentWithLauncherSpawn` only after both directions pass;
3. add positive controls for both impossible directions, including a green-shaped-output regression asserting that no artifact is written.

## Finding V4-F2 — launcher git provenance is validated only for the same-path special case (medium-high)

V4 requires `toolProvenance.git` to exist, be absolute, and carry a sha256-shaped string. It live-measures the hash only when `gitProv.path` equals the emitter's own `--git` path. A launcher artifact naming any other path is accepted without existence or content validation.

I replaced provenance with:

```json
{ "path": "C:\\definitely-not-the-emitter-git\\git.exe", "sha256": "0000..." }
```

The path does not exist and the hash is trivially false. The emitter emitted rc `0`, readiness `200`, and a green-shaped artifact.

Evidence:

- input: `emitter-v4-review-unmeasured-different-git-provenance-launcher.json`, sha256 `4f7951d9c0366b05356dbcf9899cac6df41ec526015e2aa30418c688dcbd2124`
- emitted artifact: `emitter-v4-review-unmeasured-different-git-provenance-emitted.json`, sha256 `b8acf3db8d187ccde6aa5aafb2aed670693f9ac549221b173b998317d76563cc`

This does not bypass the emitter's independent exact-pin measurement — that measurement uses its own explicit `--git` and remains sound. The defect is narrower but still substantive: the end-to-end launcher pin-establishment provenance is not machine-validated, despite the V3-F2 closure claim. A nonexistent executable with a zero hash is outside any genuine launcher production envelope.

Minimal repair: either require launcher git provenance to exactly match the emitter's explicit `--git` path and live hash, or measure the recorded path regardless of whether it matches; nonexistent/unreadable/mismatched executable provenance must refuse.

## Finding V4-F3 — positive-control evidence labeling is untruthful even though the live positive path exists (medium evidence-integrity defect)

EA-C21 is labeled:

> exact-owner positive control — live server spawned, owned, measured, green emission

and the control output therefore prints `PASS EA-C21 ... green emission`. The implementation does not assert green emission. It spawns a bare Node listener, expects refusal at `not the next start server`, and only asserts that the refusal was not the exact-ownership class. The file's own comments admit this.

This does not negate the separately reproduced live positive: my baseline exact-owner probe did emit rc `0` with readiness `200` against the real Next server. But the permanent control suite does not carry the green-emission positive that the label and atlas closure text claim. Certification evidence cannot rely on a control label that says green when the assertion is refusal-shaped.

Related truthfulness residue: the emitter header still describes the SL-G1 invariant as “recorded pid (or one of its descendants),” and emitted `fieldProvenance.baseUrl` still says “the pid family recorded at spawn owns the listener socket,” while `serverIdentityCorroboration` correctly says exact equality with no family relaxation. These comments/provenance strings should be corrected in the same repair.

Minimal repair: either make EA-C21 a true green-emission positive against a real Next-shaped server, or rename it honestly as an ownership-acceptance reachability control and keep the green live drill as separate evidence. Correct stale family-relaxation wording everywhere.

## Threat-model scope

This verdict does not demand adversarial completeness against a malicious operator on the operator-controlled host. Angel's terminal scoping is correct: the emitter cannot prove operator honesty. The findings above are narrower production-envelope and benign-confusion failures:

- impossible process/spawn chronology is machine-detectable and currently asserted as consistent;
- nonexistent executable provenance is machine-detectable and currently accepted;
- control output mislabels what it proves.

These are exactly the accident-proofing and diligence-evidence properties the machinery is supposed to provide.

## Final verdict

**FAIL for binding reliance.**

Minimum repair before the next independent re-review:

1. close both directions of process-creation/spawn chronology and stop emitting false `consistentWithLauncherSpawn` evidence;
2. machine-validate launcher git provenance for every accepted path, or require exact equality with the emitter's explicit git;
3. repair EA-C21/control wording and stale pid-family provenance text so the evidence says exactly what the machinery proves;
4. convert this review's two green-acceptance probes into permanent no-artifact positive controls.

Nothing herein modifies the emitter, launcher, product surfaces, freeze artifacts, or binding-run authorization. Run-2 remains blocked under A4 until a repaired emitter receives fresh independent PASS on exact bytes.
