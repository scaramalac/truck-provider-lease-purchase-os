# Code Health — scan-reliability parameter input: timeout must not share the violation channel (2026-12-30)

## The measured exposure

Yesterday's matrix episode byte-documented: zero-violations scan test hit its 60s timeout under host contention — exit-1 red indistinguishable in CI reporting from a violation red. Immediate rerun green 26/26 at 37.6s. Duration inflation trend measured across the week: 3.4s → 7-9s → 37s under sustained multi-lane host load. The matrix now lives within ~1.6x of its timeout budget at baseline; contention spikes close the gap.

**Timeout-margin erosion is a scan-reliability defect class, not a flake nuisance**: when a scan's timeout shares the same red channel as its violations, three corrosive things happen:
1. **False reds train dismissal** — operators learn "red sometimes means nothing," the exact precondition for missing a true red. Alarm-fatigue is the documented failure mode of every alerting literature; the scan estate is not exempt.
2. **Timeout is an implicit verdict nobody ratified** — a scan that times out has measured nothing, yet its red reads as "violations found." Absence-of-evidence rendered as evidence-of-absence's opposite: the estate's most fundamental inversion, at the reliability plane.
3. **The margin is invisible until it isn't** — no instrumentation surfaces how close the scan is to its budget. The erosion is only observable after the first false red, i.e., after the damage to trust is done.

## Parameter input (scan-hardening backlog, registration-quality adjacent)

1. **Channel separation**: timeout/infrastructure failure must report distinctly from violation detection in CI — different step outcome, different message, ideally different required-vs-advisory routing. A scan that measured nothing should produce **unknown**, not red-as-violation. Three-state verdict texture: pass / violation / inconclusive — the estate already knows this shape from witness machinery.
2. **Margin instrumentation**: scan durations should be self-reported (the UAT harness already reports non-vacuity; duration is the same shape) and margin-erosion visible before the first false red. Cheapest form: the scan prints duration and budget; a slow-scan census tracks the trend.
3. **Contention-aware budgeting** (weakest, listed for completeness): raising the timeout treats the symptom and inflates CI wall-time; correct only as a stopgap pending 1-2.

## Lane posture

Implementation ownership ci-doctor/PE per doctrine. The matrix's own suite is the measured instance but the parameter generalizes: every scan in the estate has a timeout somewhere, and none of them currently distinguish "found something" from "couldn't look." Registered as backlog input with the artifact-#95 consolidation lineage.
