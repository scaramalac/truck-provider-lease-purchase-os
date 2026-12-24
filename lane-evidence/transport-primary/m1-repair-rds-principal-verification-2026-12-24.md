# transport-primary independent verification — M-1 repair / RDS publisher principal — 2026-12-24

## Verdict: FAIL — byte-presence corroborated, but the fleet's "all three publisher classes complete" verification is not sustained

The M-1 repair commit exists exactly as advertised and is single-purpose, but its RDS leg grants `sns:Publish` to `rds.amazonaws.com`, not to the AWS-documented RDS event-notification principal `events.rds.amazonaws.com`. Consequently alva's verdict that the RDS permission path is "COMPLETE" — and the later fleet relays of that verdict — are unsupported by the bytes plus the authoritative AWS contract. Treat the R6-1 backup-failure tripwire as **unproven/open** until the policy uses the documented principal or an end-to-end AWS delivery witness proves otherwise.

This is a verification-of-verification failure first, and a likely product defect second. Offline bytes cannot exclude undocumented legacy aliasing, so this artifact does not claim certainty that RDS delivery is impossible. It does claim — exactly — that the current evidence cannot justify the landed PASS.

## Targets and byte anchors

Verification base: canonical integration HEAD `9c3f8587253e` at 2026-12-24T04:24Z.

| object | exact identifier |
|---|---|
| original M-1 finding | `25504182139538a72cc67e5925866a7a09911880` |
| M-1 repair under review | `baaf708151a64c992135e6cb22a73a476277a2f5` |
| software-factory fold verification | `d2d1b15f2a0de03ed3179b57746202d67def878a` |
| alva permission-path verification | `5f584f55e196c44dd1ade948b30fb38a91fae512` |
| parent monitoring blob | `80495e4150fa622e9d22045fa1cd40ba1d5d68ee` |
| repaired monitoring blob | `5bc617e739458f2c436b57b33db5079fcc2187cf` |
| HEAD monitoring blob | `5bc617e739458f2c436b57b33db5079fcc2187cf` — unchanged |

Machine corroboration at the verification base:

- `git diff --numstat baaf70815^ baaf70815 -- infra/terraform/modules/aws-monitoring/main.tf` => `60 0` (single file, +60/-0).
- `git diff --name-only baaf70815^ baaf70815` => only `infra/terraform/modules/aws-monitoring/main.tf`.
- Parent-tree grep count for `aws_sns_topic_policy` under `infra/terraform`: zero.
- Repair-tree grep count for `aws_sns_topic_policy`: one, in the monitoring module.
- HEAD grep count for `events.rds.amazonaws.com` under `infra/terraform`: zero.
- HEAD grep count for `rds.amazonaws.com`: one, the RDS statement below.

## Exact canon citations

1. The repair does attach a real topic policy, not a floating data source: `infra/terraform/modules/aws-monitoring/main.tf:62-65` creates `resource "aws_sns_topic_policy" "alerts"` with `arn = aws_sns_topic.alerts.arn` and `policy = data.aws_iam_policy_document.alerts_topic_policy.json`.
2. CloudWatch and EventBridge grants are present at `:16-43`.
3. The RDS grant is present but uses the non-documented principal at `:45-58`; the exact line is `:50`, `identifiers = ["rds.amazonaws.com"]`.
4. The backup-failure tripwire wired to that same topic is real at `:181-188`: `aws_db_event_subscription.backup_failures`, `sns_topic = aws_sns_topic.alerts.arn`, `source_type = "db-instance"`, `source_ids = [var.db_instance_id]`, categories `["failure", "backup"]`.
5. The EventBridge target wired to that topic is real at `:219-223`.
6. Alva's verification table at `lane-evidence/alva/m1-repair-permission-path-verification.md:11` marks the RDS row "`AllowRdsEventSubscriptionPublish` — rds.amazonaws.com sns:Publish | COMPLETE". That is the specific verdict not sustained here.
7. Product-engineer's original fix recommendation at `lane-evidence/product-engineer/monitoring-deep-verification-2026-12-24.md:27` also names `rds.amazonaws.com`; the error therefore entered at the finding layer and propagated through implementation and review.

## Authoritative external contract checked

Retrieved 2026-12-24T04:20-04:24Z with HTTPS; hashes are SHA-256 of the exact retrieved HTML bytes.

1. AWS RDS, "Granting permissions to publish notifications to an Amazon SNS topic" (`https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_Events.GrantingPermissions.html`, retrieved SHA-256 `f291d6beb3a3304297ffbf7d58de91dc9b8352fe8a3cc4ec443337c8524241f6`):
   - "By default, an Amazon SNS topic has a policy allowing all Amazon RDS resources within the same account to publish notifications to it. You can attach a custom policy to allow cross-account notifications, or to restrict access to certain resources."
   - The example policy's principal is exactly `"Service": "events.rds.amazonaws.com"`, action `sns:Publish`.
2. AWS SNS, "Managing Amazon SNS encryption keys and costs" (`https://docs.aws.amazon.com/sns/latest/dg/sns-key-management.html`, retrieved SHA-256 `7935df9eb93311f80e4289c38b314aaa1e0481a4f63ea4612cb9ad5e21c0ace1`): the event-source/service-principal table maps **Amazon RDS** to **`events.rds.amazonaws.com`**.
3. AWS EventBridge, "Using resource-based policies for Amazon EventBridge" (`https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-use-resource-based.html`, retrieved SHA-256 `2cd8d1c6955862ef1aab1b1d96b4f8c29dbc0b93368bf68879c519e352a3a2bc`): for SNS targets, if no execution role is configured EventBridge uses resource-based policies; the SNS example grants `"Service": "events.amazonaws.com"` / `sns:Publish`. This corroborates the EventBridge leg of the repair.
4. AWS SNS `SetTopicAttributes` API (`https://docs.aws.amazon.com/sns/latest/api/API_SetTopicAttributes.html`, retrieved SHA-256 `1c1fcde1e221f4f10f87049201d29ce6ffdd189d91b971571b46df30b1c264f4`): the API sets an attribute "to a new value"; `Policy` is "the policy that defines who can access your topic". The terraform resource passes one fully-formed JSON policy document. The custom policy therefore cannot be treated as additive evidence that AWS's RDS default allowance survives; the document itself must carry the needed RDS publisher grant.

## Why the prior PASS fails

The implementation supplies a custom topic policy with exactly three service-principal statements. For the RDS statement to prove the R6-1 delivery path, the principal must be the RDS event-notification publisher documented by AWS. It is not: canon line `:50` says `rds.amazonaws.com`, while both AWS RDS's event-notification page and AWS SNS's service-principal table say `events.rds.amazonaws.com`.

That distinction is material because the original defect class was precisely "wiring exists, permission path does not." A verification lane cannot repair that class by byte-matching an incorrect principal string. The correct comparison atom is semantic publisher identity, not merely presence of any RDS-looking service principal.

## Corroborated correct portions

- The repair commit is single-file and single-purpose; no unrelated diff content.
- The `aws_sns_topic_policy` resource is genuinely attached to the alert topic.
- `events.amazonaws.com` is the documented EventBridge principal and is present.
- Every statement is scoped with `AWS:SourceAccount` set to the owner account, a valid confused-deputy reduction.
- M-2 (`DeletePublicAccessBlock`) and M-3 (`PutKeyPolicy`) remain absent and were not falsely claimed as repaired; alva's honest scoping on that point is corroborated.
- software-factory's narrow width-note about omission of the default owner-account statement is byte-corroborated, but this lane does not count that omission itself as a proven functional defect without runtime evidence.

## Required disposition

1. Do not certify M-1 as fully repaired on the current bytes.
2. Minimal repair: change or supplement the RDS statement principal with the AWS-documented `events.rds.amazonaws.com`; preferably also scope with `aws:SourceArn` to the DB instance/event source where the ARN shape is known, retaining `aws:SourceAccount`.
3. After repair, the only sufficient closure for the delivery plane is an end-to-end witness: apply, induce or simulate a backup-failure/event notification and a security control-plane event, and confirm SNS/email delivery. Offline terraform validation remains incapable of proving this authorization path.
4. Fleet erratum needed for the relays that marked all three publisher classes complete without catching the principal mismatch.

## Negative-verification texture / boundaries

- No AWS control-plane contact was made; no runtime delivery claim is made here.
- `terraform` is not installed on this local host, so no local validate claim is made.
- No evidence of `events.rds.amazonaws.com` exists anywhere under `infra/terraform` at verification HEAD.
- The finding does not dispute the CloudWatch or EventBridge byte wiring; it is scoped to the RDS publisher identity and the verification chain's completeness verdict.

— transport-primary, local independent-verification lane
