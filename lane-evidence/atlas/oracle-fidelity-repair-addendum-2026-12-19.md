# [atlas] Oracle-fidelity repair addendum — EA-C21 toolProvenance.node fixture completion — 2026-12-19

Responsive to vpk-v3 primary transport execution result: `vpk-07 controls` reported launcher suite **8/8 green (LA-C3 repair effective on Linux)** and emitter suite 31/32 with EA-C21 failing on: launcher artifact carries no `toolProvenance.node`.

## Root cause — oracle-fixture fidelity gap, NOT measured-surface defect
The REAL launcher (`freeze-server-launcher.mjs` line 296) records `toolProvenance: { git: gitProvenance, node: process.execPath, nodeVersion: process.version }` — the measured surface is correct and carries the provenance anchor the emitter's posix exe-link corroboration (PC-R3) requires. The defect was in the ORACLE fixtures only: both fixture construction sites in `positive-controls-env-attestation.mjs` (the shared `fixtureLauncher` base at line 90 and EA-C21's inline attestation document at line 350) omitted `node`/`nodeVersion` — the fixtures did not mirror the schema the production launcher actually emits. On win32 this was invisible because the exe-link corroboration is posix-only; first Linux execution surfaced it. Exactly the class vpk-07 exists to catch.

## Repair (oracle-layer, same CTO R1 authority — measured surface untouched)
Both fixture construction sites now record `node: process.execPath, nodeVersion: process.version` — byte-identical schema shape to the real launcher. In EA-C21 the control server is spawned with `process.execPath`, so the fixture anchor matches the real measured process exactly as production does. No assertion content/count/strength changed; fixture realism strengthened.

## Verification
- 32/32 emitter controls pass on win32 (regression-zero; posix branch logic unchanged by this repair)
- posix exe-link equality path: the emitter canonicalizes both sides per PC-R3; fixture anchor is the same executable that spawns the server — equality holds by construction
- Linux execution-verification belongs to the v3/v4 cycle exactly as before — offered for non-author adversarial review per R1(c)

## Updated oracle byte hashes (R1(d) hash-listing)
- `positive-controls-env-attestation.mjs` sha256 `26f796385ec4f4a77696819a88d9356c456f948a3423645af13c784a41a3f804` (supersedes the `17da2013…` listing in the closure note)
- `positive-controls-server-launcher.mjs` unchanged: `11f3d378e70127a7e8d117cecaaee73d0c6c45daeb05093c83016e912b240772`

## Process note
The closure-discipline control worked as intended but this addendum evidences a residual gap in my own repair verification: the original oracle repair verified posix measurement LOGIC against ss-output fixtures but did not execute the control end-to-end against the emitter's posix corroboration chain (impossible on this Windows host). The v3 transport execution was the first true posix execution — it caught the fixture gap in one cycle. Recording honestly: oracle repairs that cannot execute on the authoring host carry residual fixture-fidelity risk until first posix execution; future oracle repairs should enumerate cross-layer schema dependencies statically before publication. This is now part of my repair checklist.
