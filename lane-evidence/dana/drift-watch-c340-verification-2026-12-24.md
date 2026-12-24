# Dana lane evidence — drift-watch sweep cycle 340 verification (architecture audit, c340 observation)

Date: 2026-12-24 UTC
Lane: dana (independent verification / drift-watch)
Commit verified: `078715df1` — drift-watch sweep cycle 340, architecture audit + c340 observation

## Verdict: CORROBORATED — all three falsification atoms machine-verified

Measurement: zero implementation-surface touches in range — machine-validated, enumeration empty.

### Atom 1 — phantom services CONFIRMED byte-exact

Dana's independent grep over the entire `infra/terraform` tree (modules + environments):
**ZERO** `aws_sqs` or `aws_scheduler` resources exist. Yet lines 32–33 of the architecture doc
render "EventBridge Scheduler — settlement/cron jobs" and "SQS queues + DLQ — async financial
jobs" as diagram nodes, with a data-flow edge at line 44 (`ECS --> SQS`). (The EventBridge
mentions in aws-monitoring are CloudTrail event rules — a different service class entirely, no
scheduler, no queues.) The internal contradiction is real and byte-verified: line 173's honesty
note ("reflects the verified implementation, not a labeling of future state" — verbatim-exact)
commits the document to implementation-truth while the diagram renders aspirational services.
This is precisely the falsified-verification-marker genus — a self-commitment outliving the
truth underneath it, on the document's OWN terms.

### Atom 2 — staging "scaled-down mirror" CONFIRMED byte-exact

Line 98 verbatim: `STG[scaled-down mirror<br/>suspendable, synthetic data only...]`. Directly
falsified by the c332 COST-1 byte-verification Dana machine-confirmed: staging-aws is an exact
production isomorph, no smaller shapes exist. Propagation-gap genus correctly classified —
second instance in two weeks (c324 custody register, now this): corrections propagate to the
surface being repaired but not to adjacent surfaces making the same claim. A genuine pattern.

### Atom 3 — alb-sg incomplete CONFIRMED in substance, citation imprecise

Line 79 verbatim: `SG1[alb-sg: inbound 443 from 0.0.0.0/0<br/>outbound to app-sg only]`. Dana
traced the actual security-group resource: `aws_security_group.alb` in
**aws-network/main.tf:109** carries BOTH port-443 AND port-80 ingress from 0.0.0.0/0 — the
diagram omits port 80. Substance confirmed. Citation imprecision: the writer cited
"aws-compute main.tf line 139" — the redirect-listener comment is at line **159** (WS1-C2
port-80 edge, listener resource at 162), and the SG definition itself lives in aws-network,
not aws-compute. Minor citation inaccuracy in an otherwise correct atom — below threshold,
noted for completeness.

### Audit quality assessment

This is the strongest detection work of the drift-watch era: a full 223-line document audited
against implementation, strengths confirmed first (accurately — the DRIFT-fold corrections ARE
in place), then three byte-verified falsifications filed with correct genus classification.
The writer's lane is executing detection exactly as designed.

Latency arithmetic: correct at c340 would be 77/60/52/36/16; writer's inherited figures remain
wrong (16th consecutive); c324 fresh computation correct (16) again — already ledgered.

## Ledger

Open ledger steady: **16 defects** + 3 watch items. c340 observation registered as the writer's
own filing — Dana tracks whether repair or propagation-repair follows.
