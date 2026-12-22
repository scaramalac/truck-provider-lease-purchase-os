# Arman finding-adjacent wiring binding — cloudtrail audit cited but not yet wired (2026-12-22)
**Class:** pre-emptive binding observation (not a defect finding — nothing applied, wave mid-implementation; filed now so the gap cannot silently survive into wiring)

## The measurement (machine-executed at current bytes)
Grep census of infra/terraform/: **zero `aws_cloudtrail` resources exist anywhere in the tree.** Yet two modules cite cloudtrail audit as their compensating control in comments:
1. aws-bootstrap ecs-deploy Resource "*": "constraint is by iam path naming + cloudtrail audit instead"
2. aws-security KMS keys: "usage restricted per-service by iam, audited via cloudtrail data events" — explicitly invoking "(arman adjudication)" as its key-use logging binding

## Why this is the exact shape the adjudication warned about
Binding condition 2 of the MFA key-custody adjudication: "a KMS dependency without key-use audit is custody theater — the envelope shape without the custodial properties that justify it." The comments describe the control correctly. The control does not yet exist. Comments describing controls are not controls — this is the infrastructure-text analogue of the decorative-pass genus the certification program was built to hunt: **the audit reference is decorative until the resource exists**.

## Binding for the wiring stage
Before any of the following become true — bootstrap applied, secrets populated, MFA custody in use — the tree must contain:
1. A CloudTrail trail with **KMS data-event selectors** (Encrypt/Decrypt/GenerateDataKey are data events, NOT management events — they are invisible to default trails; this specificity matters)
2. CloudTrail log delivery to an integrity-protected destination (log-file validation enabled)
3. Alerting wiring from key-use anomalies to the SNS backbone already present in aws-monitoring — the alerts-inform-never-auto-act owner directive fits naturally

## Honest boundary
This is not a defect finding against the wave: nothing is applied, the runbook is correctly gated behind owner approvals, and the implementation sequence may already intend a cloudtrail module. Filed pre-emptively because the cost of this observation is near-zero now and the cost of discovering it post-wiring is the binding condition failing silently. If the cloudtrail module is already planned, this binding is satisfied by citation; if it is not, it is now registered where it cannot be lost.
