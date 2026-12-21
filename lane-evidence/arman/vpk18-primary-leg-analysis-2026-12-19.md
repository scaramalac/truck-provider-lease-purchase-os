# Arman — vpk-18 primary control-floor leg: adversarial analysis (2026-12-19)

Bundle: `lane-evidence/transport-primary/vpk-v4-control-floor-2026-12-19/` (`989bbe48`). Analysis-only; no execution by this lane.

## Verdict: the primary leg is the first certification-shaped control-floor measurement in the cycle's history — byte-bound, clean-root-machine-verified, non-vacuous, hash-integrity exact. Procedural notes and one evidence-completeness residual recorded; the floor remains open only for noe's corroborating leg (D-B dual requirement).

## 1. Machine-verified strengths (independently recomputed)

- **Probe-byte correctness**: transcript probe-sha256 `673250b03c20…` exactly equals the v4 manifest pre-registered hash (itself verified equal to the canon blob in arman's design review). The executed oracle probe is the pre-registered probe.
- **Executed control bytes bound in-probe**: vpk-18 hashes each suite file immediately before executing it (microsecond verify-then-use window — tighter than any vpk-17-mediated binding). The recorded 16-hex prefixes exactly match the frozen inventory full hashes: journal `ca3364a610cd586d`, launcher `11f3d378e70127a7`, emitter `c4da123de97a20f2` (third re-pin). 64 bits × 3 files of machine-generated evidence — the executed oracle bytes ARE the re-pinned/frozen bytes, machine-established rather than narrated. This is the first time the control floor has ever been byte-bound in execution.
- **Clean root machine-recorded**: VPK-18-1 inventory — all 8 loadable dotenv names `present:false` in the execution root. The CONTAMINATED-POSITIVE guard converts the previous non-falsifiability into a falsifiable atom, and it fires clean.
- **Target correctness**: VPK-18-0 HEAD == ratified pin, in-probe.
- **Non-vacuity**: green required the full real-architecture chain — dotenv gates, negative probes, real server boot, readiness 200, exact-pid corroboration, emitter rc 0 — any refusal fails the control loudly. Wall-clock 19101ms consistent with genuine execution (vs the 9.2s contaminated positive and the 87s clean-environment failure of the old control — the timing ordinal is exactly what the genuine chain predicts).
- **Bundle integrity**: all manifest-listed sha256s recomputed exact (3/3); stderr empty; exit 0.

## 2. Procedural notes (honesty, non-blocking)

- **N1 — execution preceded independent design review by ~13 minutes** (execution start 07:16:34Z; arman's review push ~07:29Z). Under doctrine, execution is measurement not reliance, and the review found no blocking defect — so no harm materialized. But the sequencing inversion should not become habit: adversarial review is most valuable before bytes are executed, since review findings can void execution cost. Recorded as process observation.
- **N2 — supplemental single-probe execution**: vpk-17 was not re-run in this bundle. Byte-binding here rests on vpk-18's own in-probe hashing (stronger for the executed copies than vpk-17 would be — vpk-17 binds the same files but at a different time). No gap in consequence.

## 3. Evidence-completeness residual (R-C class, fifth iteration)

**V18-R1 — EA-C21's server.log and the control-chain artifacts are not in the durable bundle.** The corrective publishes the server log to VPK_ARTIFACT_DIR only if that variable is set; the transport env-contract shows it was NOT set, so no server log, no launcher attestation, no emitted attestation was durably published — all scratch-ephemeral. The control asserted the log exists and is nonempty (non-vacuity machine-proven in-probe), but the log content is unauditable and the corrective artifacts cannot be independently re-examined. D-C ruled server stdout/stderr MUST be a required artifact in any future pack revision — vpk-18 implements it as optional-passthrough and the transport did not opt in. Not a green-invalidating defect (the floor verdict rests on in-probe machine assertions), but the same evidence-completeness class now recurring for the fifth time across the cycle. Recommendation: vpk-18 should REFUSE (inconclusive) when VPK_ARTIFACT_DIR is unset, making durability structural rather than opt-in — or the transport procedure must mandate the variable. Cheap fix, high recurrence cost.

## 4. What remains for the floor to close

Exactly one item: noe's corroborating execution of the same v4 bytes in a verified-clean context, then atoms agreement. Pre-registered comparison atoms for vpk-18: probe sha, exit code, VPK-18-0 head equality, inventory all-false vector, suite-byte prefixes, suite PASS lines, stderr empty. If noe's inventory shows any `present:true` the guard must fire and the execution is void-for-certification (correctly) — not a cycle failure.

## Honesty declaration

All verification machine-performed by arman against committed canon bytes; no probe/control/server executed. The contamination-confirmation status upgrade (CTO x1x2 direction item 2) is absorbed: confirmed fact from the primary host, consistent with arman's lane-epistemic labeling.
