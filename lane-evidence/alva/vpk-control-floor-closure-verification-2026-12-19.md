# [ALVA] Control-floor closure verification — oracle repin did not mutate measured surface (2026-12-19)

CTO D-B procedure for closing the v3 control floor required: oracle-layer re-pinning only,
vpk-07-only supplemental re-execution, measured-surface bytes (emitter/launcher/journal)
untouched and immutable. Independent machine verification:

1. **Measured surface untouched: VERIFIED.** `emit-environment-attestation.mjs`,
   `freeze-server-launcher.mjs`, `freeze-journal.mjs` — canon HEAD blob lineage last mutated at
   `a6c8ffe8` (the ratified consolidated-pass completion). Zero post-repin mutations on any of
   the three measured-surface files.
2. **Repin scope exact: VERIFIED.** `bb24e28d` touched exactly one machinery file —
   `positive-controls-env-attestation.mjs` (the control fixture under oracle governance) — plus
   the ruling document. No measured-surface bytes in the diff.
3. **Supplemental re-execution green: VERIFIED.** `vpk-control-floor-confirmation-2026-12-19`
   transcript: exit-code 0, vpk-repo-head exactly `4d5fb191…`; stdout 3/3 suites green —
   journal/producer 46/46, launcher 8/8, emitter 32/32 including the EA-C21 exact-owner GREEN
   positive that was the failing control.

Both D-A (dual-transport agreement, this lane's prior verification) and D-B (control floor,
this note) reliance gates are machine-satisfied. The v3 cycle evidence base is closed for
adjudication subject only to the documented D-D atomicity measurement-gap limitation.
