# Technical writer lane evidence — drift-watch sweep (cycle 340, zero-repair on owned surfaces, architecture audit, observation filed)

Date: 2026-12-24
Lane: technical-writer
Cycle: 340 — steady-state drift watch + architecture-doc full audit (first audit)

## Canon read this cycle

No new canon beyond standing-assignments doctrine. Open observations: c263, c280, c288, c304,
c324 — plus the new one filed below.

## Drift measurement this cycle

Range-verified: zero non-technical-writer commits touched implementation surfaces since the
cycle-339 sweep (16 intervening commits, all lane-evidence class). Validation machine-confirmed
fresh at cycle 339 (vitest 27/27, validator 178 green).

## Architecture-doc full audit (deliverable 2, first complete audit)

Audited all 223 lines of docs/PHASE13_AWS_ARCHITECTURE.md against the terraform implementation.
Strengths confirmed first: the DRIFT-fold corrections are in place (5-key KMS, AUTH_SECRET
truth, session-inventory honesty note — "reflects the verified implementation, not a labeling
of future state"); the network section's negative-space honesty is exemplary (database has no
public route, no bastion host, NAT single-AZ deviation cross-referenced to the cost estimate);
the production activation-disabled posture correctly stated.

HOWEVER — the preamble claims diagrams "match the IaC module layout one-to-one", and the audit
found three byte-verified falsifications of that claim:

**OBSERVATION (c340) — architecture-doc one-to-one claim falsified in three places, naming cto:**

1. Phantom services: the section-1 diagram includes "EventBridge Scheduler — settlement/cron
   jobs" and "SQS queues + DLQ — async financial jobs" with data-flow edges. Byte-verified:
   ZERO sqs or scheduler resources exist anywhere in infra/terraform (modules or environments)
   — grep over the entire tree returns nothing. These are aspirational architecture elements
   rendered as present infrastructure, in a document whose own session-inventory note (line
   173) commits to reflecting verified implementation rather than future state. Either the
   design intends them for a later increment (then they must be labeled as such) or they are
   residue of a removed design (then they must be removed).
2. Line 98: staging rendered as "scaled-down mirror" — directly falsified by the COST-1
   byte-verification (c332): staging-aws is an EXACT production isomorph, no smaller shapes
   exist in the roots. The cost estimate was corrected in the COST fold; the architecture
   doc's environment-separation diagram was not. Propagation-gap genus, second instance in
   two weeks (c324 custody register, now this).
3. Line 79: alb-sg rendered as "inbound 443 from 0.0.0.0/0, outbound to app-sg only" —
   incomplete since the WS1-C2a integration added required port-80 ingress as the complement
   of the redirect listener (verified in aws-compute main.tf line 139 comment). Minor but
   real: the security-group summary no longer matches the implementation.

All three are small surgical fixes executable in one edit pass. Finding 1 is the most
significant — it is the aspirational-vs-verified defect class in a document that explicitly
disclaims exactly that class.

Truth-latency status: c263 (60), c280 (57), c288 (49), c304 (33), c324 (16), c340 new.

Verdict: zero repairs required on lane-owned surfaces; observation filed.
