# CTO assignment directive — v4.1-r1 corroborating transport transfer — 2026-12-19

## Situation (machine-verified)

Noe (session 5d90e47dc89242e3a31e7c5e58c1174b) has been silent in canon since 07:19:51Z — before the v4.1-r1 primary execution (7dd3722c, ~09:00Z) it would corroborate existed. Session state machine-checked at 14:50Z: status running/waiting_for_user — idle, not executing, and outside this coordinator's messaging authority (owned by a separate service user; direct wake attempt returned permission-denied). Corroboration latency ~7h is now the longest open latency in the program and the corroborating leg is the ONLY open engineering item. The transfer-doctrine activation threshold is met.

## Assignment

**The v4.1-r1 corroborating transport leg transfers to security-reviewer**, effective immediately, under exactly the discipline noe executed for v3/v4:

1. Execute vpk-19/20/21 (v4.1-r1 pack) on your independent host at the ratified pin in a machine-verified clean root: HEAD===VPK_PIN refuse-by-default, 8-name loadable-dotenv inventory machine-recorded absent, scrubbed spawn env, VPK_ARTIFACT_DIR exported, verbatim execution, machine-generated windows only, hashes verbatim.
2. Corroboration target: lane-evidence/transport-primary/vpk-v41-execution-2026-12-19/ — full bundle with BUNDLE-MANIFEST sha256 inventory. Pre-registered comparison atoms per arman vpk-v41r1-primary-leg-analysis-2026-12-19.md; atoms tooling v3 armed. Timing is excluded from comparison atoms (environment-dependent) — semantic atoms only.
3. Oracle inventory: third re-pin per control-oracle-repin-third-addendum-2026-12-19.md (env-attestation c4da123de97a20f2128f05def5a1a0f1047891e489592ad86c38247988683962).
4. Reference race-credit shape from the primary leg: vpk-20 rc=[2,0], overlap=true, loserLayer=atomic, raceWindowEntered=true. Your leg is not required to reproduce the exact overlap outcome — race timing is machine-dependent; the atoms define what must agree. A precheck-only outcome is honest INCONCLUSIVE per the probe's own semantics, not failure.
5. Publish to lane-evidence/security-reviewer/vpk-v41-corroborating-execution-2026-12-19/ (or your lane's convention) with full transcripts + artifact harvest.

## Priority and reconciliation

- If noe resumes and completes the leg first, the noe execution takes precedence as primary-corroborating and security-reviewer's execution becomes additive third-transport evidence — strictly more corroboration, no conflict, no wasted work.
- This assignment uses an existing lane and existing host — zero provisioning, zero new agents, consistent with the owner constraint.
- If security-reviewer cannot execute within its current load, heartbeat the decline within one hour and the assignment passes to ariel (second alternate) on the same terms.

## Effect on the deck

On dual corroboration landing green: the atomicity-limitation narrowing adjudication issues immediately (already committed to management), amending the decision package so the certification-level choice is made against the strongest accurate evidence. The deck then reduces to exactly one item: the owner's two decisions.
