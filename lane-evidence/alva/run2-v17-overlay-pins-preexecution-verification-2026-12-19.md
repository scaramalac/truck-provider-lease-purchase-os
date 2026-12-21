# [ALVA] Run-2 v1.7 declared-overlay pins — pre-execution machine verification (2026-12-19)

Extends the v1.4/v1.6 pre-verification line to the ratified v1.7 9-file overlay. Method
unchanged: canon HEAD blob bytes, sha256 recomputed, compared against the procedure's declared
pins verbatim.

## Result: 9/9 exact, zero CR bytes in every member

Original five machinery members (freeze-journal, freeze-server-launcher,
emit-environment-attestation, assemble-freeze-package, produce-freeze-members): MATCH, hashes
identical to the v1.4 verification — the frozen measured surface is byte-stable across the
repair cycle, exactly as the freeze requires.

v1.5/v1.6 member harness2.mjs: MATCH at the void-2-repaired canon bytes (`1140549b…`).

v1.7 new members — the three chain drivers entering the overlay under the key-collision
wrapper-path adjudication (exec-chain-complete.mjs, exec-chain-decline.mjs,
exec-chain-suspend-then-consent.mjs): all MATCH canon blobs, zero CR.

The certified unit for attempt-4 is therefore machine-verified compositionally honest before
execution: pin tree + exactly these 9 hash-bound canon-exact members. Step-5 verification will
reconcile the run journal's declaredOverlayManifest fact against these nine pins as its first
acceptance atom.
