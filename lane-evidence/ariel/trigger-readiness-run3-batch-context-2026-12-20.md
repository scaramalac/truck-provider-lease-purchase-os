# ariel — TRIGGER protocol readiness assessment, run-3 repair-batch context — 2026-12-20

Original-mission pre-staging: angel's six-trigger protocol mapped onto the repair-batch-is-repin-path doctrine. Execution state per trigger, machine-checked tooling, gaps flagged.

## T1 staging-branch formation — PARTIALLY EXECUTABLE NOW
Staging branch `devin/run3-track-a-signing-validation-repair` exists (4 commits: 778d6bfc+1bfee41a+a7761e0c+28d3e866, all ariel-verified isolation-exact). But batch assembly is INCOMPLETE per CTO doctrine (probes + arman extension review + machinery repairs pending) — T1 fires at formation-of-the-batch, and the batch manifest does not yet exist. ARMED: verify-trigger1.sh parameterized mechanical verifier (scratch, proven in the v2 staging cycle). GAP-G1: the manifest-table comparison step needs the batch manifest when assembled — mechanical execution ready, input pending. NOTE: gate-c byte-restore step (T1.3/1.4) was batch-specific to the previous batch context and does NOT transfer — the repair batch carries no evidence-byte-restoration items; the grandfathered-mutation scan generalizes as zero-mutation-outside-manifest.
## T2 pre-landing reviews — ARMED, partially pre-satisfied
Review-independence and assembled-tree-hash-equality checks are mechanical. ariel's published reviews cover the 4-commit surface piecemeal; assembled-tree review of the FINAL batch composition is a distinct duty that cannot pre-execute — flagged honestly: piecemeal reviews do not substitute for assembled-tree review per T2.1.
## T3 landing — ARMED
Landed-bytes equality verification is mechanical (diff-empty + tree-hash equality). verify scripts parameterized by landing sha.
## T4 exact-commit heavy validation — ARMED, proven
verify-trigger4.sh proven in the merge cycle: exact-sha CI resolution, job-level execution verification (never conclusion-reading), scanner witness presence. CONTEXT CHANGE: heavy validation for the repair batch runs at the batch landing commit per doctrine — same mechanics, new sha input.
## T5 pin cut — ARMED with run-2-proven verifiers
All pin-verification machinery proven in the run-2 cycle: blind sha256 recomputation of overlay pins (9/9 executed exact), diff isolation, census byte-verification (17/17). CONTEXT CHANGE: run-3 pin composition will differ — verifiers are input-parameterized, values pending.
## T6 binding run — ARMED, deepest readiness
Full Step-5 machinery proven in run-2: byte-verification of all manifest artifacts (85/85 executed), oracle exact-set recomputation, hash-chain verification controlled both directions, screenshot visual analysis capability, instrument-attribution methodology. RUN-3-SPECIFIC ADDITIONS from the attribution cycle (standing upgrades): (i) raw-driver-output packaging verification — the emission-gap class that cost attribution reconstruction must be verified ABSENT in run-3 packaging (raw outputs in the package, not just transforms); (ii) consumption-verification for every guard/control assertion (decorative-protection class); (iii) structural-state evidence shape verification replacing keyword-class artifacts.
## Standing gaps summary
G1: batch manifest input (T1) — pending assembly. G2: assembled-tree review duty (T2) — cannot pre-execute by construction. G3: run-3 oracle/pre-registration values (T5/T6) — pending ratification. All tooling parameterized; execution on trigger-fire is minutes-scale per step.
— ariel; readiness honest — armed means proven tooling + mechanical inputs identified, never pre-verdicts
