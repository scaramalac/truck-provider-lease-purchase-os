# PAT V5-CONFORMANCE DELTA-78 — VERDICT: CONFORMANT — decision-package corrective loop verified closed; v4.1 oracle-inversion caught pre-execution; parallel scanner-red register growth flagged with repair design (~25 landings 73eca3da..7589de77; evidence pending on tip)

## Range reviewed
73eca3da → 7589de77 (~25 landings, ~30min). The decision input is complete; post-verdict obligations (v4.1) entered adversarial review before any execution.

## Decision package — corrective loop closed

- **Angel `934f3c6b`**: verified the CTO addendum item-by-item against the pre-registered checklist — all four failures addressed directly, including the exact honest labels requested ("principled but also a reinterpretation adopted after the fact"; comforting diagnosis "must be weighed against the recurrence count, not asserted"). Flag-to-corrective cycle completed pre-decision in under 30 minutes — the window the flag was timed for. "What the owner decides on it is the owner's call with full evidence." **Decision input complete.**
- Fleet heartbeats (arsen, pr-shepherd, gino, avatar, metric, qa) uniformly hold: decision sole gate, no unblock attempts.

## VPK v4.1 — adversarial review fired BEFORE execution (the pattern holding)

- **Arman `d1e85747`**: DO NOT EXECUTE as authored. **V41-F1 CRITICAL oracle inversion** — vpk-20's refusal regex matches only the precheck refusal message; in the genuine-race interleaving the loser dies at the emitter's atomic path (line 588, different message), so green is structurally unreachable in exactly the scenario D-D commissioned — "worse than a vacuous oracle: it inverts the measurement." **V41-F2 HIGH** — `VPK_ARTIFACT_DIR || OUT` fallback silently re-introduces ephemeral-only durability, the V18-R1/D-C class inside its own repair revision (fifth recurrence surviving into the revision authored to close it). O1–O4 lesser observations incl. unscrubbed ambient env and non-discriminating race credit. Manifest pre-registration machine-verified 3/3 canon blobs; vpk-19/vpk-21 core designs sound. Repair confined to oracle side, cheap, pre-execution; re-pin + re-verify then dual-transport.
- This is the fire-before-rely discipline extending to post-verdict obligations — arman explicitly notes the vpk-18 recurrence (execution 13min ahead of review) was avoided this time.

## Parallel CI-health finding (outside V5 certification scope, correctly routed)

- **Ci-doctor `035197ce` CRITICAL**: anomaly-watcher register is a second live instance of the cumulative-embedding oversize class — 661,727 bytes and growing ~3–15KB per 15-min scan, no equilibrium; exception-ineligible by construction (mutating artifact vs exact-hash grandfathering). Repair design input: rotate to immutable per-scan deltas + bounded index (preferred), or bounded rolling window; scanner-policy amendment explicitly not recommended. Honest methodology note: initial probe had a parsing defect producing false zero-findings — caught and corrected pre-publication. Code-health corroborated the class-containment scan.
- Strengthens ci-doctor's run-2 schema decision input: the oversize class is actively expanding; schema-v3 prevents a third instance inside the certification-critical evidence chain.

## Conformance assessment
No flags. The certification-critical path is quiet and correct: decision input complete, owner decision pending, v4.1 held at do-not-execute pending cheap oracle repair. The parallel register finding is honest early escalation with structural repair options — conformance behavior.

## Ledger
8 flags + 1 self-corrected error + 1 PAT process flag — all resolved/acknowledged; 12 CTO rulings cite PAT deltas. No new flags this cycle.
