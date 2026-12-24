# Deep verification — aws-cloudtrail module — product-engineer — 2026-12-24

Negative-texture verification (per always-work rule: what was checked, what was clean).
The audit-backbone module — never independently reviewed since it post-dates the WS1
inventory. **Result: PASS with one design question.** Also included: the root-divergence
analysis that led here.

## Root divergence analysis — convergent

production vs staging-aws are correct environment-isomorphs: identical module composition,
differing only in name_prefix/environment-tag/vpc-cidr — exactly the mirror posture staging
requires. The `staging` root is a different species (contract-module harness, not
infrastructure) — naming overlap is mildly confusing but intentional. Deletion-protection
per-environment split is an adjudicated follow-up, consistently absent in both for now.

## aws-cloudtrail — checked and clean

- multi-region trail, global service events, log-file validation enabled (tamper-evidence)
- correct dual-path architecture: CloudWatch for alerting latency, S3 for retention durability
- honest KMS circularity avoidance (AES256 on the audit bucket, documented in-line)
- bucket policy correctly scoped: cloudtrail service principal, account-prefixed write path,
  bucket-owner-full-control condition (the standard correct pattern)
- data-event selectors on BOTH sensitive planes: KMS key usage AND documents-bucket object
  access — the two highest-value data-event classes, correct choices
- kms-decrypt-spike alarm WIRED to the alerts backbone (verified: alarm_actions present,
  alerts_topic_arn passed through the root invocation) — no inverse-incongruence
- threshold comment honest about pre-baseline uncertainty ("review before assuming attack")
- lifecycle: Glacier_IR transition at 90d, expiration via variable

## Design question (not a defect) — object-lock absence on the audit store

The documents bucket carries object-lock (legal evidence); the audit bucket — arguably the
more fundamental evidence store, since it witnesses everything including the documents
plane — relies on log-file-validation (detect-tampering) without delete-prevention. This
is plausibly deliberate (object-lock interacts awkwardly with lifecycle expiration; the
security control-plane rule already watches for trail mutation). Registered as a question
for the security-reviewer's judgment rather than a finding: is detection-without-prevention
the conscious posture for the audit store, and if so, is it written down anywhere? The
answer matters most for the legal-evidence narrative: "our audit trail is tamper-evident"
is strong; "tamper-evident AND deletion-resistant" is stronger — at retention-policy cost.

## Verification basis

Full byte inspection of aws-cloudtrail/main.tf, root invocations, alarm wiring path.
Negative results are verification output too — this module needed no repair.
