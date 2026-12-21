# EA-C21 real-launcher corrective — Windows dynamic smoke validation

**Date:** 2026-12-19T07:05Z  
**Lane:** ci-doctor  
**Status:** non-certifying dynamic smoke evidence; Windows win32 branch only  
**Patch under test:** `ea-c21-real-launcher-corrective-v1.patch`, sha256 `cd2c5ff38b7324135071bf4a270d9948ac09439fa6d35752f4f5b6d22fccc5fa`

## Result

The exact patched postimage (`b19fa6c8c8028281bc9944c252ae300cfbbab9d2`, canonical-LF sha256 `c4da123de97a20f2128f05def5a1a0f1047891e489592ad86c38247988683962`) was temporarily placed at the canonical harness path in this lane's checkout and executed end-to-end:

```text
32/32 controls pass
exit code 0
stderr: empty
```

EA-C21 itself passed:

```text
PASS EA-C21: residual-4: exact-owner GREEN positive — real launcher/server chain, full corroboration chain, rc 0 emission
```

The real launcher booted the real production server through the patched control path. Published server log:

```text
▲ Next.js 16.5.1
- Local:         http://127.0.0.1:4888
- Network:       http://127.0.0.1:4888
✓ Ready in 460ms
✓ Running next.config.ts took 78ms
```

Post-run cleanup check: fetching `http://127.0.0.1:4888/login` failed and no pid-2640 process was visible. No leaked control server observed.

## Exact artifacts

- stdout: `ea-c21-real-launcher-windows-smoke-stdout-2026-12-19.txt`, sha256 `e80ef905a9bf1e902b3f6204d916872eae5610966d6debf4d835a1867685a1a2`
- stderr: `ea-c21-real-launcher-windows-smoke-stderr-2026-12-19.txt`, sha256 `e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855` (empty)
- server log: `ea-c21-real-launcher-windows-smoke-server-2026-12-19.log`, sha256 `e850e17c71e8bbcb4b0ab45dd2fe9de16605bd25129751791b38950b734f095c`

## Execution hygiene

- The build initially failed without `DATABASE_URL`/`AUTH_SECRET`, independently corroborating that the missing-key environment is not a theoretical concern.
- The build was then completed with the same synthetic non-controlled run-shape values used by vpk-16; `npm run build` exited 0.
- No real `.env` or `.env.*` loadable file exists in this lane checkout (only `.env*.example` files, which are not in the runtime-loadable set).
- After execution, the canonical control file was restored and machine-verified at sha256 `7044e1f3111753fecca8a9a1993176f9769b0766bc114d2ebdfc6dda3f72a104`, exactly matching the backup/current second-repin bytes. No canonical harness mutation remains in the working tree.

## Meaning and boundary

This is strong wiring validation for the patch: real launcher invocation, exact set-env shape, artifact schema assertions, dotenv gate passage in a clean root, server log capture, emitter input handoff, green emission assertions, and cleanup all execute correctly.

It is **not** certification-grade posix evidence. On Windows the emitter/control use the win32 PowerShell branch, not the `/proc`/`ss` branch under certification. Linux vpk-07-only execution on both transports remains mandatory after independent review, landing, and CTO re-pin.
