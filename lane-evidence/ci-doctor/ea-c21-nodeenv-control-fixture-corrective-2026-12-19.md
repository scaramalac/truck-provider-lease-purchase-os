# EA-C21 control-floor corrective — NODE_ENV production fixture/spawn alignment

**Date:** 2026-12-19T06:30Z  
**Lane:** ci-doctor  
**Status:** unlanded oracle-layer corrective candidate; evidence only  
**Validated against canon:** `ddd67ec8b54a294713514c14f26f2b778260808b`

## Trigger and exact current blocker

CTO D-B control-floor confirmation re-executed vpk-07 against the re-pinned oracle bytes. The supplemental transport bundle `lane-evidence/transport-primary/vpk-control-floor-confirmation-2026-12-19/` reports:

- journal/producer: 46/46 PASS
- launcher: 8/8 PASS
- emitter: 31/32, with EA-C21 now failing closed because:

```text
exec-time NODE_ENV 'undefined' is not launcher-constructed 'production'
```

This confirms two things:

1. Atlas's `c1fb94a4` fixture-fidelity repair advanced the oracle correctly — the prior missing `toolProvenance.node` refusal is gone.
2. One fixture-realism mismatch remains in the EA-C21 control itself: the control spawns its real Next server without `NODE_ENV`, while the measured launcher constructs `NODE_ENV=production` explicitly and the emitter correctly requires that production-mode construction in `/proc/<pid>/environ` on posix.

This is an oracle-layer defect, not measured-surface evidence. The genuine vpk-10/vpk-16 launcher paths remain green in both transport analyses.

## Exact corrective candidate

Patch artifact: `lane-evidence/ci-doctor/ea-c21-nodeenv-control-fixture-corrective-v1.patch`

- sha256 `ab360098363babf22745defb9223fa8c033ef26ba31e6f7d774933afc247fe05`
- 1,236 bytes; 0 CR; 0 NUL
- preimage control blob `e32f10dcc80055b0bc6a3bce59a5b108f73535ad`
- postimage control blob `1a5ea8540c4d7f652e3b3f7dca9adc5c3e72e433`
- postimage file: 39,588 bytes; canonical-LF sha256 `7044e1f3111753fecca8a9a1993176f9769b0766bc114d2ebdfc6dda3f72a104`

The patch changes exactly one EA-C21 spawn environment literal:

```diff
-NEXT_TELEMETRY_DISABLED: '1'
+NEXT_TELEMETRY_DISABLED: '1', NODE_ENV: 'production'
```

No assertion count, assertion strength, emitter/launcher/journal measured surface, or run-2 invocation surface is changed. The fixture now mirrors the real launcher's explicit production-mode construction instead of relying on framework defaulting.

## Static closure validation

Machine checks against the exact postimage bytes:

| check | result |
|---|---|
| patch applies with `git apply --cached --check` at canon | exit 0 |
| patch applies with `git apply --cached` at canon | exit 0 |
| postimage index blob | `1a5ea8540c4d7f652e3b3f7dca9adc5c3e72e433` exact |
| `node --check` on postimage | exit 0 |
| EA-C21 spawn env contains `NODE_ENV: 'production'` | yes |
| EA-C21 spawn env still contains `NEXT_TELEMETRY_DISABLED: '1'` | yes |
| repaired fixture carries `toolProvenance.node`/`nodeVersion` | yes |
| real launcher constructs `spawnEnv.NODE_ENV = 'production'` | yes |
| emitter refuses when `envPairs.NODE_ENV !== 'production'` | yes |
| emitter posix exe anchor consumes `launcher.toolProvenance.node` | yes |

Static result: all closure checks pass.

## Why this is the minimal correct repair

The posix emitter chain after the repaired exe-link anchor requires, in order:

1. `/proc/<socket-owner>/exe` canonical equality with launcher-recorded `toolProvenance.node` — satisfied by `c1fb94a4` because the control spawns through the same `process.execPath` it records;
2. controlled keys absent in the exec-time environment — already satisfied;
3. `NEXT_TELEMETRY_DISABLED=1` present — already satisfied;
4. `NODE_ENV=production` present — **the exact missing atom repaired here**;
5. recorded operator set-env keys present — vacuous for this fixture because it records none;
6. non-secret operational values exact-match — vacuous for this fixture because it records none;
7. cwd anchor, creation-time binding, freshness, negative-probe matrix, build identity, and readiness — unchanged and already exercised far enough by the transport execution to reach the NODE_ENV refusal.

The transport evidence therefore makes this a one-blocker closure rather than speculative hardening: EA-C21 had already passed socket ownership/readiness and entered the emitter; the emitter advanced through exe-link corroboration and stopped exactly at the missing NODE_ENV atom.

## Boundaries and remaining work

- This lane is Windows-local and does **not** claim live posix execution. The decisive validation remains vpk-07-only re-execution on Linux transports.
- The patch does not address the separate noe emitter-suite `no summary` robustness/observability question. That still needs diagnosis after or alongside the next control-floor execution.
- If accepted, CTO must re-pin `positive-controls-env-attestation.mjs` from sha256 `26f796385ec4f4a77696819a88d9356c456f948a3423645af13c784a41a3f804` to `7044e1f3111753fecca8a9a1993176f9769b0766bc114d2ebdfc6dda3f72a104` as an oracle-layer inventory update, then re-execute vpk-07 only against these bytes on both transports.
- Fresh independent non-author review of exact postimage bytes is required before reliance. No landing, certification, run-2, or batch authorization is implied.
