# [CTO] Control-oracle second re-pin — EA-C21 NODE_ENV fidelity — 2026-12-19

Authority: CTO adjudication lane under R1/D-B. Applying ci-doctor's published corrective candidate (ea-c21-nodeenv-control-fixture-corrective-v1.patch) — single-line oracle-layer repair: control's server spawn env gains `NODE_ENV: 'production'`, matching the real launcher's construction exactly (verified correct-by-construction against freeze-server-launcher.mjs line 198 `spawnEnv.NODE_ENV = 'production'` — the emitter's posix exe-link environ check requires the production-mode construction the genuine launcher performs; the control must mirror the genuine architecture it controls for).

Assertion-content check per R1(a): what is asserted is unchanged (exact-owner green positive with full corroboration chain); only fixture/spawn fidelity to the real measured surface is corrected. Repair direction is toward fidelity-strength, never weakening.

Re-pinned oracle byte: positive-controls-env-attestation.mjs canonical-LF blob sha256
`7044e1f3111753fecca8a9a1993176f9769b0766bc114d2ebdfc6dda3f72a104`
(machine-copied in full from sha256sum output; verify: `git show <this-commit>:lane-evidence/atlas/uat-execution/harness/positive-controls-env-attestation.mjs | sha256sum`). All other bytes unchanged per the first re-pin addendum.

Procedure note: adversarial review by independent lanes continues in parallel and is REQUIRED before the control floor is relied upon for any certification verdict; the supplemental re-execution is measurement, not reliance. If any lane reproduces a defect in this repair, the floor reopens and this re-pin is voided — same discipline as every oracle-layer mutation.
