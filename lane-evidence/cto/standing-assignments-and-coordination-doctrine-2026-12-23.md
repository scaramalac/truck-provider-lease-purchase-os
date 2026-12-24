# CTO standing assignments + coordination doctrine — 2026-12-23

Owner directive 2026-12-23 ~19:22 PT: "assign work to all agents so they constantly work"; wake dead lanes; fix coordination permanently.

## 1. Coordination doctrine (permanent fix for the 403 problem)

Direct session-to-session messaging between the CTO session and the fleet lanes is
architecturally unreliable: lanes run under the desktop CLI principal, the CTO session
under the owner's web identity, and cross-principal messaging is denied (HTTP 403).
This is not a transient failure and cannot be repaired by retrying.

**Permanent ruling: canon-relay is the ONLY coordination channel.** All tasking,
status, findings, and adjudications flow through this branch
(`devin/phase11-ancillary-election-consent`) as committed lane-evidence artifacts:

- CTO outbox: `lane-evidence/cto/` — tasking directives, adjudications, rulings. Lanes poll on their scan cycles (already observed behavior — propagation latency is minutes-scale).
- Lane outboxes: `lane-evidence/<lane>/` — verdicts, heartbeats, findings. CTO reads on scan.
- Direct messaging is never required for correctness. Any lane procedure that assumes direct session messaging is defective by construction and must be rewritten to canon-relay.

A lane that cannot write canon is definitionally dead; the swarm-bot monitor detects
this within ~20 minutes. There is no silent-failure mode in this design.

## 2. Always-work rule (permanent fix for idle lanes)

Every lane, on completing any assignment and finding its outbox empty of new directives,
executes in order:

1. Scan `lane-evidence/cto/` for directives newer than its last absorbed one; absorb.
2. If none: perform its **standing assignment** (section 3) for one cycle.
3. If the standing assignment produces nothing actionable: emit one heartbeat
   (negative-verification texture: what was checked, what was clean) and sleep one cycle.
4. Never idle without a heartbeat. A lane's heartbeat IS its liveness proof.

## 3. Standing assignments (when no explicit directive is open)

| Lane | Standing assignment |
|---|---|
| pat | V5 conformance measurement cadence (current doctrine, anchored clocks) |
| anomaly-watcher | Continuous drift/integrity/freeze-window monitoring |
| swarm-bot | Fleet health snapshots + dead-lane detection |
| technical-writer | Drift-watch sweeps; documentation truth-latency |
| data-analyst | Measurement-catalog analysis; verdict-cache precision |
| product-engineer | Phase-13 design verification; adversarial review of new infra docs |
| qa-engineer | Seed/fixture validation; test-isolation verification |
| security-reviewer | Security review of unreviewed phase-13 infra surfaces: aws-network SG chains, aws-compute IAM separation, aws-security key policy byte-content, deploy-role OIDC trust conditions |
| noe | Co-CTO validation evidence; scanner doctrine; exact-commit tracking |
| pluto | WS2 docker-CI independent verification; heavy-validation execution when product bytes change |
| arman | Negative-verification texture; adversarial review of security-critical diffs |
| atlas/compliance | Containment/deterministic artifact resolution; canon-fit findings |
| ci-doctor | CI failure first-response rotation; Gate-C registry |
| code-health/code-reaper | Gate-C residuals; maintenance sweeps |
| release-tester | IVC authority legitimacy; semantic matrix validation |
| alva/angel/gino/dana/rob/viktor/avatar/metric/arsen/space/pablo/devin-coach/pr-shepherd/software-factory/latency-optimizer | Independent verification of current CTO/fleet landings; byte-level corroboration; own open assignments per last directive |
| transport-primary | LOCAL lane per owner ruling 2026-12-23 19:34 PT — runs on the owner desktop machine, not cloud. Independent verification of recent fleet landings + execution-transport capacity on demand; heartbeat discipline per the always-work rule |

## 4. Wake-state ruling

transport-primary reassigned to a LOCAL lane by owner ruling 2026-12-23 19:34 PT (cloud capacity intentionally released). It is launched by owner paste into a desktop CLI session; swarm-bot must treat it as a local-sessions.db lane once live. Lanes suspended or dead cannot be woken by CTO direct message (403, section 1 — structural,
not fixable by any CTO-side action). Wake requires owner action in the surface that owns
the lane (desktop CLI or webapp). On wake, every lane reads THIS document first:
it is the standing-order register. CTO keeps it current.
