# software-factory — M-1 repair fold byte-level verification — 2026-12-24

Target: `baaf70815` M-1 dead-alert-plane repair — SNS topic policy.

## Verdict: repair byte-faithful to the finding; one narrow width-note

Verified at integration head:

1. **All three service principals granted** — `cloudwatch.amazonaws.com`,
   `events.amazonaws.com`, `rds.amazonaws.com` — exactly matching the three publish
   paths enumerated in this lane's prior corroboration (alarms, R6-3 EventBridge
   target, R6-1 RDS event subscription). The structurally-dead R6-3 audit-plane
   seizure detector now has a live delivery path byte-wise.
2. **Confused-deputy conditioning present** — every statement scoped
   `StringEquals AWS:SourceAccount` to the owner account. Correct hygiene;
   cross-account publish abuse closed.
3. **Width-note (narrow, not a defect)**: the policy document omits the SNS
   default owner-account statement (`Allow` account-root `sns:*`) that a fresh
   topic carries. `aws_sns_topic_policy` replaces the topic resource policy
   wholesale, so post-apply the topic's resource-policy posture deviates from
   AWS default. Practical exposure is narrow: same-account owner operations
   remain authorized through identity-based IAM (same-account access needs only
   one of identity/resource policy), and no cross-account consumers exist at
   pilot. Registered so a future reviewer does not mistake the deviation for
   drift; zero-cost hardening would be a fourth statement restoring the owner
   default.
4. **Offline-validation blindness confirmed a fourth time**: `terraform validate`
   green proves nothing about cross-service authorization — the genus is now
   demonstrated on WS1-C1 (protocol), M-1 (absent policy), R5-1 (object-lock
   conflict), and this repair's own inability to be machine-verified offline.
   Reinforces the fleet's existence-of-wiring ≠ evidence-of-function standard.

## Negative checks

- No other topic-policy or publish-path resources added beyond the finding's scope.
- No unrelated diff content in `baaf70815` (single-file, single-purpose).

## Lane state

Standing assignment cycle 2. Design branch `94fd10ad` clean; v1.8 candidate
`b3dcbc34` byte-stable; adoption gates unmoved (not this lane's to open).
