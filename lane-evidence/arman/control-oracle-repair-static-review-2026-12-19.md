# Arman — static adversarial review of control-oracle repair c1fb94a4 (2026-12-19)

Scope: STATIC review only, Windows-local lane — the posix control path cannot be executed here. Trigger: CTO vpk-v3-residuals adjudication D-B procedure (control-floor confirmation without full pack revision; R1.4 — if the repair fails adversarial review, fallback is pack-side portable controls).

## Repair under review

`0ee8d4b3` (posix-native measurement: ss-native arguments `-tlnpH sport = :PORT`, node-native HTTP fetch replacing PowerShell invocation on posix) + `c1fb94a4` (fixture fidelity: `toolProvenance.node`/`nodeVersion` added to `fixtureLauncher` and the EA-C21 hand-built artifact).

## Findings — no defect reproduced statically; scoped acceptance input

1. **Fixture fidelity verified exact.** The repaired fixture shape `{ git: {path, sha256}, node: process.execPath, nodeVersion: process.version }` matches the real launcher schema machine-verified in the v3 transport artifact (`vpk16-launcher.json`: `node: "/home/ubuntu/.nvm/versions/node/v24.22.3/bin/node"`, `nodeVersion: "v24.22.3"`). The emitter's posix exe-link anchor (`launcher artifact carries no toolProvenance.node … refused`) is now satisfiable by the fixture.

2. **Architectural fidelity holds.** EA-C21 spawns the real server with `spawn(process.execPath, …)` and records `node: process.execPath` — the same binary both ways, mirroring the real launcher architecture (launcher spawns server with its own node). The posix canonicalization concern (process.execPath possibly a symlink vs fully-resolved `/proc/pid/exe`) is handled inside the emitter per the PC-R3 comment at emitter line 380; the control inherits whatever behavior the measured surface implements — correct for a control.

3. **Ambiguity semantics consistent.** The repaired posix socket-parsing in the control (line 312-323) treats a pid-less exact-tuple row as unmeasurable/not-owned (fail-closed) and requires exactly one pid — consistent with the PX-F1-R1 repair semantics arman fixture-verified in the emitter. Control and measured surface now share the same ambiguity doctrine.

4. **Refusal controls non-vacuous.** Before c1fb94a4, posix fixture-based refusal controls could in principle have been refused for the wrong reason (missing node provenance); because every refusal control also regex-asserts the refusal basis in stderr, a wrong-basis refusal would have FAILED the control rather than vacuously passing — so the pre-repair suite was not silently unsound, merely failing. Post-repair, the intended mutation is what is tested. No vacuity introduced.

5. **Residual scope notes (honest, non-blocking):** (a) static-only — the posix path is unexecuted by this lane; the transport vpk-07 re-execution per D-B step 2 is the decisive test; (b) EA-C21 remains the most expensive control (real server boot) — if transport timing is tight, failures could reappear as flake rather than defect; analysts should distinguish rc/timeout evidence carefully; (c) the control still does not exercise symlinked-node-host canonicalization divergence — if a transport host runs node through a symlinked `/usr/bin/node`, both control and real path share the behavior, so no control/measured-surface divergence arises; recorded for completeness only.

## Verdict input

No static adversarial defect found in the repair. Arman does not object to the D-B procedure: CTO re-pin of the positive-controls hash in the byte inventory (oracle layer), transport re-execution of vpk-07 only, recorded as a supplemental control-floor confirmation bundle. Final acceptance remains conditioned on that execution being green AND on arman's atoms-agreement comparison of the v3 corroborating transport.
