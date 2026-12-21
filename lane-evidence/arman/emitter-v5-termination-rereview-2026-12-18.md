# Arman emitter v5 termination-cycle independent re-review — FAIL

Date: 2026-12-18  
Reviewer lane: arman (independent re-reviewer; not the v5 repairer)  
Reviewed pin: `4d5fb191232258b5ee9a7cea54bb2a2f4ef45810`  
Verdict: **FAIL for binding reliance — one new ACCIDENT-class finding reproduced live**

This is the fresh independent re-review required by CTO ruling `binding-run1-findings-adjudication-2026-12-18.md` A4 and the termination doctrine in `emitter-recursion-termination-ruling-2026-12-18.md`. It is machinery evidence only. It authorizes nothing.

## Exact reviewed bytes

The disposable binding-clone harness copies were byte-identical to canonical lane files:

| file | sha256 |
|---|---|
| `emit-environment-attestation.mjs` | `9ce0808a9046cb63a301ca55624f442fecc4b1fea0947bfeb0230ed43fd3cf97` |
| `positive-controls-env-attestation.mjs` | `0052ade5ff2cddf7f90d133496a2ffb7c1e80836cc5915b630815ddff1d0764e` |
| `freeze-server-launcher.mjs` | `89a2c04490b8d1a116b71eb83e756013ef866b2420f7e8005e5c1f4b1309769b` |
| `positive-controls-server-launcher.mjs` | `9e95927119492dde13df92f578b935d858d4d450a5a937259f134c193c5197b7` |

Copy hash record: `arman-v5-harness-copy-hashes-2026-12-18.txt`, sha256 `c63754f45ba71b903571e1c07444b6907bca3b9523e9dcd1290cefa50d029b41`.

The test harness used the established disposable binding clone/build-tree state. This review certifies only emitter/launcher machinery behavior under that harness; it makes no claim about product build provenance.

## Control-suite reproduction

Executed in the byte-identical disposable harness at the reviewed pin:

- emitter controls: **27/27 PASS**
- launcher controls: **7/7 PASS**

Outputs:

| artifact | sha256 |
|---|---|
| `arman-v5-emitter-controls-output-2026-12-18.txt` | `a9114693cb6b596da3c37370326a34a3663479aee5832099f115010f18bacb09` |
| `arman-v5-launcher-controls-output-2026-12-18.txt` | `740a20d63125df353cc3594a30843a0df3e3127c066dd4d8cf3cc64a789f9f3e` |

The rewritten EA-C21 real green positive passed. The v5 creation-after-spawn, nonexistent-git-path, and wrong-executable-git controls passed as refusal controls.

## Independent live regression reproduction

Probe harness: `arman-emitter-v5-adversarial-probes-2026-12-18.mjs`  
Probe harness sha256 after LF normalization: `fc41e2e23b0c9df7bb32ae7809b320f03ce16235aab0b0b31226aeccc8782d54`  
Live summary: `arman-v5-live-probe-summary-2026-12-18.json`, sha256 `75db49d7a46dbe8be6fff69a312997d9d12000423b64d8c91b15682901de756e`

The probe started a real production-mode Next server with:

- actual server pid: `27560`
- IPv4 listener owner at setup: `27560` on `127.0.0.1:4338`
- observed process creation: `2026-12-18T13:07:04.2285611Z`
- probe-recorded spawn: `2026-12-18T13:07:04.223Z`
- readiness on `http://127.0.0.1:4338/login`: `200`

Results:

| probe | result |
|---|---|
| exact-owner baseline | accepted rc=0, as expected |
| ancestor-pid substitution | refused rc=2 |
| missing git provenance | refused rc=2 |
| nonexistent git path | refused rc=2 |
| wrong executable labeled as git | refused rc=2 |
| probes after spawn | refused rc=2 |
| creation after claimed spawn | refused rc=2 |
| creation before claimed spawn | refused rc=2 |
| host/baseUrl IPv4-vs-IPv6 mismatch | **accepted rc=0 — defect reproduced** |

The opposite-direction creation probe used the pre-existing exact-owner server on port 3110: process pid `20764`, observed creation `2026-12-18T09:33:48.4450679Z`, forged claimed spawn `2026-12-18T09:38:48.445Z` (five minutes later), output absent, rc=2. Probe script `arman-emitter-v5-creation-before-probe-2026-12-18.mjs`, sha256 `f52e43e1f4c399303fcb5ecf9083e43615d462ed348139a71849ff65c2c1f6f0`; result sha256 `7d7203e5df757cc8175a74fe20d1292a3a3edf6d2b9f6a0fd68a7add57ba0047`.

Thus the prior V3/V4 repair classes reproduced as closed in both creation/spawn directions. The FAIL rests on a new live finding below, not on a failure of those repaired closures.

## V5-F1 — ACCIDENT-class, critical: socket ownership and readiness can measure different network identities

### Reproduction construction

The probe additionally started a plain Node responder on IPv6 loopback:

- IPv6 decoy pid: `17156`
- IPv6 listener owner at setup: `17156` on `[::1]:4338`
- `http://[::1]:4338/login` at setup: `200`
- the IPv6 process was not Next, was not the socket-bound server being environmentally attested, and had no relation to the production Next server beyond the port number.

The forged but schema-valid launcher artifact then claimed simultaneously:

```json
"host": "127.0.0.1",
"baseUrl": "http://[::1]:4338",
"pid": 27560
```

All other identity fields were genuine: pid `27560` really was the IPv4 socket owner, the real Next process, with genuine creation time, command line, build id, pin, provenance, probe matrix, freshness, and ordering.

### Observed emitter behavior

Emitter v5 emitted rc=0 with no stderr:

```text
environment attestation emitted: ... readiness 200, negative-probes true, server pid 27560 socket-owner 27560 started 2026-12-18T13:07:04.223Z
```

Artifacts:

| artifact | sha256 |
|---|---|
| emitted green attestation | `c24380a2836fbdebb903f874498b0d32ef592d7b06c9eb3e55ecd8aa146281f3` |
| probe result record | `da0d4fa5f9d4561b816b9c1f35846208f69951dfbbec70858718d6e9cc39e444` |

The emitted artifact states:

- `baseUrl`: `http://[::1]:4338`
- `readinessStatus`: `200`
- `serverIdentityCorroboration.pid`: `27560`
- `serverIdentityCorroboration.socketOwnerPid`: `27560`
- `socketOwnershipBinding`: exact pid equality, no family relaxation
- `fieldProvenance.readinessStatus`: live GET against “the socket-ownership-bound server identity”

Those statements are materially false as a combined claim. Socket ownership was measured on IPv4 `127.0.0.1:4338` and belonged to pid `27560`. Readiness was fetched from IPv6 `[::1]:4338`, whose listener was the independent decoy pid `17156`. The green readiness evidence therefore came from a different network identity and a different process than the process whose spawn environment was attested.

### Root cause in the reviewed bytes

In canonical emitter v5:

- lines 138-142 validate that `srv.host` is loopback and that `srv.baseUrl` is loopback with the same port, but do **not** validate that the baseUrl host is the same loopback identity as `srv.host`;
- line 214 measures socket ownership using `srv.host`;
- line 291 fetches readiness using `srv.baseUrl`;
- line 317 then describes that readiness as measured against the socket-ownership-bound server identity.

The port is bound across the two fields, but the host identity is not. IPv4 loopback, IPv6 loopback, and hostname loopback are not interchangeable evidence identities merely because all are loopback-shaped.

### Classification: ACCIDENT-class

This is squarely ACCIDENT-class under the CTO termination doctrine. The v5 emitter's own adopted threat model says accident-proofing includes prevention of “mixed identity” silently corrupting binding evidence. This defect is not dependent on a malicious measurement layer, forged OS output, altered emitter bytes, or control of PowerShell/git. It is an input-schema/internal-consistency validation omission: two artifact fields that must denote one network identity are allowed to denote different identities.

A benign operator or repair process can produce such a malformed artifact through host/baseUrl editing, copying, or loopback-family confusion. The emitter then converts the malformed input into internally false green-shaped evidence. Because the malformed-input accident case itself produces wrong evidence, no adversarial intent is required for the defect class.

### Materiality

This is not cosmetic. The readiness field is one of the central externally meaningful claims of the emitted attestation. In the reproduction it is evidence about the wrong process. The artifact's environmental claims concern pid `27560`; its readiness claim concerns pid `17156`; the emitted artifact presents them as one identity.

## Repair direction — acceptance criteria, not implementation landing

A minimal repair should make host identity a single canonical binding, not merely a shared port:

1. parse `srv.baseUrl` structurally rather than by regex alone;
2. require exact equality or explicit canonical equivalence between `srv.host` and the URL hostname before any socket measurement;
3. if hostname aliases are ever allowed, the alias resolution policy must be explicit and machine-verified, not implicit;
4. emit a refusal control in which IPv4 socket ownership is genuine but baseUrl uses `[::1]` on the same port;
5. emit the inverse control where applicable (`srv.host` IPv6, baseUrl IPv4), plus hostname/address mismatch controls if `localhost` remains accepted;
6. record the exact measured host identity in `serverIdentityCorroboration` so the artifact does not rely on prose implication.

This is a repair direction only. No repair is landed or certified by this review.

## Termination-doctrine consequence

Under the CTO ruling, emitter v5 was the final planned repair cycle. A v5 review with zero ACCIDENT-class findings would accept the emitter. This review instead reproduces **V5-F1, ACCIDENT-class, critical**. Therefore:

- emitter v5 is **not accepted**;
- the A4 B1 condition remains unmet;
- binding run-2 remains blocked;
- no silent v6 cycle is authorized — any v6 requires explicit CTO re-authorization with a written convergence argument.

## Concurrent release-tester PASS disposition

After these probes were executed and before publication, release-tester commit `0373ae59` published a v5 PASS. That report does not rebut V5-F1 for three mechanical reasons:

1. it explicitly did not independently reproduce a genuine Next-server positive, substituting a controlled listener because `next build` failed on its host;
2. its eight refusal vectors did not include host/baseUrl network-identity mismatch;
3. its OBS-v5-3 calls the `localhost`/`[::1]` paths “dead in practice” because the correct launcher hard-records `127.0.0.1`, but the CTO termination doctrine explicitly requires accident-class malformed-input handling. The emitter accepts a launcher artifact as input and therefore must refuse internally inconsistent network identity rather than rely on every upstream artifact being produced correctly.

The release-tester PASS and this FAIL can both be accurate descriptions of different probe matrices. They are not equivalent verdicts on the defect reproduced here: the host-mismatch vector is absent from the PASS matrix, while the green emission artifact above is direct mechanical evidence that the vector is live on exact v5 bytes.

## Scope and honesty limits

- Windows-only reproduction (`win32/x64`, Node `v24.15.0` in emitted artifacts).
- Posix socket/process inspection paths were not live-tested here.
- The byte-identical harness copies were placed at the required canonical relative depth in the disposable binding clone; no freeze-surface repository file was modified.
- The temporary Next and IPv6 test processes were terminated after probing.
- This review does not certify product behavior, production deployment, build provenance, or operator diligence. It evaluates emitter/launcher evidence machinery only.
- No PASS is claimed beyond the exact executions and outputs recorded above.
