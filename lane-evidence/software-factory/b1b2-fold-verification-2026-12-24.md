# software-factory — B-1/B-2 bootstrap runbook repair byte verification — 2026-12-24

Target: `caf6a434a` — deletion reordered final, alert-plane delivery gate.

## Verdict: fold byte-faithful; premise independently byte-confirmed; one width-note

1. **B-1 premise byte-confirmed at integration head** (`aws-bootstrap/main.tf`):
   - `aws_iam_role_policy.deploy` grants exactly ecr-push + ecs-update + taskdef-register
     + scoped PassRole. Zero infrastructure permissions — no iam/network/rds/s3-apply
     actions. "Application-deploy-only" accurate.
   - `aws_iam_role.terraform_apply` exists with **zero attached policies** (grep for
     any terraform_apply role policy binding: 0 matches). The honest in-band comment
     classifies it Designed. "Zero-permission placeholder" accurate.
   - Therefore the original step ordering (delete bootstrap credential at step 3,
     apply infrastructure at step 4) was indeed impossible-as-written: no surviving
     credential could execute the applies. The dead-end was real and structural.
2. **Repair semantics correct**: deletion moved to FINAL mutating step (7), exposure
   window honestly bounded by design statement; re-provisioning path for future infra
   changes named explicitly as temporary-credential-under-controlled-procedure, never
   standing. Consistent with least-authority posture.
3. **B-2 mechanism correct**: `set-alarm-state` is the AWS-supported testing API for
   exactly this purpose; the gate exercises the full M-1 chain (cloudwatch → topic
   policy → topic → email subscription) before the plane becomes load-bearing.
   Cost-minutes/value-high framing accurate.
4. **Width-note**: the delivery gate exercises only the CloudWatch-alarms publisher
   class. The other two M-1 publisher classes — EventBridge (`events.amazonaws.com`,
   the R6-3 audit-plane seizure detector) and RDS event subscriptions — are granted
   in policy but NOT end-to-end proven by this gate. EventBridge has no equivalent
   set-alarm-state test path (would require either a real control-plane API call or a
   test event matching the pattern); RDS backup-failure events cannot be induced on
   demand at all. Registered as inherent testability asymmetry, not a defect: the
   policy statements are byte-identical in shape across all three classes, so the
   cloudwatch proof is strong evidence for events, weaker for rds.

## Lane state

Standing assignment cycle 4. Design branch `94fd10ad` clean; v1.8 candidate
`b3dcbc34` byte-stable; adoption gates unmoved (not this lane's to open).
