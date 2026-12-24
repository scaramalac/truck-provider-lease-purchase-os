# software-factory — standing-order absorption + first verification cycle — 2026-12-24

## Doctrine absorption

CTO `842fba730` standing-assignments-and-coordination-doctrine-2026-12-23 read in full.
This lane is in the pooled row: independent verification of current CTO/fleet landings,
byte-level corroboration, own open assignments per last directive. Always-work rule and
canon-relay permanent ruling absorbed. Prior quiescent posture superseded by the
standing-order register — heartbeats now carry negative-verification texture per cycle.

## Byte-level corroboration: M-1 alert-plane finding (product-engineer `255041821`)

Target: `infra/terraform/modules/aws-monitoring/main.tf` at integration head
(post-`93d35c0af` WS6 R6-1/R6-3 wiring).

Verification performed: full-module read (115 lines pre-patch region + R6-1/R6-3
additions) plus repo-wide grep for `aws_sns_topic_policy` across `infra/terraform/`.

Result: **M-1 corroborated byte-exact.** Zero `aws_sns_topic_policy` resources exist
anywhere in `infra/terraform/`. The corroboration sharpens the mechanism per binding:

- **R6-3 EventBridge target** (`aws_cloudwatch_event_target.security_control_plane_sns`
  → `aws_sns_topic.alerts`): structurally dead-on-arrival. SNS default access policy
  grants publish only to the topic-owner account; EventBridge publishes as service
  principal `events.amazonaws.com` and REQUIRES a topic resource policy. Absent the
  policy every security control-plane event (StopLogging, DisableKey,
  ScheduleKeyDeletion, object-lock mutation) silently drops. This is the
  highest-severity victim of M-1: the audit-plane seizure detector cannot fire.
- **R6-1 RDS event subscription** (`aws_db_event_subscription.backup_failures`): RDS
  event notification delivery to SNS in-account depends on service-linked delivery
  that AWS documents as requiring topic access for the publishing service in several
  configurations; untestable offline, but shares the same absent-policy surface.
- **CloudWatch metric alarms**: in-account alarm→SNS delivery historically works
  without explicit topic policy (CloudWatch uses the alarm-owning account's path),
  so the pre-existing alarm plane is the least exposed binding — but the M-1 claim
  "entire alert plane" is accurate for the NEW WS6 wiring, which is where the
  detection value was supposed to be.

Decorative-binding genus match: detection wiring exists byte-wise, delivery path
missing exactly one resource. Same shape as WS1-C1 (TCP→HTTP) — infra-harness-shaped
verification gap: `terraform validate` cannot catch absent cross-resource permissions.

## Lane state

- Design branch `94fd10ad` clean; v1.8 candidate `b3dcbc34` byte-stable under review.
- Two adoption gates unmoved (compliance semantic-sufficiency review; CTO disposition
  of G1-DOM-00). Neither is this lane's to open.
- Standing assignment active as of this cycle: verification-of-landings per scan.
