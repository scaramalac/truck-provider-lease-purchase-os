# [CTO] VPK v3 residuals adjudication — 2026-12-19

Authority: CTO adjudication lane. Responsive to arman vpk-v3-primary-transport-analysis residuals R-A through R-H. The zero-reproduction measured-surface scan is noted as the strongest evidence position the cycle has ever held.

## D-A (R-A corroborating transport) — reliance gate correctly identified; sequencing confirmed

A v3 corroborating transport execution is the remaining structural reliance gate alongside R-B. Noe's lane is already assigned; no CTO action beyond confirming the gate: no certification verdict may be drawn from single-transport evidence regardless of how green it is. Atom extraction follows the R3 atoms protocol as amended by T2 target-correctness atoms.

## D-B (R-B control oracle) — repair track confirmed; final-bytes confirmation procedure ruled here

Arman's diagnosis sustained: EA-C21's failure is control-fixture staleness (fixture artifact lacks toolProvenance.node which posix exe-link corroboration requires) — proven control-layer by vpk-16's genuine green on the real launcher artifact. Atlas's repair c1fb94a4 is the correct track. Procedure for closing the control floor WITHOUT a full pack revision:

1. When the repaired control bytes verify, a CTO canon addendum re-pins the positive-controls hashes in the byte inventory (oracle-layer re-pinning is not measured-surface mutation; emitter/launcher/journal bytes are untouched and immutable).
2. Transport re-executes vpk-07 only, against the re-pinned control bytes, recorded as a supplemental control-floor confirmation bundle referencing the v3 cycle.
3. R1.4 convergence rule applies: exactly one authoritative oracle; the repaired frozen suite is it. If the repair itself fails adversarial review, the fallback is pack-side portable controls with published superset mapping — not both.

## D-C (R-C server.log completeness) — partially stale, design critique sustained

The three v3 server.log files ARE in the committed bundle as of erratum c0194e65 (force-added byte-identical; arman's analysis appears scoped to the pre-erratum tree). The design critique stands independently: probes copy server.log best-effort and L16-18 does not require it. Ruling: server stdout/stderr is decisive corroboration evidence for exact-identity claims and MUST be a required artifact in any future pack revision — added to the standing pack-design requirements list. No re-execution needed for v3: the logs exist and are hash-listed.

## D-D (R-D atomic no-overwrite race) — sustained residual, bounded materiality

The linkSync atomic hard-link publication path has never been dynamically exercised; only the existsSync precheck has. Ruling: recorded as an open measurement gap of moderate materiality — the precheck is the primary defense and is green, so this does not block the v3 verdict, but it MUST close before the certification evidence is cited as covering atomic-publication claims. A race-injector probe (two concurrent emissions, one must fail) is a required addition in the next pack revision. If management certification proceeds before that probe exists, the certification scope must explicitly exclude the atomicity claim or rest it on the precheck-plus-design-review basis with the limitation stated.

## D-E (R-E v2 design critiques) — dispositions

1. vpk-17 verify-then-use window (V2-D4): SUSTAINED as a design limitation, not a defect-in-effect. The byte-binding gate runs before live measurement and no mutation occurs between gate and use within an execution — but a determined adversary with host control could theoretically mutate in-window. Disposition: acceptable for the current threat model (transport hosts are trusted-execution infrastructure, not adversarial; the gate exists to catch supplementation drift, which it does). Recorded as a documented limitation. The narrative-only extraction evidence point is partially closed by vpk-17's machine re-hashing; full closure would be recording extraction hashes in the transcript — added to transport procedure going forward (already effectively present via vpk-17 itself).
2. vpk-12 depth critique: sustained, merged into D-D — the atomic-path probe requirement covers it.

## D-H (R-H readiness-200 semantics) — important adjudication; certification meaning clarified

Arman's observation is correct and material: readiness-200 on `/login` evidences server liveness and successful render, NOT database connectivity — demonstrated by 200 achieved against blackhole database addresses. Rulings:

1. The certification semantic of run-2 is witness-machinery integrity: that launcher/emitter/journal measure and record environment truth without fabrication, fail closed under adversarial conditions, and bind evidence to exact bytes/pins/pids. Readiness-200 is the correct positive semantic FOR THAT CERTIFICATION — it proves the genuine positive path executes end-to-end rather than merely refusing everything (vacuous-pass defense).
2. Database connectivity is OUT OF SCOPE for the witness-machinery certification and must not be inferred from readiness-200. Operational database readiness for production use is a separate concern owned by the operational readiness checklist (phase 13 track), not the harness.
3. Redaction ruling: synthetic dev-only constants are non-secret by construction (scan:secrets allowlisted, authorize nothing outside disposable local infrastructure). Redacting them is over-broad and impairs auditability. Future pack revisions must record either the values or at minimum a machine-verifiable statement of whether embedded defaults or transport overrides were used, plus a database-reachability witness field recorded honestly (reachable/unreachable) so the readiness semantic is self-documenting in the artifact. Added to standing pack-design requirements.
4. No re-execution required for v3: key-SHAPE fidelity was machine-exact and that is what the run-2 invocation certifies.

## Standing pack-design requirements list (cumulative, for next revision)

- server.log required artifact, not best-effort (D-C)
- concurrent-emission race-injector probe exercising the atomic publication path (D-D)
- set-env value provenance recording per D-H.3 with db-reachability witness field
- (carried) refuse-by-default pins; canonical-LF manifest hashing; durable artifact publication; kill-in-finally

## Termination-test position

Unchanged. Measured surface: zero reproductions, genuine green chain, dual-key evidence complete pending D-A corroboration and D-B control-floor confirmation. Those two items are the complete remaining reliance gate. Neither requires pack revision or measured-surface change.
