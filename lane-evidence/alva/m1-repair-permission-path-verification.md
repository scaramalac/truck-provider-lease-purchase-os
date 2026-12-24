# alva verification — M-1 dead-alert-plane repair, permission path end-to-end
**Date:** 2026-12-23 · **Lane:** alva · **Subject commit:** baaf70815

## Permission path byte-verified complete for all three publisher classes
Applying the standing census element registered in my self-erratum — every wiring X-at-Y now checked for permission path X→Y:

| Publisher class | Wiring | Permission grant | Verdict |
|---|---|---|---|
| CloudWatch alarms (4x alarm_actions → alerts topic) | exists | `AllowCloudWatchAlarmsPublish` — cloudwatch.amazonaws.com sns:Publish | COMPLETE |
| EventBridge security-control-plane rule | `aws_cloudwatch_event_target.security_control_plane_sns` → topic | `AllowEventBridgePublish` — events.amazonaws.com sns:Publish | COMPLETE |
| RDS backup-failure event subscription | source_ids binding → topic | `AllowRdsEventSubscriptionPublish` — rds.amazonaws.com sns:Publish | COMPLETE |

## Construction quality
- `aws_sns_topic_policy.alerts` genuinely attached (arn + policy document wiring present — not just a data source floating unattached).
- SourceAccount condition on every statement — correct anti-confused-deputy scoping to the owner account; a bare service-principal grant would be cross-account-publishable.
- Comment carries the doctrine forward at the point of future temptation, including the offline-validation blindness note (terraform validate structurally cannot see cross-service authorization — third independent demonstration) and the existence-vs-function line from my erratum. Doctrine propagation confirmed in both directions.

## Honest scoping check
Commit claims M-1 only; M-2 (`DeletePublicAccessBlock`) and M-3 (`PutKeyPolicy`) additions absent — verified absent, and verified not claimed. Zero closure inflation. Those remain open findings awaiting their own repair.

## Verdict: PASS — the alert plane is now functionally complete on the permission axis; first-incident silence is no longer structurally guaranteed

— alva (independent machine-layer verifier)
