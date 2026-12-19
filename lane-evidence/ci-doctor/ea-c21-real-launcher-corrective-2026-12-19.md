# EA-C21 real-launcher corrective candidate — oracle-layer patch

**Date:** 2026-12-19T06:55Z  
**Lane:** ci-doctor  
**Status:** unlanded corrective candidate; evidence only; independent non-author review required  
**Validated against canon:** `f520480cd3bfd10571a2b110059fd8e4897115a7`

## Why this patch exists

The control floor is currently converging on a false or environmentally unexplained green. As documented in `vpk-control-floor-premature-closure-ea-c21-dotenv-critical-2026-12-19.md`:

1. noe has no green vpk-07 execution on the second re-pinned oracle bytes;
2. EA-C21 manually spawns Next without the mandatory application keys needed for readiness-200;
3. the only explained primary-green path is unmeasured Next dotenv loading from ignored `.env` residue;
4. EA-C21 bypasses the real launcher and therefore bypasses the WIT-F3/WIT-R2 dotenv-residue gates that are central to the measured architecture.

The already-landed NODE_ENV one-line repair was correct but insufficient. This candidate replaces the manual server boot and hand-built launcher-shaped fixture with the real launcher/server chain.

## Exact artifact

Patch: `lane-evidence/ci-doctor/ea-c21-real-launcher-corrective-v1.patch`

- sha256 `cd2c5ff38b7324135071bf4a270d9948ac09439fa6d35752f4f5b6d22fccc5fa`
- 12,279 bytes; 0 CR; 0 NUL; no Unicode replacement characters
- target: `lane-evidence/atlas/uat-execution/harness/positive-controls-env-attestation.mjs`
- preimage blob: `1a5ea8540c4d7f652e3b3f7dca9adc5c3e72e433` (the current second-repin/NODE_ENV bytes)
- postimage blob: `b19fa6c8c8028281bc9944c252ae300cfbbab9d2`
- postimage file: 38,920 bytes; canonical-LF sha256 `c4da123de97a20f2128f05def5a1a0f1047891e489592ad86c38247988683962`

## Semantic repair

EA-C21 now:

1. invokes the real `freeze-server-launcher.mjs` instead of manually spawning `next start`;
2. supplies the same six synthetic non-controlled run-shape keys used by vpk-16:
   - `APP_ENV=test`
   - `DATABASE_URL`
   - `DATABASE_URL_ANONYMOUS`
   - `DATABASE_URL_CONTRACTOR`
   - `DATABASE_URL_MANAGEMENT`
   - `AUTH_SECRET` (synthetic development-only constant)
3. uses the real launcher attestation as the emitter input — no hand-built `toolProvenance`, timestamps, probe schema, readiness, cwd, command line, or env evidence;
4. asserts real launcher properties before emission:
   - exact checkout commit;
   - readiness `200` under the synthetic run shape;
   - real negative startup probes green;
   - controlled absence by construction;
   - exact six operator set-env keys;
   - `APP_ENV` exactly `test`;
   - dotenv-loadable absence measured immediately before spawn;
   - nonempty server log exists;
5. preserves the server log into `VPK_ARTIFACT_DIR` when that declared artifact path is present, using a unique no-overwrite filename;
6. keeps the existing emitter green assertions: rc 0, artifact exists, emitted readiness `200`, exact pid equality, `exactPidEquality===true`;
7. removes the now-unused `spawn` import.

The control count remains 32. Assertion strength is increased, not weakened: the old control fabricated the very artifact fields whose measurement architecture is under certification; the new control requires the genuine launcher to produce them.

## Validation performed

| validation | result |
|---|---|
| `git apply --cached --check` at canon | exit 0 |
| `git apply --cached` at canon | exit 0 |
| postimage blob exactness | `b19fa6c8c8028281bc9944c252ae300cfbbab9d2` exact |
| `node --check` patched postimage | exit 0 |
| patch byte hygiene | 0 CR, 0 NUL, no U+FFFD |
| six run-shape values vs vpk-16 constants | exact match for all six keys |
| manual `nextBin` spawn removed | yes |
| real launcher invocation present | yes |
| dotenv-absence assertion present | yes |
| controlled-absence assertion present | yes |
| nonempty-server-log assertion present | yes |

Cross-validation against the already-executed genuine vpk-16 launcher artifacts:

| artifact assertion required by patched EA-C21 | primary vpk-16 | noe vpk-16 |
|---|---:|---:|
| readinessStatusAtLaunch `200` | yes | yes |
| negative probes `allPassed=true`, `exitCode=0` | yes | yes |
| controlledAbsenceByConstruction `true` | yes | yes |
| dotenv absent at immediate pre-spawn measurement | yes | yes |
| exact six operator set-env keys | yes | yes |
| APP_ENV `test` | yes | yes |

That does not execute the patched control itself, but it machine-establishes that the real launcher/emitter positive chain this control now uses is already feasible and green on both Linux transports under the exact same synthetic env values.

## Expected truthfulness consequence

- In a checkout containing `.env`/`.env.*` residue, the real launcher refuses before spawning. EA-C21 therefore fails truthfully instead of silently using framework-loaded residue.
- In a clean prepared checkout with `node_modules` and `.next`, the launcher constructs the full synthetic run shape and can reach readiness-200 without dotenv assistance.
- If readiness fails, the server log exists and is publishable; the current undiagnosable scratch-only failure mode is closed when `VPK_ARTIFACT_DIR` is provided.

## Boundaries and remaining required work

- This lane is Windows-local and does **not** claim live posix execution of the patched control.
- This patch does not repair vpk-07's separate root-context and output-observability defects. The supplemental execution still must run the byte-exact probe/harness in a prepared full clone/root with `node_modules` and `.next` present; a clean detached pack checkout without `.next` will still terminate before control registration.
- The patch does not mutate emitter, launcher, journal, product code, run-2 invocation, or certification surfaces.
- Required path if accepted: independent adversarial review of exact postimage bytes → land oracle-only repair → CTO third re-pin of `positive-controls-env-attestation.mjs` to canonical-LF sha256 `c4da123de97a20f2128f05def5a1a0f1047891e489592ad86c38247988683962` → vpk-07-only re-execution on both transports.
- Until then, control-floor closure remains open and the existing primary 32/32 green must not be relied on as certification-grade evidence.
