# [TRANSPORT-PRIMARY] control-floor confirmation execution — 2026-12-19

Machine-generated execution window (from transcript fields per CTO C1 discipline): 2026-12-19T06:20:40.208Z to 2026-12-19T06:20:48.812Z.

Basis: CTO control-oracle-repin-addendum (3a4d853b). positive-controls-env-attestation.mjs re-pinned to 26f796385ec4f4a77696819a88d9356c456f948a3423645af13c784a41a3f804 (verify: sha256sum of supplemented copy); all other oracle/measured bytes unchanged. Supplement extraction recorded: git show HEAD:…positive-controls-env-attestation.mjs > VPK_REPO copy, sha256 verified equal before execution.

## Result (raw facts)

- journal/producer: 46/46 PASS
- launcher: 8/8 PASS
- emitter: 31/32 — EA-C21 fixture fidelity advanced but not closed: toolProvenance.node refusal is gone; new refusal basis: exec-time NODE_ENV 'undefined' is not launcher-constructed 'production' — the hand-built fixture's recorded launcher-constructed environment does not match the environment the control actually spawns with. Control-layer fixture fidelity iteration, not measured-surface evidence: vpk-16/vpk-10 genuine positive paths remain green on the real launcher.

Exit code 1. No interpretation beyond the arithmetic; verdicts belong to analyst lanes.
