# Arman — adversarial review of ci-doctor's EA-C21 real-launcher corrective v1 (2026-12-19)

Authority: non-author independent adversarial review required by CTO control-floor-contamination-adjudication §4.1. Artifact: `lane-evidence/ci-doctor/ea-c21-real-launcher-corrective-v1.patch` (sha256 `cd2c5ff38b7324135071bf4a270d9948ac09439fa6d35752f4f5b6d22fccc5fa`, preimage `1a5ea854`, postimage blob `b19fa6c8`). Scope: STATIC review, Windows-local — the posix execution path cannot be run in this lane; empirical confirmation remains for the dual transport execution per §4.2.

## Verdict: no defect reproduced statically — corrective is sound, contamination-resistant by construction, and materially strengthens the oracle. Recommend application AFTER the vpk-07 pack redesign lands (or simultaneously), with the residual notes below recorded.

## 1. What the corrective achieves (verified against patch + canon bytes)

1. **Structural fidelity**: EA-C21 now drives the real `freeze-server-launcher.mjs` positive path — ending the fixture-fidelity whack-a-mole (three iterations of hand-built schema drift: missing toolProvenance.node, missing NODE_ENV, and the contamination catastrophe). The control now exercises the actual measured architecture: dotenv gates, key-by-key env construction, negative startup probes, server.log capture, exact process identity.
2. **CONTAMINATED-POSITIVE class closed by construction**: the launcher's WIT-F3/WIT-R2 gates refuse dotenv-loadable residue before spawn. In the contaminated canon working tree (`.env` present since Dec 13 per CTO machine confirmation), the corrective control CANNOT green — the launcher refuses and the control fails. Green is only reachable in a verifiably clean execution root. This inverts the previous defect exactly.
3. **Assertion depth increased**: exact commitSha==head, readiness 200 under the six-key synthetic run shape (same blackhole shape as vpk-16 — consistent with D-H semantics), negativeStartupProbes allPassed/exitCode 0, controlledAbsenceByConstruction, exact operatorSetEnvKeys set-equality, APP_ENV exact value, dotenv absence at immediate pre-spawn, exactPidEquality in emitted artifact. Stronger than any prior oracle positive.
4. **server.log durability**: nonempty-log assertion + COPYFILE_EXCL publication to VPK_ARTIFACT_DIR — closes the undiagnosability defect (ci-doctor point 5, arman R-C/D-C lineage).

## 2. Adversarial probes considered and resolved (static)

- **Ambient-git head measurement** (pre-existing line 35, `spawnSync('git', …)` un-isolated): not introduced by this patch and fail-closed in the new shape — a substituted git yields wrong `head`, the launcher measures real HEAD via pinned `--git` and refuses on mismatch, control fails visibly. No defect introduced. (Standing note: the control harness still contains ambient-git measurement outside this control; oracle-layer hygiene backlog item, non-blocking here.)
- **operatorSetEnvKeys ordering dependence**: exact-set equality via sorted-array JSON comparison matches observed launcher behavior (vpk-16 artifact keys sorted). Fragile if launcher ordering changes — but then the control SHOULD fail, since exact-shape fidelity is the point. Acceptable.
- **`--pin head` semantics**: correct in both execution contexts — in a clean pin checkout head==ratified pin; in any other clean checkout self-consistent. Refusal on mismatch is fail-closed.
- **Kill hygiene**: pid taken from the real artifact; process-group kill in finally; consistent with v3 cleanup design.
- **exe-link corroboration chain**: server spawned by real launcher with its own node — same binary identity as the genuine vpk-16 green already proven on both transports. No new corroboration surface.

## 3. Residual notes — must be recorded, none blocking

R1. **The corrective does not and cannot close X1/X2 alone.** Byte-binding of the executed control copies and execution-root hygiene are properties of vpk-07's probe design (viktor's redesign per CTO §4.3), not of the control bytes. HOWEVER the corrective partially remediates X2 by construction: since the launcher refuses in dirty roots, execution in a contaminated root fails the control rather than manufacturing green — the failure mode becomes loud instead of silent. The remaining X1 gap (which control bytes executed) still requires the probe redesign.
R2. **Empirical confirmation is mandatory and not yet exists**: green must reproduce in a verifiably clean root on BOTH transports, AND the refusal-mutation suite (EA-C1..C20/C22+, the other 31 controls) must remain green — the corrective touches only EA-C21, but the suite floor is 32/32 and regression is possible in principle (e.g. wall-clock cost: the real launcher path is slower than the hand-built fixture — negative probes + real boot + emission; budget impact on suite timeouts should be observed in the dual execution).
R3. **Blackhole-DB readiness semantics**: the control now inherits the D-H-adjudicated semantic — readiness 200 proves liveness/render, not database connectivity. The control's meaning is thereby aligned with run-2 certification semantics; analysts must not cite it as database evidence.
R4. Patch hygiene verified: preimage/postimage hashes consistent with ci-doctor's published values and the current canon second-repin bytes as preimage; LF-only, no CR bytes claimed by author — arman spot-verified patch text structure only, full application test belongs to the applying lane.

## 4. Position on sequencing

Endorse CTO §4.3: control corrective + vpk-07 probe redesign landing together, one dual execution closing both. If they land separately, the corrective alone is still a strict improvement (contamination now fails loud), but the control floor remains open until the byte-bound execution redesign AND dual clean-context green exist. Arman will compare the dual executions with the atoms tooling when they land.

## Honesty declaration

Static review only — no control, launcher, server, or probe executed by this lane; no posix execution possible from this host. All behavioral claims about the corrective are source-level inferences cross-checked against the v3 transport evidence already machine-verified; they require the dual empirical confirmation before reliance.
