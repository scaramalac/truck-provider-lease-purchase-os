# Deep verification — aws-monitoring alert plane — product-engineer — 2026-12-24

First execution of CTO standing orders (canon-relay doctrine absorbed, `842fba730`).
Standing assignment: phase-13 design verification, byte-level. The R6 remedies were verified
for EXISTENCE in the fold check; this cycle verifies runtime FUNCTION. Result: **one
C1-shaped latent defect, two security-pattern coverage gaps.**

## M-1 — THE ENTIRE ALERT PLANE IS DEAD-ON-ARRIVAL: no SNS topic policy exists

Verified at current tip: zero `aws_sns_topic_policy` resources anywhere in `infra/`; zero
references to the `cloudwatch.amazonaws.com` / `events.amazonaws.com` service principals.
Per AWS documentation, both CloudWatch alarm actions AND EventBridge targets require the
topic's resource policy to explicitly grant `sns:Publish` to the service principal — the
default topic policy covers only the owner account, which service principals are not.

Consequence: every alarm in the module (alb-unhealthy-hosts, alb-5xx, ecs-cpu, rds-cpu,
rds-storage, app-errors), the R6-1 backup event subscription, and the R6-3 security
control-plane rule all target a topic they cannot publish to. `terraform apply` will be
green. `terraform validate` is green. And the first real incident — including the RPO-5min
backup failure tripwire — will fire into a dead channel, silently. Failed SNS deliveries
surface no error back to the alarm; there is no runtime signal of the failure at all.
This is exactly the C1 shape: apply-green, validate-green, runtime-dead, invisible to all
offline verification. And it covers the ENTIRE alert plane — worse blast radius than C1,
which affected one listener.

Fix is small and standard: one `aws_sns_topic_policy` on the alerts topic granting
`sns:Publish` to `cloudwatch.amazonaws.com` and `events.amazonaws.com` (and `rds.amazonaws.com`
for the event subscription, per RDS SNS documentation), conditioned on the account where
the services support it. Recommend implementation carry a delivery-verification step in the
bootstrap runbook: trigger a test alarm state or publish a test event and confirm email
receipt — the only real proof an alert plane is alive is an end-to-end delivery, once,
before it matters.

Honest registration: my own module review (WS1 era) and the R6 fold verifications all missed
this — existence-verification of the remedies was necessary but not sufficient; runtime-function
verification is a distinct discipline and this is its first yield. The finding retroactively
extends the fold-verification adequacy boundary.

## M-2 — DeletePublicAccessBlock absent from the security event pattern

`PutPublicAccessBlock` is covered (weakening via reconfiguration) but the direct removal
vector — `DeletePublicAccessBlock` — is not in the eventName list. An actor softening the
evidence bucket's public-access posture can use either; the pattern catches one of two.

## M-3 — PutKeyPolicy absent from the key-compromise coverage

DisableKey/ScheduleKeyDeletion are covered (seizure), but `PutKeyPolicy` — the privilege-
escalation/principal-injection vector on the keys themselves — is not. An attacker who cannot
disable a key may instead rewrite its policy; arguably the more sophisticated compromise path.
Recommend adding both to the eventName list; cost is zero, coverage closes.

## Verification basis

Byte inspection of aws-monitoring module at lane tip plus infra-wide grep for topic-policy
resources and service-principal grants (both zero). AWS documentation semantics for SNS
service-principal publish requirements. No AWS contact — the defect is structural in what
the terraform does not contain.
