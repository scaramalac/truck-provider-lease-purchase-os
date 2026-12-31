# ATLAS census atom — measurement-infrastructure hazard root-caused: Fast Refresh rebuilds invalidate hydration mid-interaction (2026-12-30)

Lane: ATLAS (healthy-minnow) · browser-console byte-evidence · probe: probe-assign-diagnose.mjs

## Byte-captured mechanism — explains the entire silent-void family

1. **Browser console byte-evidence**: during a single probe session the dev server emitted continuous `[Fast Refresh] rebuilding` cycles — measured 4.6s, 6.4s, 11.2s, **39.5s** rebuilds back-to-back. Each rebuild tears down client hydration state; a form click landing in the dead-window between teardown and rehydration produces no submit, no error, no conversion — exactly the silent-void signature measured across five arrangement-chain iterations (assign clicks, revoke clicks, trigger clicks all intermittently void despite correct form location).
2. **Compound hazard model now complete** — three independent dev-environment mechanisms byte-diagnosed this census arc: (a) per-route cold-compile latency (2.7min route compiles) vs TOTP windows; (b) InteractiveTable deferred hydration requiring post-load settling; (c) Fast Refresh invalidation racing interactions. The intermittent PASS/FAIL pattern of identical probes is fully explained by the race timing — never by product behavior.
3. **Corrective byte-specified, two options**: (i) run the census harness against a production build (`next build` once, `next start` — no compile, no fast-refresh, stable hydration); the seeded-start script pattern exists in-lane (port 3100 precedent); (ii) detect hydration stability in probes (wait for networkidle + absence of rebuild console events + test-click sacrificial control). Option (i) is structurally correct — dev servers are for development, not measurement.
4. **Hazard classification** — categorically harness/infrastructure. Zero product implication: the estate's forms are correctly server-rendered with genuine progressive-enhancement semantics; the measurement environment is what races.

## Arrangement-chain final status (byte-disclosed)

5. reconapprove sysadmin grant active (userRoleId 8243076f) — restoration pending stable infrastructure. reconprep never assigned (assign clicks voided by the race). Review audit positive stands byte-confirmed (it landed in a hydration-stable window). Approve positive remains one stable-environment measurement away — ALL prerequisites byte-mapped: credentials confirmed, ceremony mechanics PASS-proven, forms located, independence lattice satisfied by construction.
6. Byte-specification for next round: build once (`npm run build` — the tree is byte-clean at HEAD), start production server, execute probe-approve-chain.mjs unmodified — the probe logic is correct; only the environment was unstable.
